---
status: draft
issue: 52
intent: intent/2026-12-03-52-project-call-readiness.md
---

# Spec: Show Factory's readiness on the project call page

## Design

Use `web/public/app.js`, `index.html` and `style.css` to show readiness next to the existing call controls and the resolved project name. Use the existing `/api/config` `projects` switch and require successful resolution of `/p/<slug>`. The shared page keeps its existing presentation when projects are disabled or a standalone source is selected. Use the current member gate, project allowlist, project-scoped stream and share endpoints. A busy slot belonging to another project needs only a generic busy message on the project page.

**Recommended answer on readiness in each hearing mode.** The intent has no blocking questions and leaves the mode criteria and recovery guidance to this spec. Derive readiness from the current project's call lifecycle and hearing events together. The mic and greeting remain separate output observations.

| Observed event or condition | Status and guidance |
|---|---|
| `state: joining`, or a confirmed call whose stream has yet to report its state | **Connecting.** Wait for Factory to join. |
| `state: lobby` | **Waiting for admission.** Ask a meeting host to admit Factory. A subsequent `joining` reflects the bot retrying. |
| `state: in-call` with missing hearing evidence or initial `own` without `dropped` | **Checking hearing.** For own transcription, ask someone to speak briefly so Factory can detect audio. |
| `in-call` with `captions-off` | **Unable to hear.** Ask the host to check that captions are available in the meeting. If they stay unavailable, use Leave and rejoin with Own transcription where configured. Omit that option when `notConfigured` is true. |
| `in-call` with `no-audio` | **Unable to hear.** Ask a participant to check their microphone and speak briefly. If audio still fails, suggest leaving and rejoining with Captions. |
| `in-call` with `captions`, or `own` carrying a numeric `dropped` field | **Ready for questions.** Identify the mode and invite a spoken “Hey Factory…” question. `captions` reports the service's captions mode, including Meet's captions-on signal. `own` with `dropped` indicates input has reached the audio path. Readiness makes no claim about an individual question being transcribed or participants hearing the reply. |
| `hearing: notice-failed` | Show that the call chat notice failed and the host can relay how to address Factory. Keep the latest hearing evidence from that stream. If replay supplies only `notice-failed`, show **Checking hearing**. |
| `state: left`, `removed`, `error`, `stopped`, or scoped `ended` | **Call ended.** Keep the last useful termination guidance through the final `stopped` and `ended` events. Offer the existing Join control when the slot is free. A page with no observed call shows **No call running** once idle is confirmed. |

**Recommended answer on recovery.** For join errors use the existing safe codes where available. `lobby-timeout` or `denied` asks the host to admit Factory and retry. `auth-required` or `blocked-by-admin` directs the host to check guest access or meeting policy. `bad-link` asks for a supported meeting link. `stt-not-configured` offers Captions. Other failures get a general check-the-link-and-retry message. Map recognized reasons to fixed prose and fall back to a generic message. Keep an ended status while the page remains idle after a known call. On connection loss show that live status is unavailable until the existing status check and stream replay re-establish it. Reset hearing and share observations when the call changes and ignore callbacks from retired streams or stale requests. Keep generation-qualified Leave and existing button semantics.

For board shares, reuse the share panel, stream and decision handlers. Label `proposed` **Awaiting approval**, `approved` or `starting` **Starting share**, `running` **Sharing board**, and `stopping` **Stopping share**. Surface `failed` and `share-unavailable` as **Board share failed** or **Board share unavailable**. Keep one current-call failure message until a new board request or the call ends. Remove completed rows and preserve investigation-log share behavior. Only an approver gets Approve and Reject. Keep the existing Stop affordance and its share ID. For a missing desktop, disabled sharing, or a board that is too large, direct the user to the existing project board. For a transient or unknown reason, suggest using the board and trying again when Factory is ready. Use only reasons present in an event. Some spoken refusals lack a share event and cannot be diagnosed on the page.

Link to the existing, same-page project board after a successful project-scoped board render. Use a fixed fragment on the board container with a focusable destination. Apply the same scoped read the page already uses and hide the shortcut if that read is denied. Share text and metadata supply no navigation target.

Use stable, polite, atomic status elements for readiness and share transitions. On the project path, the readiness status replaces the raw state and hearing announcements. Update the text only when the announcement changes, including repeated running-share refreshes. Keep actionable copy visible, use existing theme colors, and make status legible through text. Keep Join, Leave, the board link and permitted share controls in the normal keyboard order. Avoid stealing focus on status updates or replacing a focused control during a refresh that leaves it available.

## Alternatives rejected

- New event fields or routes. The current lifecycle, hearing payload and share events provide enough evidence for the statuses above. A producer change for a refusal or input signal currently missing from replay would be a separate step for review.
- Treating admission, a playable greeting or an open microphone as readiness. These signals do not establish input readiness.
- Building an external CFactory board URL. Project resolution supplies the project identity and repositories. The existing project board provides a scoped destination within the page.

## Risks

- Call state and hearing events can replay in either order. A poll, share response or stream callback from an earlier call can arrive after a replacement. Clear old observations and controls and require current scoped evidence before showing readiness or active sharing.
- Call replay retains one hearing event. When `notice-failed` replaces prior evidence, a reloaded page can temporarily show less certainty than a continuously connected page.
- A terminal state may be followed by `stopped` and `ended` without a code. Keep the earlier explanation where the page saw it. A freshly opened idle page has no historical end or failure to report.

## Verification

Outcome numbers follow the order of the existing intent bullets.

- O1: Project-page DOM tests exercise connecting, lobby, captions on/off, audio before and after input, notice failure, termination, reconnect and replacement. Cover project-off, unknown project and another project's busy slot. Confirm mic and greeting leave readiness unchanged.
- O2: DOM tests replay pending, starting, running, failed and unavailable shares and check recovery guidance, expiry or termination, scope and decision payloads, and the board link after a successful scoped read. Include member and approver roles, denied board access and late responses.
- O3: In Chromium in a disposable microVM, open the real project page with fixture APIs and events. Verify polite atomic announcements update once for meaningful transitions, text is visible at a narrow viewport and the relevant native controls and board link work from the keyboard.
- O4: In the same disposable microVM, run the approved #80 focused captions and browser checks using fixtures. The lead records any separately authorized hosted Meet observations as live acceptance evidence.
