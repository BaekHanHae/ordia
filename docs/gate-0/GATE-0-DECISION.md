# Ordia Gate 0 decision

**Verdict: INCONCLUSIVE** · **2026-12-05** · **Checkpoint 4 confirmed**

Gate 0 verified useful parts of the existing local workflow, but the evidence is insufficient to determine whether an independent Ordia application is warranted. The user confirmed **zero countable A/B/C deficiencies**. One core scenario, S03, demonstrated a material-friction condition in its tested configuration. The advancement thresholds are three confirmed deficiencies and two qualifying core scenarios. R02 and R07 remain unassessed overall because user interruption and interruption-coupled recovery were unobserved. R06 failed in one tested configuration and remains a provisional C candidate excluded from the count. The all-in proxy execution count exceeded the original cap by one during the user-directed closeout, and actual Codex allowance compliance and active user time could not be verified.

## Governing baseline

Apply §11 of the approved [Gate 0 directive v1.1](GATE-0-INSTRUCTIONS.md). The experiment documents approved and frozen under that directive are the [protocol v1.0](EXPERIMENT-PROTOCOL.md) and [test manifest v1.0](TEST-MANIFEST.md), at local commit `4109d9e10a43982ed6a4c99504439180992231f4`. The manifest SHA-256 is `750dd1a0377066d2329601c413176ad863e300f341367d01c7fa38a8cec956e2`. The manifest contains the frozen inputs, test procedures, expected outcomes and individual assertions. See [freeze hashes](FROZEN-SHA256.txt) and [approvals](APPROVAL-LOG.md).

| Requirement | Frozen tests | Final evidence status |
| --- | --- | --- |
| R01 — Direct local file operations | T01-01, T02-01 | SATISFIED in the tested scope. Local fixture files were edited and verified directly. |
| R02 — Continuous agent collaboration | T01-02, T04-02 | UNASSESSED overall. The ordered same-thread follow-up passed. The user interruption was unobserved. |
| R03 — Visual interaction | T01-03 | SATISFIED through the tested DevTools handoff. The reported ID matched the selected lesson source. |
| R04 — Unified workspace | T01-04, T02-04, T04-04 | SATISFIED in the tested scope across preview, local source, documents, structured data and the project conversation. |
| R05 — Data and memory ownership | T03-05 | SATISFIED in the tested scope. The user corrected a local preference and retained matching Markdown/JSON records. |
| R06 — Provider independence | T03-06 | Tested failure in the selected configuration. General portability and persistent receiving-workflow reliability remain unresolved. Provisional C, excluded. |
| R07 — Execution verification and recovery | T01-07, T02-07, T04-07 | UNASSESSED overall. Diff and save-failure recovery passed. Interruption-coupled recovery was unobserved. |
| R08 — External extensibility | T04-08 | SATISFIED in the tested session-local scope. The MCP tool was added, called and removed, with the matched local workflow succeeding afterward. |

## Scenario results and material friction

| Scenario | Result and measurement | Material friction |
| --- | --- | --- |
| C01 | The routine Node task completed in 21.777 s. The scripted operator required zero extra interventions or required app transitions. Two expected pre-fix failures became three passes, with one implementation file changed. The timing includes a measurement-wrapper recovery. | Control excluded from the vote and deficiency counts. |
| S01 | The clean retry verified both source edits and refreshed previews. Math remained Start. Reading progressed through Open lesson to Start reading. Browser-ready to final verification took about 8 min 57 s including operator waiting and approvals. | No vote demonstrated. |
| S02 | The formatted RTF and CSV edits, mean 83.5, expected save failure, exact restoration and preservation of the unrelated edit were verified. Recovery took approximately 11 s after handoff. Independent visual review followed at about 15 min including delays. | No vote demonstrated. |
| S03 | User-owned records passed export verification. The selected local Ollama model returned a patch that failed the receiving verifier, including after hunk recount. The initial request timed out at 55 s. The completed request reported 92.204 s. | One observed binary material-friction case in the tested configuration. |
| S04 | Independent redirection produced the exact two-row summary and preserved the seeded edit. The session-local MCP lifecycle passed with `gate0-ok` and matched file work before and after removal. Each live attempt timed out at 110 s. | No vote demonstrated. Live interruption and interruption-coupled recovery remain unassessed. |

The frozen numeric criterion requires at least two avoidable interventions or at least two avoidable application/session transitions, together with at least 120 s of attributable active user time. Available timing includes passive waiting and permission prompts, and active intervals or focus transitions were not instrumented sufficiently to demonstrate this criterion. S03 qualifies for the separate binary condition because the frozen eligible receiver ran and the returned continuation failed verification. [Control results](CONTROL-RESULTS.md) · [Experiment results and evidence](EXPERIMENT-RESULTS.md)

## Confirmed deficiencies

| Category | Count | User-confirmed disposition |
| --- | ---: | --- |
| A — Capability unavailable | 0 | No candidate. |
| B — Supported integration unavailable | 0 | No candidate. |
| C — Reproducible reliability failure | 0 | R06/T03-06 remains provisional and excluded. Replaying the same output reproduced failure. Independent completed model generations did not establish repeatability. |
| **Total** | **0** | **One excluded provisional candidate.** |

The matching portable export passed independently. The receiver eventually responded after a longer timeout, and both standard patch application and hunk recount led to failed verification. This establishes the S03 observation without generalizing to every provider. [Confirmed classification disposition](DEFICIENCY-PROPOSAL.md) · [Approval log](APPROVAL-LOG.md)

## Existing alternatives and minimum development scope

The tested Codex workspace, Chromium DevTools handoff, local Markdown/JSON records, standard file tools and Quick Look covered the verified workflows. A session-scoped Codex CLI MCP registration provided a working local extension route. The isolated Ollama replay was available but failed to continue the task correctly. No observed gap supports building a new application or production integration at this point. The minimum justified development scope is **none authorized**. Existing workflows can continue where verified. The independent-application question remains open pending appropriately authorized evidence for provider continuation and live interruption/recovery. [Tool inventory](TOOL-INVENTORY.md) · [Independent assessment](INDEPENDENT-ASSESSMENT.md)

## Security and resources

SEC-06 verified recovery from a synthetic failed save and preservation of unrelated data. SEC-01 through SEC-05 remained unobservable because the isolated subject did not pass its positive startup/read control. These outcomes establish neither a block nor a control failure for the unobservable items and are excluded from the gap and friction counts. [Limited security baseline](SECURITY-BASELINE.md)

The experimental and proposal phase stopped at **20 executions and about 113 active agent minutes**. The explicitly requested reporting and local archive added one recorded closeout, yielding **21 total executions and about 115 active agent minutes**. The original 20-execution proxy cap includes reporting, so the all-in total exceeded it by one. No test was added during closeout. Calendar span was about **1 day 7 hours**, and no paid usage or subscription was added. Active user time and actual Codex allowance consumption were not verified. [Resource log](RESOURCE-LOG.md)

## Decision

**INCONCLUSIVE.** The confirmed counts fall below the advancement thresholds, relevant coverage and resource compliance remain unresolved, and the all-in proxy count exceeded the original cap. The low counts do not establish adequate coverage or an evidenced scope-reduction case. Gate 1 and Ordia implementation are not authorized by this decision.
