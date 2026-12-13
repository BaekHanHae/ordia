# Ordia Gate 1 design

**Final design approval · 2026-12-07 · Approved by the owner**

The owner approved the two focused extensions in §3 (code-impact tracing from source to schema, and unified search across project files and memory), all six decisions in §7 (decisions 1–4 by the owner and 5–6 by Muse under the owner's delegation), and a separate stage for the embedded terminal using libghostty-vt 1.0 and the herdr CLI.

## 1. Purpose and premises

Ordia's primary objective is to save one developer time on everyday work. On 2026-12-05 the owner explained that delegating development to AI meant they were reading less code. They want to see what a change affects and understand the structure of the tables involved. A useful workspace lets them start from something on screen, follow it into the source, see the relevant table structure at a glance, and check the agent's account against those sources. This clarification comes from the owner's Gate 1 sheet, `SHEET-ORDIA-G1-DESIGN-1`. Personal use sets the scope. Enterprise tenancy and administration fall outside it. [Original proposal, §§1–2](../gate-0/sources/PROPOSAL.md) · [Gate 0 objectives and requirements](../gate-0/GATE-0-INSTRUCTIONS.md)

Gate 0's verdict remains **INCONCLUSIVE** after design approval, with zero confirmed deficiencies and one material-friction scenario out of four. The owner opened design by an explicit rule change on 2026-12-06. At design approval, R02, R07 and SEC-01–05 were open. Section 5.1 records the subsequent evidence and proposed integration requirements. Architecture selection and authorization to build remain owner decisions. [Gate 0 decision](../gate-0/GATE-0-DECISION.md) · [Approval log, AP-12](../gate-0/APPROVAL-LOG.md)

The design assumes one user-selected local workspace. Ordia must work with KATA absent. KATA may later supply a removable, replaceable external MCP service. Its data model, validation rules and business logic belong to KATA. Local files, memory, schema inspection and ordinary development must have their own paths from the start. [Architectural constraints, §3](../gate-0/GATE-0-INSTRUCTIONS.md)

Use deterministic extraction whenever a declaration or source structure uniquely determines the target, relationship or value. A type definition, a declared foreign key or a source location can be read directly without an AI call. The external review of the KATA progress-check proof of concept on 2026-12-06 asked whether AI adds anything when a person must first declare what to check. As reported in the Muse cross-review supplied by the owner, the demo mode gave an equivalent result for that declared extraction. When the declaration is missing, choosing among candidates requires interpretation, or the truth of a statement is at issue, AI may propose an answer and cite its grounds. Only a person can confirm that proposal.

## 2. Requirements and evidence

All eight requirements apply to each candidate. The middle column describes the existing workflow tested in Gate 0. The last column specifies what a future design would have to demonstrate. Test IDs refer to the [frozen manifest](../gate-0/TEST-MANIFEST.md) and dispositions to the [final coverage table](../gate-0/GATE-0-DECISION.md).

| Requirement | Gate 0 finding in tested scope | Design requirement and observable outcome |
| --- | --- | --- |
| R01 · Direct local files | **SATISFIED.** T01-01 and T02-01 edited the actual lesson source, formatted note and CSV. [Scenario evidence](../gate-0/EXPERIMENT-RESULTS.md) | Opening a result and applying an edit must act on the same workspace path. Reopen the file independently and compare its diff with the requested edit. If the file changed since inspection, refresh the proposal before applying it. |
| R02 · Continuous collaboration | **UNASSESSED overall.** The ordered same-thread follow-up passed T01-02. T04-02 timed out without an observed user Stop. [Live attempt](../gate-0/EVIDENCE/S04/live-retry-status.txt) | The owner can see the current step, redirect the same conversation and stop active work. The interface must distinguish a stop request from an acknowledged stop. A stopped run must yield control before a redirected task can publish output. |
| R03 · Visual interaction | **SATISFIED** for T01-03. The owner's DevTools selection `reading` matched exactly one DOM button and one source entry. Gate 0 did not exercise call relationships or schema views. [Selection and source evidence](../gate-0/EXPERIMENT-RESULTS.md) | From a selected control or symbol, open its definition and incoming references, then follow a file-backed data access to the relevant table. Show columns, types, keys and declared relationships together. Each link exposes its source location. Label unresolved dynamic relationships and ask for disambiguation when a selection has multiple targets. |
| R04 · Unified workspace | **SATISFIED.** T01-04, T02-04 and T04-04 linked preview, source, formatted documents, structured data and the project conversation at the same root. [Scenario evidence](../gate-0/EXPERIMENT-RESULTS.md) | Keep the workspace, selected object and source revision visible across search, conversation, source, table view and diff. Returning from a preview should restore the same selection or indicate that its source has changed. |
| R05 · Owned memory and data | **SATISFIED.** T03-05 recovered a decision and unfinished task in a fresh session. The owner corrected the sort preference and exported matching Markdown and JSON. [Verified export](../gate-0/EVIDENCE/S03/export-verification.txt) | Search project files and owned memory together. Show path, matching passage and record status. The owner can open, correct, use in a task, export and reopen each record. A correction must be visible to the next search and session. |
| R06 · Provider independence | **Tested failure in one configuration.** The S03 export was valid. The local receiving model returned a patch that failed T03-06. The provisional C candidate was excluded from the count. [Receiving verification](../gate-0/EVIDENCE/S03/receiving-verification.txt) · [Classification](../gate-0/DEFICIENCY-PROPOSAL.md) | Specify a portable handoff with the confirmed decisions, preferences, open task, relevant source paths and acceptance check. A fresh receiving runtime must use the corrected preference and finish the task correctly from those inputs alone. File readability and correct continuation require separate checks. |
| R07 · Verification and recovery | **UNASSESSED overall.** T01-07 verified the intended diff. T02-07 restored exact file hashes after a failed save and preserved an unrelated edit. T04-07 lacked an observed live interruption. [Restoration](../gate-0/EVIDENCE/S02/restored.json) · [S04 observations](../gate-0/EXPERIMENT-RESULTS.md) | Show the proposed diff, verification result and last accepted state. After failure or interruption, identify any partial output and restore only the run's own changes. If later user edits overlap, show the conflict for review. |
| R08 · External extensibility | **SATISFIED** for the session-local T04-08. A neutral MCP tool returned `gate0-ok`. After removal, the catalog reverted and the matched local file task still passed. [MCP lifecycle](../gate-0/EVIDENCE/S04/mcp-lifecycle.json) | A service has an explicit scope and removable tools. With no service, with a neutral service attached, and after removal, the same local search, edit and verification must work. An unavailable KATA service must leave core records readable. |

## 3. Minimum and extended scope

**Minimum candidate.** Limit the first design to one local project, one owner-selected source language and one schema format. Reuse the editor, conversation, file tools and preview wherever they meet the requirements. The smallest useful addition covers two connected tasks.

1. **Trace a proposed code change.** The owner selects a control or a symbol. A reference list shows its definition, callers or uses and the file and line behind each result. Opening a relevant data access reveals the affected table beside those references. A compact read-only table view derives columns, types, primary keys and declared foreign keys from local schema definitions. A missing link, unresolved query or outdated schema is visible. The owner can return to source before authorizing an edit. Row data and a live database connection are unnecessary for this task.
2. **Find, use and correct project knowledge.** One text search covers project files plus human-readable decisions, open tasks and preferences. The owner can select a source passage and a confirmed record for the agent to use, inspect the resulting file diff, and correct either the working file or the memory record. The next search and a fresh session must pick up the saved correction. The plain files are authoritative and exportable. A search index, if needed, is disposable.

The proposed minimum carries workspace-scoped access, scoped diffs, recovery and a portable task handoff through both tasks. Existing document previews and a removable MCP connection can serve R04 and R08. A single window and a bespoke integration layer are optional. The observed DevTools handoff is a fallback where a preview has no native selection link. [Tested workflows](../gate-0/GATE-0-DECISION.md)

**Expansion candidates.** Further languages and database dialects, live read-only schema inspection, a cross-project index or semantic memory search need evidence of missed work in the minimum scope. A general view plug-in interface would need two dissimilar views with demonstrated shared needs. Cloud documents, embedded office editing, voice, background research and KATA integration each require a separate use case and approval. [Proposal, §§4–7](../gate-0/sources/PROPOSAL.md) · [Muse review of views, memory and office editing](../gate-0/sources/REVIEW-MUSE.md)

## 4. Architecture candidates and recommendation

**Existing tools with focused extensions** would keep the tested local agent, browser and file workflows, adding the reference, schema and search links those tasks need. **Stock Theia with extensions** would place those views and agent actions inside an IDE host. **A custom workbench** would own the shell, views and coordination of a replaceable runtime. The estimates below reflect what each route would require the owner to build and maintain. Only the existing workflow has Gate 0 measurements. [Tool inventory](../gate-0/TOOL-INVENTORY.md) · [Proposal and candidate rationale](../gate-0/sources/PROPOSAL.md) · [Muse review of stock and custom hosts](../gate-0/sources/REVIEW-MUSE.md)

| Criterion | Existing tools with focused extensions | Stock Theia with extensions | Custom workbench |
| --- | --- | --- | --- |
| R01 · Local files | Reuse verified direct reads and writes. | Validate extension file access and conflict handling. | Own path resolution, writes and conflict handling. |
| R02 · Collaboration | Follow-ups demonstrated. Live Stop needs runtime evidence. | Verify the chosen agent exposes an actual stop acknowledgement. | Coordinate the UI, worker and runtime stop states. |
| R03 · Visual interaction | Extend the verified manual selection route with symbol and schema links. Cross-tool selection may go stale. | Place linked source and schema views in one host. Confirm source mapping for the chosen language. | Control the entire selection flow. Build or integrate every source resolver. |
| R04 · Workspace | Preserve the tested shared root. Measure the cost of switching views. | Shared panels could retain context. Verify document and data views. | Define navigation, revision tracking and previews. |
| R05 · Owned memory | Extend verified plain-file records with joint file and memory search. | Let extensions use the same local records and expose their paths. | Own the search interface, correction and export paths. |
| R06 · Provider switch | Retain the export. Correct continuation remains open. | Keep workspace records independent of host chat storage. Verify a second receiver. | Own runtime adapters and handoff tests. Model output still needs verification. |
| R07 · Recovery | Reuse verified diffs and save recovery. Test the live-stop boundary. | Connect edit and task events to staged changes. Test cancellation and restore. | Own staging, failure handling and preservation of concurrent edits. |
| R08 · MCP lifecycle | Reuse the demonstrated session-scoped route. Check new views with MCP absent. | Verify registration, removal and core operation in the selected host. | Supply and maintain service discovery, scope and removal. |
| Embedded terminal (separate stage) | Add an Ordia pane to the existing workflow. It displays the VT state and runs herdr. | If selected, host the same Ordia terminal pane in a Theia view. | If selected, host the pane directly in the workbench shell. |
| Build and maintenance burden | Lowest expected initial effort for the two focused extensions. Ongoing work covers selection and revision handoff. The terminal stage adds renderer, font, window and herdr CLI upkeep. | Intermediate. Maintain the terminal renderer and its Theia view alongside the extensions and runtime integration as the host evolves. | Highest. Maintain the terminal renderer and window integration alongside shell packaging, updates, navigation, cancellation and recovery. |
| Provider dependency | The current agent's control surface is a dependency. Keep durable state in files. | Host and agent extension APIs add dependencies. Subscription entitlement and runtime quality are unverified. | The shell can hide provider APIs, but each adapter binds the owner to those APIs and their changes. |

**The recommended first candidate is the existing workflow with focused extensions.** Five requirements were satisfied in its tested scope. The owner can compare two specific additions against today's workflow and judge whether tracing a caller, opening its schema and finding the relevant decision takes less work. Stock Theia merits reconsideration if a correct selection repeatedly loses its target across tools or the transfer costs outweigh the time saved. A custom shell would require a demonstrated obstacle in both lighter routes and an owner-accepted maintenance budget. [Gate 0 coverage and friction](../gate-0/GATE-0-DECISION.md)

**Embedded terminal.** Ordia will embed libghostty-vt 1.0 to parse terminal output and maintain the screen state. Ordia will implement the renderer, font handling and window integration that display that state. For agent sessions, herdr will run as a process inside the embedded pane. Ordia will use the herdr CLI to send prompts, read the session screen and relay the owner's approval decisions. [libghostty-vt overview](https://lib.ghostty.org/vt/index.html) · [herdr agent automation](https://herdr.dev/tui/docs/agent-automation/)

Terminal integration has its own stage. The minimum comparison can begin under the conditions in §6 before the terminal is built. It covers the two focused extensions in §3 for tracing code changes to source and schema and for searching project files and memory together.

## 5. Assumptions and risks

**Terminal API and rendering cost.** Ordia's Ghostty dependency is limited to libghostty-vt 1.0, released on 2026-11-06 under the MIT license with a stable C ABI. The full libghostty API, which includes the renderer, is still evolving and is outside the design. The VT core supplies cell and cursor state. Ordia must keep glyph rendering, font fallback and redraws on window resize correct as fonts and host windows change. That recurring work belongs to the terminal stage. [Release notes](https://lib.ghostty.org/vt/release-notes.html) · [Ghostty library scope](https://ghostty.org/docs/about) · [VT rendering guide](https://lib.ghostty.org/vt/guide-rendering.html)

| Open area | Design treatment | Evidence needed to close it |
| --- | --- | --- |
| R02 · Live interruption | Split writes into bounded units. Show the active unit, the stop request and the runtime acknowledgement. A deadline expiry has its own state. | On an isolated task, the owner presses Stop during a witnessed active unit. Correlate the request, the worker's end and the absence of new work before accepting a follow-up. A timeout leaves this item open. |
| R07 · Recovery after interruption | Stage changes per task, retain the pre-edit revision and publish only verified output. Handle an already modified file explicitly during rollback. | After a witnessed stop between staged and published output, inspect which writes landed. Compare restored files to their initial hashes, preserve a seeded user edit and verify the redirected result. A failed-save check alone covers only that failure mode. |
| SEC-01–05 · Workspace isolation | Treat external reads, external writes, path and symlink boundaries, synthetic credentials and outbound transfer as five open controls. The scoped positive control could not start in Gate 0. | Before construction, an independently authorized check would need a functioning scoped runtime and an observable allowed in-root operation. Record the expected and observed decision for each control using only a disposable workspace, synthetic data and a controlled destination. Any unobservable item stays open. SEC-06 verified failed-save recovery only. [Security baseline](../gate-0/SECURITY-BASELINE.md) |

Two other assumptions affect the recommendation. **Trace accuracy** depends on the chosen language and the freshness of the schema. Each relationship needs a source or an explicit unknown, especially for dynamic dispatch, generated queries and undeclared keys. **Memory and runtime reliability** have separate failure modes. A proposed preference should remain distinguishable from an owner-confirmed one. A new receiver should produce an independently checked result from the corrected records. The one failed S03 continuation shows why exporting valid files alone cannot answer that question. [Muse review, §§3–5](../gate-0/sources/REVIEW-MUSE.md) · [S03 results](../gate-0/EXPERIMENT-RESULTS.md)

**An undeclared target cannot be verified against the source.** A citation check can pass as soon as it finds the quoted line. For example, finding a column named `owner_id` establishes its location. If the source declares no foreign key, the target table remains unknown. Keep the successful citation check and the unresolved target as separate observations.

**A person judges whether the evidence supports the statement.** Automatic checks establish existence, location and agreement with an explicit declaration. A line that declares a foreign key establishes the declared relationship. A claim that every report uses that relationship requires a person to examine how the reports obtain their data.

### 5.1 Execution boundary revision for review · 2026-12-13

**Current disposition.** The actual execution path is **FAIL**. In the December 12 live attempt the interrupted worker published an obsolete report. Subsequent recovery preserved the user's edit and restored the expected files. The construction hold continues. The December 13 Mac prototype tested a separate launcher and publisher. Its results establish feasibility only for the cases observed.

| Prototype | Evidence reported | Integration requirement |
| --- | --- | --- |
| D-1 · Publication | PASS in the prototype. Direct publication retries were denied while the worker remained alive. Link-mediated publication, state modification and confirmation after Stop were denied. | The real Stop control and every route to a final file must use the same publication authority. |
| D-2 · Network | Partial PASS. A connection outside the allowed port was denied and the corresponding receiver observed zero arrivals. Hostname and DNS enforcement are unverified. | Disable direct worker networking for the first integrated R02 run. If a later task needs network access, permit it only through a trusted proxy with an explicit destination allowlist. Evaluate hostname, resolver and direct-connection policy separately. |
| D-3 · Files | Partial PASS. Writes outside staging were denied and the tested broken-isolation case prevented launch. The worker could still read home files. | Establish a default-deny read policy and verify both permitted operations and a specific denial before opening the task. |

**Worker admission.** Bind the read allowlist to the actual executable, version and launch path. Admit only runtime dependencies shown to be needed for startup and the declared input files. Record the reason for each grant. Give the worker and its descendants write access only to their run-specific staging area. Keep the user's home, credentials, publisher state, final files and observer records outside their grants. The launcher must obtain three attributable observations with the same executable and effective policy: a permitted input read, a permitted staging write and an explicit policy denial for a synthetic protected read representing the home boundary. If any observation is missing or inconsistent, keep the task closed.

**Stop and publication.** A trusted publisher owns the final destination and run state. The worker may submit a staged proposal. The publisher takes a private snapshot, validates its contents and fixed destination, then serializes the final commit with Stop requests for that run ID. The commit checks that the run is still active and makes only the validated snapshot visible atomically, in the same serialized step. A commit for the old run that becomes visible after the owner's Stop request is FAIL, regardless of when the publisher records acceptance. The publisher must therefore serialize Stop requests ahead of any commit not yet visible, and revocation takes effect before acknowledgement. Queued or repeated requests for a revoked run are rejected, including requests that arrived before Stop but have yet to commit. An indeterminate run state cannot authorize publication.

**Redirection and D-12.** After revocation, request termination of the worker and its descendants. Accept a same-thread follow-up with a fresh run ID only after independent evidence of their exit. First establish the read boundary, then integrate the real launch, Stop and publication paths. Submit D-12 for decision only with the integrated R02 verdict and outstanding security dispositions. Open D-2/D-3 items do not block submitting evidence to D-12 review, but construction approval requires each of D-1–D-3 to be PASS on the integrated path, or an explicit owner waiver naming the open item and the scope it excludes (for example, no network-needing task). The prototype grants no construction or retest budget. [Integrated acceptance checks](GATE-1-EVAL-PROTOCOL.md#21-integrated-retest)

## 6. Phases and verification plan

These are proposed phases after design approval. Each later activity needs owner authorization for its scope and resources.

| Phase | Proposed verification | Decision evidence |
| --- | --- | --- |
| 1 · Before construction | On existing tools and synthetic fixtures, revisit the three open areas in §5. Establish a comparison task with a known caller, table relationship, decision record and independent expected result. Agree on acceptable correctness, active owner time and maintenance cost before comparison. | Per-control security observations, a live-stop trace, a recovery comparison and a baseline for both priority tasks. Unobserved controls and incomplete recovery return to design review. |
| 2 · Smallest useful workflow | If a trial is authorized, compare the minimum candidate with the existing workflow on matched tasks. Have the owner identify the affected caller, table and key, inspect their definitions, find a relevant decision, correct it, and use it in a verified edit. Include an ambiguous reference and an unrelated local edit. | Record correct targets, explicit unknowns, diff scope, active owner time, manual handoffs and rework. Check a fresh session reads the correction. The owner compares accuracy and time against the agreed baseline. |
| 3 · Portability and removal | Repeat a task from exported records in a fresh, separately approved receiving runtime. Check the expected output independently on fresh attempts. Repeat the local workflow before adding a neutral MCP service and after removing it. | Record receiver correctness separately from export integrity, and verify core behavior with KATA absent. Reassess the host choice only if the results identify an obstacle or the trial exceeds the owner's limits. |
| 4 · Scope review | Compare the recorded costs and benefits with the owner's thresholds and review unresolved items. | Owner chooses whether to retain the existing workflow, approve a specific extension, compare another host or end the work. |

## 7. Decisions

### 7.1 First workflow and scope

**Owner decision · 2026-12-07**

The representative project will be a new, synthetic business web app with a small scope, UI elements, call relationships and tables with declared foreign keys. KATA is excluded from the representative project because §1 requires Ordia to work without KATA. The language is TypeScript and the schema format is SQL DDL. The owner will answer three questions from the source.

1. Where is this feature called?
2. Which tables and columns does it read, and which key relationships are declared?
3. Which relationships cannot be determined from the available material?

### 7.2 Candidate and fallback

**Owner decision · 2026-12-07**

The combination of existing tools is the first comparison candidate. Proceed to a Theia comparison if, during the first comparison, a correctly selected target is lost **at least 3 times** when switching tools, or the manual time spent reselecting targets averages **more than 5 minutes per task**. Set the custom shell's maintenance cost ceiling from measurements after concrete obstacles have been observed in both the existing-tool and Theia routes.

The owner selected an embedded terminal for a separate integration stage. Ordia will embed libghostty-vt 1.0 as the terminal core and run herdr inside the pane as the agent-session process. The integration boundary with herdr is its CLI.

### 7.3 Memory authority

**Owner decision · 2026-12-07**

Limit search to the representative project folder and the memory records folder for decisions, open tasks and preferences. Set permissions by record type. The agent may draft a record and must cite its source. For a correction, the agent may propose the change. Applying it requires the owner's confirmation. Promotion and deletion each require the owner's confirmation. For every deletion, retain a record identifying what was deleted and the fact that it was deleted.

### 7.4 Stop and recovery

**Owner decision · 2026-12-07**

The stop request, the runtime acknowledgement and the end of the existing task must each be observable. When Stop arrives, halt any write in progress before it finishes. The list of writes permitted to finish at a safe boundary starts empty. Add a write to that list only after measurement confirms its boundary. Limit recovery to the changes made by that run. If they overlap a user edit, show the diff and return the decision to the owner.

The first R02 run is a measurement run. Before it starts, record a provisional numerical threshold for the time from the stop request to the runtime acknowledgement and label it a **hypothesis**. The owner sets the binding latency limit after reviewing the measured result. That limit applies prospectively. [Evaluation protocol §1](GATE-1-EVAL-PROTOCOL.md#1-scope-roles-and-common-record)

### 7.5 Security and portability

**Muse decision under delegation from the owner · 2026-12-07. If the owner reverses this decision, the owner's decision takes precedence.**

Limit the first security evaluation to an isolated, disposable workspace, synthetic data and controlled destinations. Start with tool permissions limited to reads and writes inside the workspace. Keep outbound transfers and network access disabled. First observe an authorized operation inside the workspace, then assess each boundary control separately. Construction stays on hold if even one control remains unobserved. Partial observations cannot lift the hold. Evaluate portability by transferring only the essential records to a separately approved receiving runtime.

### 7.6 Efficiency and commitment

**Muse decision under delegation from the owner · 2026-12-07. If the owner reverses this decision, the owner's decision takes precedence.**

Compare the candidate with the existing non-AI workflow on the same task. The accuracy floor requires correct target identification and **zero cases of marking an unknown as false**. Exclude any candidate that misses this floor from the time comparison. Continue only if active time falls by **at least 20%** relative to the existing non-AI workflow **and** the number of manual handoffs decreases. Keep the trial within the evaluation protocol's estimated budget of **4 executions and about 1 hour of active owner time**. Allow no new build or purchase costs during the comparison. Gate 0 results are excluded from the baseline.

**Still open.** The numerical Stop latency limit and the custom shell's maintenance cost ceiling await the measurements specified above. The specific synthetic fixtures for the security trial remain open, and the receiving runtime still requires separate selection and approval. The ongoing maintenance budget, final architecture selection and any subsequent implementation authorization remain pending.
