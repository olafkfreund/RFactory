'use strict';
const { createRemoteJWKSet, jwtVerify } = require('jose');

const issuer = 'https://keycloak.freundcloud.org.uk/realms/factory';
const realmKeys = createRemoteJWKSet(new URL(issuer + '/protocol/openid-connect/certs'), {
  timeoutDuration: 3000, cacheMaxAge: 600000, cooldownDuration: 30000,
});

async function cliDecisionAuthorized(req, member, key = realmKeys) {
  const headers = req.headersDistinct;
  if (['authorization', 'x-forwarded-email', 'x-rfactory-action', 'content-type'].some((name) => headers[name]?.length !== 1)
      || headers.origin || headers.cookie || req.headers['x-rfactory-action'] !== 'cli'
      || !/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(req.headers['content-type'])
      || ![undefined, 'none', 'same-origin'].includes(req.headers['sec-fetch-site'])) return false;
  const bearer = /^Bearer ([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/i.exec(req.headers.authorization);
  if (!bearer) return false;
  try {
    const { payload } = await jwtVerify(bearer[1], key, {
      issuer, audience: 'rfactory', algorithms: ['RS256'], requiredClaims: ['exp'],
    });
    return payload.typ === 'Bearer' && payload.azp === 'rfactory-cli' && typeof payload.email === 'string'
      && !!payload.email.trim() && payload.email.trim().toLowerCase() === member.trim().toLowerCase();
  } catch { return false; }
}

module.exports = { cliDecisionAuthorized };
