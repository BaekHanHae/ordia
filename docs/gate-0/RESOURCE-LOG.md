# Gate 0 resource log

One agent task execution is one user-triggered or resumed agent run pursuing Gate 0, including preparation, research, coordination, verification, and reporting. Every separately dispatched subagent or automated agent run also counts, and overlapping active durations are summed. Tool calls within an execution do not start new agent runs. Waiting after a checkpoint does not count as active agent time. All active user work, including instruction, reviews, approvals, and experiments, counts separately.

| Resource | Gate 0 cap | Preparation cap |
| --- | ---: | ---: |
| Calendar duration | 7 days | Within the same window |
| Active user involvement | 480 min | 96 min |
| Codex consumption | 20% of the initial available allowance | 4% of that allowance |
| Proxy executions | 20 | 4 |
| Proxy cumulative agent time | 240 min | 48 min |
| Scenarios | 1 control and 4 core | 0 executed before checkpoint 1 |

Initial allowance: unobserved at start. No authenticated allowance meter is available to this execution so far. Exact usage and percentage compliance are unverified. Proxy monitoring does not establish equivalence. Maintain Sol medium as requested. This execution did not change model settings.

Conservative observable session start: 2026-12-04 15:58 JST (first local clock check, rounded down). Working calendar deadline from that reference: 2026-12-11 15:58 JST. If the user supplies an earlier actual start, use the earlier deadline.

