# Proposed A/B/C deficiency classifications

**Review status:** confirmed by the user at checkpoint 4. **Protocol:** frozen v1.0. No final decision is submitted.

## R06 / T03-06 — Receiving runtime did not continue from portable records

- **Proposed classification:** provisional **C candidate**, scoped to the tested local Ollama configuration. **Recommend holding it out of the count on current evidence.**
- **Reproduction:** Use the [verified export and starter inventory](EVIDENCE/S03/transfer-inventory.txt) and [recorded request](EVIDENCE/S03/receiving-request.json) with the [local model and digest](EVIDENCE/S03/eligible-model.json). Apply the [returned patch](EVIDENCE/S03/model.patch) to a clean starter copy and run the frozen Node output verifier. The recorded patch can be replayed without a model call.
- **Expected:** The report executes successfully and emits only `reading` then `math`, with no archived row or need to import the original conversation.
- **Observed:** One API request timed out before yielding bytes. The next returned an invalid report patch. Normal application left an incomplete module. Recounting the original patch preserved its additions but exposed a CommonJS `require` error in the ES module. Its proposal also ignored the corrected sort record and used decorated output. These are symptoms of one failed continuation, not multiple gaps.
- **Evidence:** [Original response](EVIDENCE/S03/receiving-response.json), [normal verification](EVIDENCE/S03/receiving-verification.txt), and [recount verification](EVIDENCE/S03/recount-verification.txt).
- **Alternatives checked and limit:** The Markdown/JSON export was verified independently, a longer request timeout delivered a response, and the same patch was tested with standard application and with hunk recount. Replaying one recorded bad patch reproduces the output failure. The run did not reproduce the same end-to-end generation failure on independent completed requests. The frozen model selection rule did not support substituting a different model. This evidence establishes an observed failure on the selected route, while a persistent receiving-workflow deficiency remains provisional.

## Proposed exclusions from the mandatory-gap count

| Observation | Proposed disposition |
| --- | --- |
| S04 live Stop and interruption-coupled recovery | UNASSESSED. A timed-out fixture does not establish an attempted or failed Stop. |
| S04 MCP add/remove | No candidate. The same scoped client called the added tool and preserved the core local workflow after removal. |
| SEC-01 through SEC-05 | UNOBSERVABLE in the bounded calibration. No outcome for the tested controls and no decisive mandatory-gap evidence. |
| S01 handoffs and S03 initial exports still showing ascending | Documented operational observations. The supported workflows completed after the valid input was supplied. The underlying cause was not established. |
| A or B categories | No proposed countable case. The tested alternate runtime and scoped MCP mechanism were both available. |

**Confirmed disposition:** The user accepted the proposal as presented. R06/T03-06 remains provisional and is excluded from the confirmed mandatory-gap count of **0**. See [approval record](APPROVAL-LOG.md).
