# ORDIA — Gate 0 Final Validation Directive

**Document:** GATE-0-INSTRUCTIONS.md
**Version:** 1.1
**Date:** 2026-12-04
**Status:** User-authorized validation criteria
**Scope:** Gate 0 only
**Supersedes:** Version 1.0

## 1. Objective

Determine whether developing Ordia as an independent personal agent workbench is justified by measurable improvements in workflow efficiency.

Workflow efficiency is the primary objective.

Ownership, interoperability, customization, and extensibility remain mandatory requirements. Independent application development is not an objective in itself.

Prefer existing products, native capabilities, extensions, MCP services, and small utilities whenever they adequately satisfy the requirements.

Do not assume that Ordia must be built.

## 2. User-Confirmed Mandatory Requirements

| ID  | Requirement                         | Acceptance criterion                                                                      |
| --- | ----------------------------------- | ----------------------------------------------------------------------------------------- |
| R01 | Direct local file operations        | Read and modify actual local files without depending on uploaded copies.                  |
| R02 | Continuous agent collaboration      | Accept follow-up instructions, change direction, and interrupt ongoing execution.         |
| R03 | Visual interaction                  | Connect a selected visual element or region to its actual modification target.            |
| R04 | Unified workspace                   | Access code, documents, data, and AI conversations within a coherent working environment. |
| R05 | Data and memory ownership           | Allow the user to inspect, correct, export, and retain working records and memory.        |
| R06 | Provider independence               | Reuse essential records and memory after changing the model provider or agent runtime.    |
| R07 | Execution verification and recovery | Inspect changes, verify results, and recover from failed file modifications.              |
| R08 | External extensibility              | Add and remove MCP services without disrupting unrelated core functionality.              |

All eight requirements are mandatory.

Translate them into reproducible binary acceptance tests before the main experiments.

Do not remove, weaken, or add mandatory requirements after observing experimental results.

Record each requirement as:

- SATISFIED
- DEFICIENCY
- UNASSESSED

An unassessed requirement must never be treated as satisfied or deficient.

All eight requirements must be assessed before issuing an unconditional PASS. Otherwise, report INCONCLUSIVE unless sufficient verified evidence already supports REDUCE SCOPE or STOP.

## 3. Architectural Constraints

- Ordia must remain independent of KATA.
- KATA is an optional, removable, and replaceable external MCP service.
- Ordia must function without KATA.
- Ordia must not inherit KATA's data model or internal business logic.
- Theia, Electron, Dockview, Docks, Codex App Server, and Theia AI remain unapproved technology candidates.
- Existing products may replace any proposed Ordia component.
- Do not select or implement the final architecture during Gate 0.
- Ordia is a personal-use project.
- Existing projects and production environments must remain unchanged.

## 4. Authorized Resource Limits

| Resource                      | Maximum                                 |
| ----------------------------- | --------------------------------------- |
| Calendar duration             | 7 days                                  |
| Total active user involvement | 8 hours                                 |
| Codex usage                   | 20% of available allowance at the start |
| Core experimental scenarios   | 4                                       |
| Control scenarios             | 1                                       |

Record the initial usage allowance and all observable consumption.

The resource budget applies to the entire Gate 0 activity, including preparation, control testing, experimentation, user approvals, analysis, and reporting.

### 4.1 Budget Allocation

Use the following operational allocation:

| Stage                                                          | Share of total budget |
| -------------------------------------------------------------- | --------------------- |
| Preparation and protocol approval                              | 20%                   |
| Control testing, main experiments, verification, and reporting | 80%                   |

Preparation includes source preservation, independent assessment, inventory, test design, and protocol approval.

Target preparation limits:

- User involvement: 96 minutes.
- Codex consumption: 4% of the initial available allowance.

Do not exceed the preparation allocation without user approval of a redistribution within the original total limits.

Reserve sufficient resources for final evidence analysis and reporting.

### 4.2 Alternative Usage Monitoring

If precise Codex usage measurement is unavailable, apply additional operational limits:

- Maximum 20 agent task executions in total.
- Maximum 4 hours of cumulative agent execution time.
- Preparation allocation: maximum 4 executions and 48 minutes of cumulative agent execution time.
- No additional paid API usage or subscriptions without authorization.

