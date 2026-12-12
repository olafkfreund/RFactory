'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const f = require('./fixtures/confluence-notes-rest.json');
const { createConfluenceWriter } = require('../src/sinks/confluence-write.js');
function setup(replies, extra = {}) {
  const calls = [];
  const writer = createConfluenceWriter({ binding:f.binding, token:'synthetic-token', permission:f.allow.operations[0],
    fetch:async (url, opts) => {
      calls.push([url.toString(),opts.method]);
      const response = replies.shift();
      return response instanceof Response ? response : Response.json(response);
    }, ...extra });
  return {calls, run: live => writer.publish(f.created.title, '<pre>x</pre>', async () => true, () => live)};
}
test('complete preflight creates once and a final veto sends zero POSTs', async () => {
  for (const live of [true,false]) {
    const h = setup([f.parent,f.allow,f.empty,f.created]);
    assert.deepEqual(await h.run(live), live ? {outcome:'succeeded',page_id:'30'} : {outcome:'no-write'});
    assert.deepEqual(h.calls.map(c=>c[1]), live ? ['GET','GET','GET','POST'] : ['GET','GET','GET']);
    assert.equal(new URL(h.calls[2][0]).searchParams.get('body-format'),'storage');
  }
});
test('refuses incomplete, changed, denied or malformed preflight', async () => {
  for (const replies of [[f.parent,f.deny], [{...f.parent,spaceId:'88'}], [f.parent,f.allow,{results:[f.created]}],
    [f.parent,f.allow,{results:[],_links:{next:'https://hostile.invalid/'}}],
    [f.parent,f.allow,Response.json(f.empty,{headers:{link:'<https://hostile.invalid/>; rel="next"'}})],
    [new Response('{')], [new Response('synthetic-token',{status:403})]]) {
    const h = setup(replies);
    assert.deepEqual(await h.run(true),{outcome:'no-write'});
    assert.ok(h.calls.every(c=>c[1]==='GET' && c[0].startsWith('https://api.atlassian.com/ex/confluence/')));
  }
});
test('one-shot stream prevents HTTP 421 replay on loopback', async t => {
  const http = require('node:http');
  let posts = 0;
  const server = http.createServer((req,res) => {
    posts++;
    req.resume();
    res.writeHead(421).end('synthetic-token');
  });
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  t.after(() => { server.closeAllConnections(); server.close(); });
  const replies = [f.parent,f.allow,f.empty];
  const h = setup([], {fetch:(url,opts) => opts.method === 'GET' ? Response.json(replies.shift()) :
    fetch('http://127.0.0.1:' + server.address().port,opts)});
  assert.deepEqual(await h.run(true), {outcome:'uncertain'});
  assert.equal(posts,1);
});
test('timeout and missing authority refuse dispatch', async () => {
  const h = setup([], {fetch:() => new Promise(() => {}), timeoutMs:5});
  assert.deepEqual(await h.run(true), {outcome:'no-write'});
  const blocked = setup([], {permission:null});
  assert.deepEqual(await blocked.run(true), {outcome:'no-write'});
  assert.equal(blocked.calls.length,0);
});

test('reconciliation requires one current matching page with the exact storage bytes', async () => {
  const hash = require('node:crypto').createHash('sha256').update('<pre>approved</pre>').digest('hex');
  const current = {...f.created,body:{storage:{value:'<pre>approved</pre>'}}};
  for (const results of [[],[current,current],...[{id:'-1'},{spaceId:'999'},{parentId:'999'},{title:'other'},
    {status:'draft'},{body:{storage:{value:'changed'}}}].map(change => [{...current,...change}]),[current]]) {
    const replies = [f.parent,f.allow,{results}];
    const writer = createConfluenceWriter({binding:f.binding,permission:f.allow.operations[0],token:'synthetic-token',
      fetch:async (url,opts) => { assert.equal(opts.method,'GET'); return Response.json(replies.shift()); }});
    const expected = results.length === 1 && results[0] === current ? 'succeeded' : 'uncertain';
    assert.equal((await writer.status(f.created.title,hash)).outcome,expected);
  }
});
test('a malformed or foreign create response remains uncertain', async () => {
  for (const result of [{...f.created,status:'draft'}, {...f.created,id:1}, {...f.created,title:'other'},
    {...f.created,spaceId:'999'},{...f.created,parentId:'999'},new Response('synthetic-token',{status:200})]) {
    const h = setup([f.parent,f.allow,f.empty,result]);
    assert.deepEqual(await h.run(true),{outcome:'uncertain'});
    assert.equal(h.calls.filter(c=>c[1]==='POST').length,1);
  }
});
