# Ordia Glass — Theia integration preview
Source baseline: the Mac's existing theia-browser-try (Theia 1.78.0), not the Ordia UI Lab HTML or the Gate 0 Git branch. This is a separate candidate. No current app, existing workspace, GitHub branch or host source changed.

## Current layout
The owner approved the [workbench layout baseline](docs/workbench-layout-baseline.md) on 2026-12-16 JST. The sections below record the implementation history.

## Run
Execute `./start-preview.sh`, then open http://127.0.0.1:3138/ on this Mac. The launcher creates isolated synthetic data; it does not use the regular Ordia data root. It does not launch a model, enable web testing, launch a terminal, or publish anything by itself. Native Theia Terminal remains the operator's real local shell. No shell command is executed by the preview on the user's behalf.

The checked-in sources are under `ordia-theia/src`. The local copy depends on node_modules from the existing Theia checkout; this is not a distributable bundle. To rebuild with the installed Node version: `(cd ordia-theia && npm run build) && node esbuild.mjs --mode production --static-compression=false`.

## Verified in an isolated Mac Theia session (2026-12-15)
TypeScript and both client/server builds passed. Theia rendered a native Explorer, central Ordia Chat, and native right dock. Quick commands opened. The review widget showed two staged snapshots from an isolated run. Opening its log tab, closing and returning focus to the same chat button, expanding chat by closing both sidebars, and switching to opaque material were exercised. Opening the native terminal showed Terminal 0; no commands were entered. Polling now invalidates an in-flight run detail when its status changes, preventing a cached running snapshot from hiding the finished diff.

## Remaining
- The right review shows actual current/staging snapshots, not Monaco inline diff.
- The native terminal uses the Theia bottom dock. The right dock contains run preview and log only.
- A global toolbar matching the full-width mock, launch/reload on the existing user workspace, review selection persistence, and visual polish remain.
- No validation of Codex live execution, real-data write/confirm, security gates, or packaging.

## Browser-annotation layout pass (2026-12-15)
- The bottom-right split control remains in place while its review drawer opens upward. On first load the drawer is collapsed. An inline change card still supplies an existing run's snapshots and opens the drawer.
- The conversation uses its own scroll area with a fixed bottom composer. Project, worker, web-test, and connection options remain accessible from **Work settings** rather than occupying the message flow.
- The brand and connection status are in Theia's global top menu strip, at its right end. The left Explorer and native lower Terminal are unchanged.
- Verified on Mac in the local Theia preview: initial collapse and right-bottom placement, upward reveal and toggle collapse, upper-right nav position, pinned composer, and draft preservation when settings open. No model call or real file write was triggered by the browser checks.

## Agent workspace layout (2026-12-15)
The Ordia mark leads the top row. Quick Command is centered against the full window. The Theia Outline remains a separate read-only code navigation view. The agent tab bar replaces the single redundant native chat tab; Theia editor tabs are still available when other editors are present.

Use **+** to add Claude, Muse, or ChatGPT. Select one pane, two columns, two rows, or a 2×2 grid. Opening a split fills free slots with visible provider placeholders without any external call. This preview uses only the existing Codex path; Claude, Muse, and ChatGPT do not accept messages or route them elsewhere. Layout and open tabs are remembered per browser, and the Codex in-session draft survives switching layouts.

Verified against the running Mac preview: left brand, exact center command, chat-only native-strip hiding, manual provider tab addition, side-by-side, stacked and 2×2 layouts, Codex draft preservation, and the absence of a send control on disconnected provider panels. No provider calls were made in this pass.

## Dedicated right-side views (2026-12-15)
The native Outline view is a collapsible section under Explorer → Workspace; its right activity icon is no longer needed. Open the right dock from **뷰** in the bottom status bar. Within the right dock, use **오른쪽 뷰** to expand or collapse from the bottom; the chat remains in place.

- **Browser:** enter an HTTPS URL or an HTTP loopback development URL. The embedded frame is sandboxed; sites that block embedding have a normal new-tab link. This is a user-operated view, not automatic browsing by an agent.
- **Result:** a chat turn's **결과 보기** or **변경 보기** opens the selected run, actual responses, snapshots and log on the right. Confirm and stop remain in Chat. Closing the right view restores focus to the button that opened the result.
- **Document:** choose a local text, Markdown or code file in the Theia picker. Right-side preview is read-only and limited to 512 KiB. PDF and Office rendering are not implemented.

