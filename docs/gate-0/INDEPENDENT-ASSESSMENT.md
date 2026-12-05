# Gate 0 independent assessment

Written on 2026-12-04 after reading the original proposal and the v1.1 directive, including all eight confirmed requirements and architectural constraints. The Muse review contents had not been opened or supplied in the conversation when this assessment was recorded. The fact that the Muse review exists and that two other review sources are missing was known. Claims below are hypotheses and judgments for test design. All eight requirement statuses are UNASSESSED.

## Preliminary judgment

The proposal describes a plausible workflow, but its PoC would establish that several parts can be connected. It would not measure whether a new workbench improves everyday work enough to justify maintaining its shell, automation, integration, and update paths. Measure actual work and correctness in the existing workflow first. Stay platform-neutral and preserve KATA as an optional external MCP service.

| Requirement | Existing path to investigate | Uncertainty that merits a test |
| --- | --- | --- |
| R01 | Local agent with workspace-scoped file operations | Whether it can edit the intended local document and data paths across existing permission boundaries |
| R02 | Agent steering and stop controls | Whether a change arrives while execution is active and prevents stale side effects |
| R03 | Browser inspector or element-selection handoff plus source search | Whether the selected occurrence resolves to the intended source, especially for visually repeated components |
| R04 | Editor, terminal, document and data previews, and chat sharing one workspace root | Whether the context stays coherent across file types and transitions without recurring manual handoffs |
| R05 | User-owned Markdown and structured workspace records | Whether the user can inspect, correct, export, and keep authoritative decisions and unfinished work |
| R06 | Portable workspace records loaded by a second supported runtime | Whether the receiving runtime can continue correctly with a corrected record and no access to the originating session |
| R07 | Diffs, tests, document comparisons, and scoped backups or Git restore paths | Whether failed writes are detected and the original is recoverable without losing unrelated edits |
| R08 | Scoped MCP registration and removal | Whether unrelated local file and conversation functions survive adding and removing one service |

## Reasons Ordia may be unnecessary

- Existing local agents and editors may already handle direct editing, steering, testing, and patch inspection. Workspace-scoped records, diffs, and recovery may cover much of the proposed memory and verification work without another runtime.
- A selection-to-source helper could cover a demonstrated visual gap if existing inspection and element handoff are insufficient. A precise locator and a targeted edit are measurable independently of a general view SDK.
- Standard office formats and local preview tools may cover verified document and data edits without installing an office server. If file context carries through the tools, opening a separate viewer may be only a transition cost.
- The proposal's file-based memory can be tested as ordinary owned records. Provider migration is an operational test of those records and their ingestion. Subscription integration and portability are different questions.
- Existing MCP clients may already provide the removable integration needed for KATA and other services. A neutral service can verify lifecycle behavior without importing KATA logic or its data model.

## Main risks to test

The hardest assumption is that a coherent surface removes enough recurring work to offset operating a new application. Count duplicated context handoffs, incorrect source edits, repeated interruptions, navigation, and recovery burden, while checking the completed result independently. A shared shell may leave those burdens intact. A post-write diff can detect incorrect edits but cannot reverse an external side effect or serve as a preventive permission boundary. Keep security observations separate from convenience and do not treat reviewer consensus as empirical evidence.

Theia, Electron, Dockview, Docks, Codex App Server, and Theia AI remain unapproved candidates. Voice, embedded office editing, production architecture, and KATA changes are outside this preparation.