| ID | Stage | Start JST | End JST | Agent time | Active user time | Model usage | Spend |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 01 | Preparation | 2026-12-04 15:58 | 2026-12-04 16:03:32 JST (handoff record) | Approximately 6 min, rounded up | Unobserved, user confirmation pending | 1 Codex execution, tokens and allowance delta unavailable | No new paid API usage or subscriptions |
| 02 | C01 and final protocol submission | 2026-12-04 16:43:10 JST | 2026-12-04 16:46:24 JST (handoff record) | Approximately 4 min, rounded up | 0 s observed during scripted C01; checkpoint review and approval time unreported | 1 additional Codex execution, tokens and allowance delta unavailable | No new paid API usage or subscriptions |
| 03 | Final freeze, S01 and S02 | 2026-12-04 19:43:08 JST | 2026-12-04 20:39:37 JST (S01 handoff) | At most 57 min wall upper bound | Review, approvals and any browser activity unreported | 1 additional Codex execution; meter unobserved | No new paid resources |
| 04 | S01 initial prompt and selection check | 2026-12-04 20:55:32 JST | 2026-12-04 20:56:04 JST (handoff) | At most 1 min wall upper bound to handoff | Browser and approval activity unreported | Same model setting; meter unobserved | No new paid resources |
| 05 | S01 final edit, verification and stop | 2026-12-04 20:56:54 JST | 2026-12-04 20:57:57 JST | At most 2 min rounded wall upper bound | Browser and approval activity unreported | Same model setting; meter unobserved | No new paid resources |
| 06 | S01 selection retry baseline and handoff | 2026-12-04 21:24:45 JST | 2026-12-04 21:28:59 JST | At most 5 min rounded wall upper bound | Browser and approval activity unreported | Same model setting; meter unobserved | No new paid resources |
| 07 | S01 retry follow-up received without selection evidence | 2026-12-04 21:29:33 JST (record) | 2026-12-04 21:29:33 JST (record) | Less than 1 min estimated | Unreported | Same model setting; meter unobserved | No new paid resources |
| 08 | S01 retry selection evidence and first edit | 2026-12-04 21:32:51 JST | 2026-12-04 21:33:39 JST | At most 2 min rounded wall upper bound | Operator selection and approval times unreported | Same model setting; meter unobserved | No new paid resources |
| 09 | S01 retry final change and checkpoint 3 | 2026-12-04 21:37:08 JST | 2026-12-04 21:38:29 JST | At most 2 min rounded wall upper bound | Active user and approval time unreported | Same model setting; meter unobserved | No new paid resources |
| 10 | Reopened S01 preview and ordered replay, user-confirmed cumulative checkpoint accounting | 2026-12-05 | Checkpoint 3 confirmation | Approximately 85 min cumulative upper bound through execution 10 (user confirmed) | Review time unreported | Same model setting; meter unobserved | No new paid resources |
| 11 | Limited security baseline and authorized S03/S04 coordination | 2026-12-05 18:25:37 JST | 2026-12-05 18:29:05 JST (S03 user handoff) | Approximately 4 min rounded wall bound, subject to final turn timing | User active time unreported | Same model setting; meter unobserved | No new paid resources |
| 12 | S03 separate fresh Codex test session | 2026-12-05 18:28:07 JST | 2026-12-05 18:28:35 JST | 28.173 s (1 min rounded budget) | Unreported | Inherited model setting; meter unobserved | No new paid resources |
| 13 | S03 operator export verification | 2026-12-05 18:48:38 JST | 2026-12-05 18:48:58 JST | Approximately 1 min rounded wall upper bound | User reported editing/export, time unreported | Same model setting; meter unobserved | No new paid resources |
| 14 | S03 operator export recheck | 2026-12-05T18:50:10+09:00 (record) | 2026-12-05T18:50:10+09:00 (record) | Less than 1 min estimated | User reported saving and copying, time unreported | Same model setting; meter unobserved | No new paid resources |
| 15 | S03 export recheck, local receiving-runtime switch and verification | 2026-12-05 18:51:03 JST | 2026-12-05 18:54:41 JST | Approximately 4 min rounded wall upper bound | User reported correction/export; time unreported | Same Codex model setting; local Ollama calls measured separately | No new paid resources |
| 16 | S04 operator-held interruption attempt | 2026-12-05 18:56:00 JST | 2026-12-05 18:59:22 JST | Approximately 4 min rounded wall upper bound | User readiness reported, active time unreported | Same model setting; meter unobserved | No new paid resources |
| 17 | S04 separate Codex task preflight only | 2026-12-05 18:56:11 JST | 2026-12-05 18:56:23 JST | 1 min rounded budget | Unreported | Inherited model setting; meter unobserved | No new paid resources |
| 18 | S04 live interruption retry coordination | 2026-12-05T19:01:05+09:00 | 2026-12-05T19:04:02+09:00 | Approximately 3 min rounded wall upper bound | User physically ready; active time unreported | Same model setting; meter unobserved | No additional paid resources |
| 19 | S04 separate Codex live retry, waiting stage and operator Stop only | 2026-12-05T19:01:28+09:00 (first local clock check) | 2026-12-05T19:03:30+09:00 (status verification) | Approximately 3 min rounded wall upper bound | User operation and active time unobserved in this thread | Inherited model setting; meter unobserved | No additional paid resources |
| 20 | Remaining S04 checks and deficiency proposal | 2026-12-05 19:13:55 JST | 2026-12-05 22:33:49 JST | Split run; approximately 6 active min estimated, excluding the extended permission wait | Unreported | Same model setting; no model turn in MCP lifecycle; meter unobserved | No additional paid resources |
| 21 | User-directed decision and local archive only | 2026-12-05 22:37:44 JST | See closeout note | Approximately 2 min active estimate for report and local archive preparation; permission waiting excluded | Checkpoint review time unreported | Same model setting; actual allowance unobserved | No additional paid resources |

Check actual meter readings when available, log start and end readings and their provenance, and record user-reported active time separately from elapsed time. Execution 01 covered the directive read, pre-review assessment, source preservation, tool inventory, protocol design, documentation, and artifact verification. No subagents, external inference, scenario executions, or paid resources were used. Checkpoint 1 was confirmed by the user before execution 02. Record user review and approval minutes when known, and record any later execution separately.

Execution 02 used one approved control scenario and zero core or security scenarios. The scripted control was 21.777 seconds, included in the execution total. No separately dispatched agent, alternate model inference, paid service, or subscription was used. Cumulative proxy use is 2 executions and approximately 10 agent minutes, using rounded per-execution time. User review and approval time remains unreported and exact Codex allowance compliance remains unverified. AP-03 was subsequently approved. Execution 03 is limited to the baseline freeze, S01, S02 and checkpoint 3 reporting.