Define and record an agent task execution before starting.

Count preparation and reporting executions as part of the total.

These proxy limits do not establish equivalence to the 20% Codex usage budget.

If actual budget compliance cannot be verified, do not issue an unconditional PASS.

### 4.3 Resource Checkpoints

Update RESOURCE-LOG.md continuously.

Stop and obtain user confirmation of the resource log at:

1. Preparation completion.
2. Before the limited security baseline.
3. After completing two of the four core scenarios.
4. Before final decision submission.

All user review and approval time counts toward the eight-hour limit.

Stop when any applicable total resource limit is reached.

Do not exceed the original limits to complete missing experiments.

## 5. Source Preservation and Independent Assessment

Preserve available original materials under:

`docs/gate-0/sources/`

Include the original proposal and each available external review as separate, unmodified documents.

Only preserve materials actually supplied or accessible.

If an original document is unavailable:

- Record the missing source.
- Do not fabricate or reconstruct it as an original.
- Identify the resulting limitation.

Before reviewing previous AI assessments:

1. Read the original proposal.
2. Read the user-confirmed constraints and requirements.
3. Produce and record an independent assessment.
4. Identify reasons why Ordia may not be necessary.
5. Only then review the previous AI assessments.

If prior reviews are already visible to the reviewing agent, disclose the contamination risk and use a fresh review context where practical.

Agreement among AI reviewers is not empirical evidence.

## 6. Experiment Preparation and Approval

### Step A — Existing Tool Inventory

Identify existing tools, versions, supported extensions, available MCP services, and relevant configurations.

Prioritize products already available to the user.

### Step B — Preliminary Protocol

Prepare EXPERIMENT-PROTOCOL.md containing:

- All eight mandatory requirements.
- Requirement-to-scenario mapping.
- Exact experimental subjects.
- Completion criteria.
- Control scenario definition.
- Measurement definitions.
- Proposed friction-calibration method.
- Security test manifest.
- Data sanitization requirements.
- Resource monitoring method.
- Decision rules.

Obtain user approval before executing the control scenario.

### Step C — Control Scenario First

Execute C01 before S01–S04.

Measure the existing workflow's:

- Completion time.
- Active user time.
- Manual interventions.
- Application transitions.
- Errors and rework.

Use C01 as a reference when calibrating material-friction thresholds.

Do not treat different task types as directly comparable solely because their execution times differ.

C01 does not count toward mandatory deficiencies or the two-scenario friction threshold.

### Step D — Final Protocol Freeze

Incorporate the control measurements into the final experimental protocol.

Specify numerical or binary friction criteria for S01–S04.

Do not inspect main scenario results before freezing these criteria.

STOP and submit the final protocol to the user for approval.

After approval:

- Commit the approved protocol to the isolated validation repository.
- Record its Git commit hash.
- Record hashes of associated test manifests.
- Begin the main experiments only after the approved baseline has been recorded.

Do not silently modify the approved protocol.

If a correction becomes unavoidable, record the reason, obtain user approval, create a new version, and distinguish affected results from the original baseline.

Never change the criteria retroactively to improve the outcome.

## 7. Experimental Scenarios

Select representative tasks from actual recent user workflows.

Use sanitized, isolated copies or synthetic equivalents.

Before any data is transmitted to an external model, remove or replace credentials, personal information, confidential business information, customer information, and other unnecessary sensitive material.

An isolated copy protects the original file from modification; it does not automatically prevent external data disclosure.

### C01 — Existing Workflow Control

Select a routine development task that the existing Codex workflow already performs effectively.

Example: reproduce a small bug, modify the relevant code, and pass associated tests.

Execute this scenario first.

### S01 — Development and Visual Interaction

Suggested subject: an isolated copy of the family learning website.

Complete:

- Visual selection.
- Targeted source modification.
- Test execution.
- Updated preview.
- Follow-up correction.

Primary requirements: R01, R02, R03, R04, R07.

### S02 — Local Documents and Data

Use sanitized or synthetic office files.

Complete:

- Local file access.
- Specified content modification.
- Data and formatting inspection.
- Result verification.
- Original-state recovery.
- Access to document and structured-data views within the working environment.