Verified on Mac in the running local Theia preview: Outline nested under Workspace and absent on the right; the bottom status control reopened the view; a sandboxed browser frame requested an isolated loopback fixture; the native picker rendered the synthetic README; existing results opened on the right while chat stayed in place and regained focus on close. No model calls or file writes were triggered by the UI checks.

## Workbench controls (2026-12-15)
The Explorer toggle sits above the existing file icon in the left rail. The top-right split icon opens the real right-side view. Glass opacity and focus mode live under Work settings → Display. A chat-only dock hides the native tab row and refits its layout, so the agent bar aligns with the top of the dock; ordinary editor tabs appear when a file is open and the gap disappears again after it closes. Verified all transitions in the local Mac preview.

## Sidebar and composer refinement (2026-12-15)
- Use the upper-right panel icon to open or collapse Browser, Result, and Document. Drag the vertical divider to adjust its width. Removed duplicate bottom controls and the extra inner drawer.
- Use the chevron at the right of the agent bar to fold or unfold the layout controls and other agent tabs. The active tab stays visible and the selected split is unchanged.
- The composer places Work settings (+), the message field, and Send on one row. Plan vs. Act is under Work settings, not a second send action. The browser owns text while an IME composition is active; the send action stays disabled until composition commits.
- TypeScript and frontend/backend builds passed on Mac. Browser checks covered panel collapse and a 90 px divider drag (the right dock gained 90 px; the chat lost 90 px), fold/unfold, and Korean Chromium composition across a polling refresh. The test did not send a chat message or exercise the physical macOS Korean keyboard.

## Extensions-enabled preview
`./scripts/extensions-preview.sh --build` builds the pinned Theia extension host and Open VSX manager in an isolated directory. `./scripts/extensions-preview.sh` starts the loopback-only preview at http://127.0.0.1:3139/ with a synthetic workspace. The original preview process is not restarted.

Open **Extensions** in the left activity bar. This preview uses its own extension installation directory and does not load `~/.vscode/extensions` or a personal Theia configuration. Extensions that declare an Activity Bar view contribute their own left icon; extensions without a view still appear in the extension manager. Runtime installation uses Open VSX or **Extensions: Install from VSIX...**. Compatibility is per extension. Install only extensions you trust: their code runs separately from the Ordia worker's staging and approval controls.

## Fold the chat pane (2026-12-15)
The chevron at the end of the agent row folds the entire chat pane, not its tabs. If an editor is open, it becomes visible. Otherwise, the native right view fills the space without reloading its current tab. The global **Chat** button returns to the same conversation and keeps the draft. It restores the sidebar widths, and closes the right view if it was opened only as a fallback. The previous agent grid configuration stays unchanged.
Both outer dividers support mouse drag. A focused divider also accepts left/right arrows; hold Shift for a larger step. Explorer and the right view retain their own open/close controls.

## Workspace start and View dock (2026-12-15)
This revision supersedes the automatic full-width View on chat fold. If there is no open editor, the work area shows Start actions for Chat, existing run results, and new-project setup. Opening setup does not create a project. If a file is open, folding Chat returns to the editor. The left rail's speech-bubble icon, directly below Search, opens or folds Chat without discarding its draft. Explorer is capped at 320 px or 35% of the window, whichever is smaller.
The native Theia bottom dock now sits below **View**. Terminal, Problems and other native tool tabs keep their native commands and widget instances. Opening Terminal can reveal a closed View. The **View Full** button uses all horizontal workspace area and restores the previous split on a second press, without opening a new browser tab or changing the selected View.
Mac browser QA covered the 1420 px screenshot viewport, the 320 px Explorer cap on drag and reopen, full-width View and exact split restoration, the chat draft, project-name focus without a write, and opening an existing file. A separate synthetic preview verified native Terminal and Problems beneath View; no terminal command was entered.

## View tools drawer (2026-12-15)
**Terminal · Problems** starts collapsed. Its bottom strip opens the native Theia dock to its remembered height and does not close existing tabs when collapsed. In Mac browser QA at 1420 × 955, the dock opened to 329 px, was dragged to 381 px, and returned to 381 px after both toggling and reloading. Reload itself kept the dock closed, with Problems and Terminal still available. See [the automatic View investigation](docs/automatic-view-preview.md) for the document-only automatic preview and the separate browser proposal.
