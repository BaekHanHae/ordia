# Agent operating rules for Ordia Gate 0

Read [GATE-0-INSTRUCTIONS.md](GATE-0-INSTRUCTIONS.md) v1.1 in full before working in this repository. It is the user-authorized Gate 0 directive and governs the details. Read the current approval and resource logs in `docs/gate-0/` before resuming. Follow any explicit current user instruction limiting the scope.

## Scope and isolation

- Gate 0 authorizes investigation, documentation, approved controlled experiments, and temporary synthetic fixtures only. Evaluate existing workflows before considering independent development.
- Do not implement Ordia, select a final architecture, or start Gate 1. Theia, Electron, Dockview, Docks, Codex App Server, and Theia AI remain unapproved candidates. Production workbench components, voice integration, and office server deployment are outside scope.
- Keep all work within this repository. Do not change KATA, any other project, production infrastructure, or global tool configuration. KATA remains optional, removable and replaceable through MCP. Ordia must work without KATA and must not inherit its data model or internal business logic.
- Use synthetic or sanitized isolated data. Review inputs for sensitive data before transmission. No new spending, paid API usage, subscriptions, publishing, or remote pushes. Use local Git only, with the approved protocol committed after final protocol approval and before main experiments.
- Preserve source originals unchanged. Assess the proposal and confirmed requirements independently before opening prior reviews if the assessment is being performed anew. Record missing originals and never reconstruct them as source material.

## Approval sequence

- Current execution ends at preparation completion. Submit the preparation report, preliminary protocol and resource log, then stop for checkpoint 1. Run C01 only after explicit resource-log confirmation and preliminary protocol approval.
- Run C01 before any core scenario. Use it to calibrate friction, then submit the final protocol and security manifest for explicit approval. Record the local commit hash and manifest hashes before inspecting main results or executing S01–S04. Obtain approval before revising frozen criteria. Preserve versions and affected evidence.
- Stop for resource confirmation at preparation completion, before the limited security baseline, after two core scenarios, and before submitting a final decision. Present all demonstrated countable deficiencies for user confirmation before decision calculation.
- Apply the eight mandatory requirements and the directive's evidence and decision rules. Record unavailable observations as UNASSESSED. Do not treat missing measures, approvals, or results as evidence of success or failure.

## Resource controls

| Resource | Gate 0 maximum | Preparation allocation |
| --- | --- | --- |
| Calendar | 7 days | Within the same window |
| Active user time, including reviews and approvals | 8 hours | 96 minutes |
| Codex consumption relative to initial available allowance | 20% | 4% |
| Proxy when exact consumption is unavailable | 20 agent task executions and 240 cumulative agent minutes | 4 executions and 48 cumulative minutes |
| Scenarios | 1 control and 4 core | 0 before checkpoint 1 |

Define an execution before starting and log observable usage, active user time, execution counts, and elapsed agent time continuously in RESOURCE-LOG.md. Proxy limits do not verify Codex allowance compliance. Do not issue an unconditional PASS if actual compliance cannot be verified. Stop at any applicable cap. A redistribution of the preparation allocation requires explicit approval and must remain within the total limits. Keep Sol medium for the current task as requested and record model availability and settings when verifiable.

Write project documents in English and user-facing reports in Korean.