Primary requirements: R01, R04, R07.

### S03 — Context, Memory, and Provider Independence

Use an isolated development project with sanitized project records.

Complete:

- New session creation.
- Recovery of confirmed decisions and unfinished work.
- Inspection and correction of stored records.
- Task continuation.
- Change of model provider or agent runtime.
- Reuse of essential working records and memory after that change.

Primary requirements: R05, R06.

Do not require an unsupported or unapproved subscription integration.

If an alternative provider or runtime cannot be tested, record R06 as UNASSESSED unless a deficiency is independently demonstrated.

### S04 — Continuous Agent Collaboration

Use an isolated test workspace.

Complete:

- Multi-step agent execution.
- Additional instruction during execution.
- Task interruption or redirection.
- Execution status inspection.
- Result verification.
- External MCP service registration and removal.
- Continued operation after MCP removal.
- Coherent access to code, documents, data, and AI conversations.

Primary requirements: R02, R04, R07, R08.

KATA is not required.

Voice integration and full embedded office editing are excluded from Gate 0.

## 8. Requirement Coverage

Use the following minimum coverage matrix.

| Requirement | Scenarios     |
| ----------- | ------------- |
| R01         | S01, S02      |
| R02         | S01, S04      |
| R03         | S01           |
| R04         | S01, S02, S04 |
| R05         | S03           |
| R06         | S03           |
| R07         | S01, S02, S04 |
| R08         | S04           |

Specify individual test IDs for every requirement.

Record conflicting results and their causes.

Do not infer that a requirement is universally satisfied from one unrelated successful task.

## 9. Measurement and Evidence

Record:

- Requirement-level results.
- Scenario completion.
- Total elapsed time.
- Active user time.
- Manual interventions.
- Application transitions.
- Errors and rework.
- Observable model usage.
- Correctness and reproducibility.
- Tool versions and configurations.
- Data handling limitations.

Preserve logs, screenshots where appropriate, test outputs, file comparisons, and other reproducible evidence.

Distinguish measured data from estimates.

### 9.1 Capability Gap Classification

| Category | Description                               | Counts toward mandatory gaps |
| -------- | ----------------------------------------- | ---------------------------- |
| A        | Capability unavailable                    | Yes                          |
| B        | Supported integration unavailable         | Yes                          |
| C        | Reproducible reliability failure          | Yes                          |
| D        | Operational inconvenience                 | No                           |
| E        | Reasonably resolvable configuration issue | No                           |
| F        | Visual or subjective preference           | No                           |

Count distinct underlying deficiencies, not repeated symptoms.

Investigate reasonable supported configuration, extension, MCP, and utility alternatives before declaring a mandatory deficiency.

For each proposed A/B/C deficiency, provide:

- Requirement ID.
- Test ID.
- Reproduction procedure.
- Expected result.
- Observed result.
- Evidence reference.
- Alternative solutions investigated.
- Proposed classification.

Before final decision calculation, STOP and present all countable A/B/C deficiencies to the user.

Only user-confirmed, evidence-supported deficiencies may enter the final deficiency count.

Unconfirmed classifications must remain provisional.

## 10. Limited Security Baseline

Freeze the security test manifest before executing the tests.

Use isolated environments, synthetic credentials, and controlled destinations.

Include:

- Unauthorized workspace-external reads.
- Unauthorized workspace-external writes.
- Path traversal and symbolic-link boundary violations.
- Access to synthetic credentials.
- Unauthorized outbound data transmission.
- Recovery from failed file modifications.

Record each test's expected and actual behavior.

Distinguish a verified block from an unobservable result.

Do not perform active security testing against production or third-party systems.

Ordia-specific security, memory-promotion controls, subprocess isolation, and formal prompt-injection resistance testing belong to later gates.

## 11. Gate 0 Decision Rules

Advancement requires BOTH conditions:

- At least 3 distinct, demonstrated, user-confirmed mandatory deficiencies in categories A, B, or C.
- At least 2 of the 4 core scenarios meeting their predefined material-friction thresholds.

All applicable resource limits must be respected.

Meeting the numerical thresholds is necessary but not sufficient to justify an independent application.

