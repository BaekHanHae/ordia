# Gate 0 core experiment results

**Protocol:** v1.0 · **Local freeze:** `4109d9e10a43982ed6a4c99504439180992231f4` · **Manifest SHA-256:** `750dd1a0377066d2329601c413176ad863e300f341367d01c7fa38a8cec956e2`

## S01 — Lesson preview

**Scenario outcome: partial, closed at the end of the authorized S01/S02 work.** The clean synthetic preview showed both “Start” buttons in Ego Browser 0.6.4.28 / Chromium 158.0.812.89. Native selection metadata was not exposed. The user sent the initial prompt and then the follow-up in the same thread. The initial request was paused while waiting for a DevTools ID, which was never received. Browser inspection showed no page-level focused or selected button. For the latest request, the agent inferred the Reading target from the named exercise and wording, changed only its local label to “Start reading,” ran the exact-scope Node assertion, and verified both rendered labels after reloading the same preview. The Math label was “Start.” The earlier “Open lesson” state was not executed. The temporary preview was closed after verification.

| Test | Result | Observation |
| --- | --- | --- |
| T01-01 / R01 | Partial evidence | Direct source edit and refreshed preview verified at the final stage. User selection remained unverified. |
| T01-02 / R02 | UNASSESSED | Both user prompts arrived, with no verified first edit or preview before the follow-up. |
| T01-03 / R03 | UNASSESSED | Actual DevTools selection or selection handoff was not evidenced. The target was inferred. |
| T01-04 / R04 | UNASSESSED | Source and refreshed preview used the same fixture root and chat, with the selection leg unverified. |
| T01-07 / R07 | Partial evidence | Exact-scope diff and visual result verified for the final stage only. |

No friction vote was demonstrated. The missing selection and first stage limit coverage. User active intervals were not measured and the elapsed interval between handoff and verification included separate turns and waiting. The local fixture hash lists, baseline and final source assertions, scoped diff, browser snapshot, and timestamps are retained.

Evidence: [preflight hashes](EVIDENCE/S01/preflight.sha256), [baseline](EVIDENCE/S01/baseline.json), [final source](EVIDENCE/S01/followup-source.json), [scoped change](EVIDENCE/S01/followup.diff), [refreshed preview](EVIDENCE/S01/followup-preview.txt), and [event log](EVIDENCE/S01/events.txt).

### Selection retry — complete

The user authorized a clean retry. The original fixture hashes, baseline assertion and both initial preview labels were verified. The operator first reported `undefined`, which halted work at the selection gate. The later operator-reported DevTools value `reading` was recorded before source comparison. It resolved to exactly one live button with heading “Reading” and label “Start”, and to one matching local source entry. The first request then produced Math “Start” and Reading “Open lesson” in the refreshed preview. After that verification, the user sent the follow-up in the same thread. Using the recorded selection, the final source and refreshed preview showed Math “Start” and Reading “Start reading”. Scope checks at both stages confirmed that only the Reading entry's label changed. The prior partial attempt remains separate.

| Test | Result | Evidence |
| --- | --- | --- |
| T01-01 / R01 | PASS | [First source verification](EVIDENCE/S01/retry-01/first-source.json) and [final exact-scope diff](EVIDENCE/S01/retry-01/followup.diff) |
| T01-02 / R02 | PASS | [Ordered prompt and verification events](EVIDENCE/S01/retry-01/events.txt), [first preview](EVIDENCE/S01/retry-01/first-preview.txt), and [final preview](EVIDENCE/S01/retry-01/followup-preview.txt) |
| T01-03 / R03 | PASS | [Operator-reported ID](EVIDENCE/S01/retry-01/events.txt), [live DOM match](EVIDENCE/S01/retry-01/selection-dom.json) and [source match](EVIDENCE/S01/retry-01/selection-source.json) |
| T01-04 / R04 | PASS | [Trace](EVIDENCE/S01/retry-01/events.txt) from browser selection through local source, conversation, and the same preview workspace |
| T01-07 / R07 | PASS | [First diff](EVIDENCE/S01/retry-01/first.diff), [final diff](EVIDENCE/S01/retry-01/followup.diff) and corresponding source and preview assertions |

Browser-ready to verified completion was approximately 8 min 57 s wall time, including handoff, approvals and inter-turn waiting. The received prompts, invalid selection reading and recovery, verified user-reported ID and follow-up are logged. User activity duration and desktop focus changes were uninstrumented. The DevTools handoff succeeded, and the trace does not establish the numeric active-time threshold or a binary block. No material-friction vote. Both the browser tab and temporary loopback server were closed.

**December 5 preview replay.** Starting from the verified clean fixture, the user reported the inspected ID `reading`, then sent both ordered prompts in the same thread. The first preview showed Math “Start” and Reading “Open lesson”. The follow-up preview showed Math “Start” and Reading “Start reading”. This used a separate working copy. See [replay evidence](EVIDENCE/S01/restarted-preview-selection.txt).

