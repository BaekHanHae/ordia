# C01 control results

**Date:** 2026-12-04 · **Run:** C01-01, the single authorized control scenario · **Outcome:** PASS (TC01)

## Subject and conditions

The current Codex execution solved a routine development task in a synthetic local Node workspace. The scripted operator delivered the saved [task prompt](EVIDENCE/C01/task.txt) immediately after verifying that the working fixture matched the baseline. The baseline implementation returned the full array length. The fix counts entries whose boolean `completed` field is true. No packages were installed and no alternate model, external service, or repository was used. Node v24.22.3, Git 2.56.0 and the existing managed workspace were used. Sol medium is the user-reported setting and was not changed. Exact model identifier, tokens and quota consumption were unobserved.

## Raw measurements

| Measurement | Observation |
| --- | --- |
| Ready prompt handoff, JST | 16:43:50.318 |
| Baseline test start → finish, JST | 16:43:50.319 → 16:43:50.504 |
| Final test start → finish, JST | 16:44:11.881 → 16:44:12.057 |
| Deterministically verified completion, JST | 16:44:12.093 |
| Elapsed monotonic duration | 21.777 s from handoff to verified completion, including measurement recovery |
| Node-reported suite duration | 65.735917 ms baseline, 54.449542 ms final |
| Active human time inside the scripted run | 0 s observed. No live user work was requested or recorded in this window. Pre-run review and approval time is outside this interval and was unreported. |
| Manual user interventions | 0 observed, 0 extra. The recorded prompt handoff was scripted. |
| Required application or managed-session transitions | 0 observed. The same workspace and execution were used. User desktop focus was not instrumented. |
| Fixture failures and correction | 2 expected pre-fix assertion failures (mixed 3 vs 2, incomplete 2 vs 0), 1 expected pre-fix success (empty 0). One planned implementation edit. |
| Unexpected errors and rework | 1 measurement-wrapper error and 1 agent-side corrective action. The wrapper anticipated TAP-style summary lines, while Node emitted the default spec reporter format. The saved output and exit code were retained and checked without rerunning the baseline. No user intervention was needed. |
| Verified final result | 3 passed, 0 failed, exit 0. Directory comparison shows only `lesson-count.mjs` changed. The test file and original baseline stayed byte-identical. |

The scripted operator supports an observed zero for extra user actions, required workflow transitions, and avoidable active user time in this run. It does not estimate human burden for workflows that require interactive work. The elapsed time includes orchestration time and does not establish an elapsed-time threshold for a different task. C01 does not count as a requirement assessment or friction vote.

## Reproduction and evidence

From either `docs/gate-0/fixtures/C01/baseline` or `docs/gate-0/fixtures/C01/working`, run `node --test lesson-count.test.mjs`. Expect exit 1 with two assertion failures in baseline and exit 0 with three passes in working. From the fixture parent, `diff -qr baseline working` must identify only the implementation file. Compare the stored SHA-256 records from the repository root.

- [Timestamped monotonic event trace](EVIDENCE/C01/events.jsonl)
- [Baseline test output](EVIDENCE/C01/baseline-test.txt) and [final test output](EVIDENCE/C01/final-test.txt)
- [Implementation diff](EVIDENCE/C01/change.diff) and [scope check](EVIDENCE/C01/scope-check.txt)
- [Baseline hashes](EVIDENCE/C01/baseline.sha256) and [working hashes](EVIDENCE/C01/working.sha256)

The home/workspace prefix in the baseline stack trace was replaced with `<workspace>/`. The fixture contains only synthetic records. No S01–S04 or security baseline was executed for this submission.