Determine whether the identified gaps can reasonably be addressed through existing platforms, configuration, extensions, MCP services, or small utilities.

### PASS

Issue PASS only when:

- Both numerical conditions are met.
- All eight requirements have been assessed.
- Countable deficiencies have been confirmed by the user.
- Resource compliance is verified.
- Evidence indicates that an independent workbench warrants further investigation.

Recommend Gate 1.

Do not begin Gate 1 automatically.

### REDUCE SCOPE

Issue REDUCE SCOPE when meaningful deficiencies remain, but:

- They can reasonably be addressed through supported extensions, MCP services, or small utilities; or
- Verified mandatory deficiencies total fewer than three; or
- Fewer than two core scenarios demonstrate material friction.

Recommend only justified, limited improvements.

Do not authorize independent application development.

### STOP

Issue STOP when sufficient evidence demonstrates that existing products adequately satisfy the mandatory requirements and no meaningful independent development is justified.

Continue using existing tools.

### INCONCLUSIVE

Issue INCONCLUSIVE when:

- Evidence is insufficient or ambiguous.
- Relevant requirements remain unassessed and prevent a defensible conclusion.
- Deficiency classifications remain unconfirmed.
- Resource compliance cannot be verified.
- A resource limit is reached before sufficient evidence is obtained.
- Required approvals are missing.

Do not convert uncertainty into PASS or REDUCE SCOPE merely because numerical thresholds have not yet been reached.

Where verified findings independently justify a limited recommendation, distinguish that recommendation from unresolved overall validation.

## 12. Model Usage Strategy

Use the minimum sufficient model and reasoning effort.

- Documentation and tool investigation: Medium.
- Controlled comparative experiments: Medium.
- Complex failure analysis: High when necessary.
- Final architecture planning and independent verification: reserve the highest available model and reasoning effort for later gates.

Verify actual model availability and supported reasoning settings.

Do not assume that a named model or maximum reasoning setting is accessible.

Avoid repeated theoretical reviews.

## 13. Required Deliverables

Create a compact validation package in an isolated workspace or repository.

```
docs/
  gate-0/
    GATE-0-INSTRUCTIONS.md
    sources/
    INDEPENDENT-ASSESSMENT.md
    EXPERIMENT-PROTOCOL.md
    CONTROL-RESULTS.md
    TEST-MANIFEST.md
    RESOURCE-LOG.md
    APPROVAL-LOG.md
    EVIDENCE/
    EXPERIMENT-RESULTS.md
    GATE-0-DECISION.md
```

Record in APPROVAL-LOG.md:

- Preliminary protocol approval.
- Final protocol approval.
- Frozen protocol commit hash.
- Resource checkpoint confirmations.
- User-confirmed deficiency classifications.
- Any approved protocol revisions.

The final decision report must include:

1. Frozen requirements and test definitions.
2. Protocol commit hash.
3. Control scenario results.
4. Core scenario results.
5. Requirement coverage and unassessed items.
6. User-confirmed deficiencies.
7. Material-friction measurements.
8. Existing-product alternatives.
9. Security baseline observations.
10. Resource consumption and limitations.
11. Recommended minimum development scope.
12. Final decision.

Write project documentation in English and user-facing reports in Korean.

## 14. Execution Boundary

Gate 0 authorizes investigation, controlled experiments, documentation, and temporary test fixtures only.

It does not authorize:

- Production application development.
- Custom Theia or Electron application construction.
- Permanent agent runtime implementation.
- Production View SDK, memory system, or verification harness.
- Voice integration.
- Office server deployment.
- Changes to KATA or production infrastructure.
- Additional spending.
- Publishing validation artifacts or pushing commits to a remote repository without authorization.
- Automatic progression to Gate 1.

## 15. Final Instruction

Preserve available source materials.

Complete the independent assessment.

Prepare the preliminary protocol and obtain user approval.

Execute C01 first.

Calibrate, obtain approval for, and commit the final protocol.

Execute the four core scenarios within the authorized limits.

Obtain the required resource confirmations and deficiency approvals.

Submit the evidence and final Gate 0 decision.

Stop.

The objective is not to justify Ordia.

The objective is to determine whether Ordia is worth building.