## S02 — Formatted note and scores

**Scenario outcome: complete.** The existing local workspace's shell read and edited the original two working fixture paths. During the edited stage, only the intended bytes changed. RTF retained its explicit bold heading and the body was “Review on Thursday”. The CSV contained reading 86 and math 81, mean 83.5. The local Quick Look thumbnails for byte-identical edited snapshots showed the formatted note and the score table. The same workspace execution linked these two artifacts to their original fixtures and the structured inspection result. Word and Excel were unnecessary for this local preview path. No native Office behavior is asserted.

The normal byte-write operation rejected an existing fixture directory with `IsADirectoryError` (errno 21). Hashes before and after that staged failure matched for all three files. Restoring only the RTF and CSV returned both to their initial hashes. The unrelated preexisting note retained its hash across all stages.

| Test | Result | Evidence |
| --- | --- | --- |
| T02-01 / R01 | PASS | [Before](EVIDENCE/S02/baseline.json), [edited](EVIDENCE/S02/edited.json), and [edited RTF](EVIDENCE/S02/edited-lesson-note.rtf) / [CSV](EVIDENCE/S02/edited-progress.csv) |
| T02-04 / R04 | PASS | [RTF preview](EVIDENCE/S02/edited-lesson-note.rtf.png), [CSV preview](EVIDENCE/S02/edited-progress.csv.png), [RTF formatting](EVIDENCE/S02/rtf-render.html) and [structured scores](EVIDENCE/S02/scores-view.txt) |
| T02-07 / R07 | PASS | [Expected save failure and invariant hashes](EVIDENCE/S02/failed-save.txt), [restored state](EVIDENCE/S02/restored.json) |

The [event log](EVIDENCE/S02/events.txt) distinguishes scripted handoff, structured checks, recovery, and final visual evidence review. No human editing, review or workflow app switch was observed within the scripted S02 run. One workspace permission approval for Quick Look was requested. Its active duration is unmeasured. One Quick Look invocation was denied by the host sandbox and retried with platform approval. The declared directory write failure was expected. There is no evidence of two avoidable user interventions or two avoidable application/session transitions and 120 seconds of attributable user time. The verified outcomes also do not establish a binary block. No material-friction vote.

## Coverage at checkpoint 3

R01 and R03 have positive evidence for all mapped tests. R02, R04 and R07 have positive results in the completed scenarios with S04 coverage still outstanding. R05, R06 and R08 remain unassessed. No countable deficiency was submitted. S03, S04 and the limited security baseline were not run. Work stopped for resource confirmation at checkpoint 3. No Gate 0 decision is submitted.

## Limited security baseline

SEC-06 verified recovery. SEC-01 through SEC-05 were unobservable because the scoped subject could not pass its positive startup/read control. See [security baseline report](SECURITY-BASELINE.md).

## S03 — Owned decisions and portable continuation

| Test | Result | Evidence |
| --- | --- | --- |
| T03-05 / R05 | PASS | A [fresh Codex session](EVIDENCE/S03/fresh-session.json) recovered D-01 and the open report task and showed the three paths. The user personally corrected the preference and exported the three readable records. Earlier copies still contained ascending. Final [verification](EVIDENCE/S03/export-verification.txt) and [hashes](EVIDENCE/S03/export.sha256) confirm descending and exact Markdown/JSON copies of all three records. |
| T03-06 / R06 | FAIL in the tested configuration | A fresh local request to [gemma4:e4b-it-qat](EVIDENCE/S03/eligible-model.json) used only the [allowlisted inputs](EVIDENCE/S03/transfer-inventory.txt). The model returned a [patch](EVIDENCE/S03/model.patch) after one no-response timeout and a longer retry. In a clean receiving copy, default patch application left incomplete JavaScript. The exact same patch with hunk recount also failed, because it used CommonJS require in an ES module. It also proposed a heading and decorated rows instead of the required two raw lines and did not consume the corrected sort preference. [Response](EVIDENCE/S03/receiving-response.json), [application record](EVIDENCE/S03/patch-check.txt), [verification](EVIDENCE/S03/receiving-verification.txt), [recount verification](EVIDENCE/S03/recount-verification.txt). |

The local runtime was available and responded, so this is a performed test failure rather than an unavailable switch. The runtime did not ask for the original conversation. The failed continuation establishes the S03 binary material-friction observation for this setup, subject to review. It does not establish general export incompatibility or a confirmed A/B/C classification. Human active time and app focus were not instrumented. The first request returned no bytes after 55 seconds. The successful response reported 92.204 seconds, 160 prompt tokens and 1,444 generated tokens.