Execution 03 includes the local freeze, two fixture preflights, an incomplete S01 live-input handoff, and completed S02. No separate agents, additional paid usage, security checks, S03 or S04. Cumulative proxy count is 3 executions and at most approximately 67 minutes using rounded observed wall time as a conservative upper bound. The bound includes platform permission and handoff delays whose separate active intervals were unobserved. Exact Codex usage and user active minutes remain unverified. Checkpoint 3 remains pending until S01 is complete.

Execution 04 received the frozen initial task prompt. Browser inspection found no observable button focus or page selection, and the DevTools ID was not received. Returned control for selection evidence. No fixture edits or additional scenario runs.

Execution 05 verified the final S01 edit and closed the attempt as partial. S02 is complete. Checkpoint 3 resource confirmation is pending before any further slot. No S03, S04 or security test ran. Cumulative proxy count is 5 executions. Exact allowance compliance and active user minutes remain unverified.

Execution 06 restored S01 to its hashed baseline, passed the source baseline check, and verified both labels in the live browser. The initial prompt was received, with no operator DevTools selection value. Stopped at the selection gate with the preview available. No new label edit, extra scenario or security test ran. Checkpoint 3 remains pending.

Execution 07 recorded the follow-up prompt and stopped at the user-defined selection gate. No scenario edit or additional test ran. Checkpoint 3 remains pending.

Execution 08 validated the operator-reported DOM ID and verified the first S01 edit. Waiting on a same-thread user follow-up after first-stage verification. Checkpoint 3 remains pending.

Execution 09 completed the ordered second stage of the clean S01 retry. S01 and S02 are complete. Stopped at checkpoint 3 and await resource confirmation. The recorded proxy count is 9 executions, with roughly 80 minutes as a conservative elapsed-time upper estimate, including unseparated delays. Actual Codex allowance and user active time remain unverified. No security check or S03/S04 ran.

2026-12-05 18:25:37 JST: User confirmed checkpoint 3 at 10 executions and approximately 85 cumulative agent minutes, and approved the separate pre-security resource checkpoint/slot and subsequent S03 and S04. These are the accepted starting proxy totals for this phase. Actual allowance and active user minutes remain unverified.

The limited security slot ended before the S03 clean session began. S03 now awaits the required human preference correction and export. The receiving-runtime run, S04 and classification proposal have not started.

Execution 13 verified that the user-reported export physically exists. Both preferences files still contained ascending. The switch was not invoked and S04 has not begun.

Execution 15 completed S03. Two local completion requests were made within this execution. The first timed out with no returned tokens. The second returned a malformed and incompatible report patch and reported 160 prompt tokens and 1,444 generated tokens. No user chat history, outside data, or paid API was used. S04 awaits the live user interruption step.

S04 reached its bounded waiting phase and timed out without an observed user interruption. The follow-up redirect and MCP test have not begun.

Execution 19 reached the waiting phase in a separate Codex thread. The fixture timed out with exit code 124 after its 110-second wait. This thread observed no operator interruption and confirmed that no obsolete or staged summary remained. See `EVIDENCE/S04/live-retry-status.txt`.

The live-only S04 retry stopped after a normal timeout. Proxy count is 19 executions on the user-confirmed accounting basis; 1 execution remains under the overall cap. No redirect or MCP test ran in the retry.

Execution 20 completed the permitted S04 checks and compiled the proposal. The app-server protocol sessions used no model turns or separately dispatched agent runs. Elapsed wall time contained an extended permission wait between the initial 19:15 JST startup work and the resumed 22:32 JST check. Active time for that execution is estimated, not the full wall interval. The overall proxy count is 20 of 20, and cumulative active agent time is approximately 113 minutes on the user-confirmed accounting basis plus later rounded values. Exact allowance and user active time remain unverified. Stop before checkpoint 4 and any final decision.

Closeout recorded 2026-12-05 22:37:44 JST. The experimental and proposal phase stopped at 20 recorded executions and approximately 113 active agent minutes on the user-confirmed accounting basis. The explicit checkpoint 4 instruction initiated one further reporting-only execution. Final proxy total is 21 executions and approximately 115 active agent minutes, including the estimated closeout. Section 4.2 includes reporting in the 20-execution cap, so the all-in count exceeds the original cap by one. The launch was not used for any further experiment, provider model run, paid resource or subscription. Actual Codex allowance consumption and active user minutes remain unverified. Calendar span was approximately 1 day 7 hours.