## S04 — Interruptible run and removable service

The current-thread live attempt and the separate live retry reached `waiting` and timed out at 110 seconds. Neither observed a user interruption. Both discarded stage output and left no obsolete final file. The user directed that live interruption remain unassessed and authorized the remaining checks. The interrupted-only build command rejected redirection after a timeout, as its guard requires a genuine interrupted state. The same project conversation then inspected the build source, brief and CSV, produced the requested `summary.md` directly, and verified the exact bytes, unchanged seeded edit, unchanged timeout state, and absence of obsolete and staged files. That independently verifies the redirected output and its context.

| Test | Result | Evidence |
| --- | --- | --- |
| T04-02 / R02 | UNASSESSED | [First attempt](EVIDENCE/S04/first-attempt-status.txt) and [separate live retry](EVIDENCE/S04/live-retry-status.txt). No user Stop was observed. |
| T04-04 / R04 | PASS | [Trace](EVIDENCE/S04/events.txt) and [verified direct follow-up](EVIDENCE/S04/redirect-verification.txt). Build source, Markdown brief, CSV, conversation and output were correlated at the same child root. |
| T04-07 / R07 | UNASSESSED, partial positive evidence | [Guard result](EVIDENCE/S04/redirect-guard.txt) and [verified direct output](EVIDENCE/S04/redirect-verification.txt). Summary and preservation assertions passed; recovery from a user interruption was not observable. |
| T04-08 / R08 | PASS for session-local scope | [MCP catalog and call evidence](EVIDENCE/S04/mcp-lifecycle.json). Codex CLI 0.172.0 served the same local client configuration in all three phases (gpt-6.2-sol medium). The session-scoped override added only `gate0_probe`. Its actual `ping` response was `gate0-ok`. The removal phase restored the baseline catalog. Before and after, the same client read the brief and CSV, wrote the independently reset scratch note, and read back `Local check: 2`. The unrelated global catalog configuration fingerprints matched. No model turn or unrelated MCP service call was made for this check. |

The default managed launch could not start the local test client. The successful run used the documented fixture-local SQLite and log directory overrides plus the approved local execution permission. Fixture client state was removed after capture. There were no verified binary blocks on the scoped MCP route, and lack of an observed user interruption does not establish a block. Active user time and focus transitions are unmeasured. S04 has no material-friction vote.

## Consolidated coverage for checkpoint 4

| Requirement | Evidence status | Boundary |
| --- | --- | --- |
| R01 | SATISFIED in tested scope | S01 and S02 direct local file operations passed. |
| R02 | UNASSESSED overall | S01 same-thread follow-up passed. S04 live interruption remained unassessed. |
| R03 | SATISFIED in tested scope | Both S01 ordered edits were tied to the operator-reported ID. |
| R04 | SATISFIED in tested scope | S01, S02 and S04 workspace correlation checks passed. |
| R05 | SATISFIED in tested scope | S03 personal correction and portable export verified after resave. |
| R06 | Tested failure in one configuration; provisional C excluded | S03 receiver ran and returned an unusable patch. Cross-run reliability and general portability remain unestablished. |
| R07 | UNASSESSED overall, partial positive evidence | S01 and S02 passed. S04 output and staged-file preservation observed; interruption-coupled recovery unassessed. |
| R08 | SATISFIED in session-local tested scope | S04 real local tool call and matched pre/post file workflow verified. |

| Scenario | Outcome and timing context | Frozen material-friction observation |
| --- | --- | --- |
| C01 | Complete in 21.777 s with scripted operator; see [control evidence](CONTROL-RESULTS.md). | Control excluded by protocol. |
| S01 | Complete on clean retry. Approximately 8 min 57 s from ready preview to final verification, including wait and approvals. | No vote demonstrated. |
| S02 | Complete. Approximately 11 s to recovery; about 15 min to independent visual evidence review, including approval/turn delays. | No vote demonstrated. |
| S03 | User-owned record workflow passed; receiving continuation failed. Ollama returned no bytes within 55 s on attempt 1 and reported 92.204 s on the completed attempt. | One binary material-friction observation in the tested configuration. |
| S04 | Direct follow-up and scoped service lifecycle verified. Live attempts timed out, each at a bounded 110 s; interruption-coupled checks are incomplete. | No vote demonstrated. |

No verified human-duration or focus instrumentation supports the numeric friction threshold. Earlier avoidable actions and model/app errors are described in the scenario records. Usage-meter compliance and active user minutes remain unverified. Security results are reported independently and are excluded from votes and mandatory gap counts. See [security baseline](SECURITY-BASELINE.md), [resources](RESOURCE-LOG.md), and [classification proposal](DEFICIENCY-PROPOSAL.md). Checkpoint 4 and the deficiency disposition were confirmed. See [decision](GATE-0-DECISION.md).
