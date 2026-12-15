import React from 'react';
import URI from '@theia/core/lib/common/uri';
import { ReactWidget } from '@theia/core/lib/browser/widgets/react-widget';

import type { ApplicationShell } from '@theia/core/lib/browser/shell/application-shell';
import type { WidgetManager } from '@theia/core/lib/browser/widget-manager';
import type { CommandService } from '@theia/core/lib/common/command';
import type { OrdiaNavigation } from './ordia-navigation.js';
import { selectStagedDocument } from './ordia-auto-preview.js';
import { OrdiaReviewWidget } from './ordia-review.js';

type Any = any;
const agents = {
  codex: { name: 'Codex', tone: 'blue' },
  claude: { name: 'Claude', tone: 'peach' },
  muse: { name: 'Muse', tone: 'violet' },
  chatgpt: { name: 'ChatGPT', tone: 'mint' }
} as const;
type AgentId = keyof typeof agents;
type ChatLayout = 'single' | 'columns' | 'rows' | 'grid';
const agentKeys = ['codex', 'claude', 'muse', 'chatgpt'] as const;
const layouts: { id: ChatLayout; label: string; icon: string }[] = [
  { id: 'single', label: '한 화면', icon: '▣' },
  { id: 'columns', label: '좌우 분할', icon: '◫' },
  { id: 'rows', label: '상하 분할', icon: '⬒' },
  { id: 'grid', label: '4분할', icon: '⊞' }
];
function agentPrefs(): { open: AgentId[]; active: AgentId; layout: ChatLayout } {
  const defaults = { open: ['codex'] as AgentId[], active: 'codex' as AgentId, layout: 'single' as ChatLayout };
  try {
    const data = JSON.parse(localStorage.getItem('ordia.agentLayout.v1') || 'null');
    if (!Array.isArray(data?.open)) return defaults;
    const open = [...new Set<AgentId>(['codex', ...data.open.filter((id: AgentId) => agentKeys.includes(id))])];
    return {
      open,
      active: open.includes(data.active) ? data.active : 'codex',
      layout: layouts.some(l => l.id === data.layout) ? data.layout : 'single'
    };
  } catch { return defaults; }
}
const h = React.createElement;

export class OrdiaWidget extends ReactWidget {
  static readonly ID = 'ordia-panel';
  static readonly LABEL = '오르디아';
  shell?: ApplicationShell;
  widgetManager?: WidgetManager;
  commands?: CommandService;
  private nav?: OrdiaNavigation;
  private agentState = agentPrefs();
  private setAgentState(next: ReturnType<typeof agentPrefs>): void {
    this.agentState = next;
    try { localStorage.setItem('ordia.agentLayout.v1', JSON.stringify(next)); } catch { /* local persistence is optional */ }
    this.update();
  }
  private selectAgent(id: AgentId): void {
    const prior = this.agentState;
    if (id !== prior.active) this.cancelAutoPreview();
    if (prior.open.includes(id)) { this.setAgentState({ ...prior, active: id }); return; }
    this.setAgentState({ ...prior, open: [...prior.open, id], active: id });
  }
  private closeAgent(id: AgentId): void {
    if (id === 'codex') return;
    const prior = this.agentState;
    this.setAgentState({ ...prior, open: prior.open.filter(item => item !== id), active: prior.active === id ? 'codex' : prior.active });
  }
  private setChatLayout(layout: ChatLayout): void {
    const prior = this.agentState;
    const count = layout === 'grid' ? 4 : layout === 'single' ? 1 : 2;
    const open = [...prior.open];
    // Fill empty slots locally. This never contacts a provider.
    for (const id of ['chatgpt', 'claude', 'muse'] as const) if (open.length < count && !open.includes(id)) open.push(id);
    this.setAgentState({ ...prior, open, layout });
  }
  private settingsOpen = false;
  private sendingChat = false;
  private chatComposing = false;
  private chatTextarea: HTMLTextAreaElement | null = null;
  private chatFolded = false;
  private paneChanging = false;
  private lastEditorId?: string;
  private viewSnapshot?: { left: number; right: number };
  private syncWorkspace?: () => void;

  get chatPaneVisible(): boolean { return !this.chatFolded && !this.viewFull && this.isVisible; }
  get viewFull(): boolean { return !!this.viewSnapshot; }

  private centralArea() {
    const parent = this.shell?.mainPanel.parent;
    return parent?.id === 'theia-bottom-split-panel' ? parent : undefined;
  }

  private sideWidth(side: 'left' | 'right'): number {
    return this.shell?.node.querySelector('#theia-' + side + '-content-panel')?.getBoundingClientRect().width || 0;
  }

  private setChatFolded(folded: boolean): void {
    this.chatFolded = folded;
    if (folded) this.cancelAutoPreview();
    this.shell?.node.toggleAttribute('data-ordia-chat-folded', folded);
    this.syncWorkspace?.();
  }

  wirePaneLayout(syncWorkspace: () => void): void {
    const shell = this.shell;
    if (!shell) return;
    this.syncWorkspace = syncWorkspace;
    const sync = () => queueMicrotask(() => {
      this.syncWorkspace?.();
      if (this.chatFolded && !this.viewFull) void this.reconcileFoldedChat();
    });
    this.toDispose.push(shell.onDidAddWidget(sync));
    this.toDispose.push(shell.onDidRemoveWidget(sync));
    const rightTabs = shell.rightPanelHandler.tabBar;
    rightTabs.currentChanged.connect(this.cancelAutoPreview);
    this.toDispose.push({ dispose: () => { rightTabs.currentChanged.disconnect(this.cancelAutoPreview); } });
    this.toDispose.push(shell.onDidChangeCurrentWidget(({ newValue }) => {
      if (newValue && newValue !== this && shell.getAreaFor(newValue) === 'main') this.lastEditorId = newValue.id;
      this.syncWorkspace?.();
    }));
    // On a clean workspace, show actions instead of opening a chat by default.
    this.setChatFolded(true);
  }

  async toggleChatPane(): Promise<void> {
    if (!this.chatPaneVisible) await this.revealChatPane();
    else await this.foldChatPane();
  }

  async revealChatPane(): Promise<void> {
    const shell = this.shell;
    if (!shell || this.paneChanging) return;
    this.paneChanging = true;
    try {
      this.restoreViewLayout();
      this.setChatFolded(false);
      await shell.activateWidget(this.id);
      this.chatTextarea?.focus();
    } finally {
      this.paneChanging = false;
      this.syncWorkspace?.();
    }
  }

  async openRunView(): Promise<void> {
    this.reviewPanel?.showResults();
    await this.showRightView();
  }

  private projectSlugInput?: HTMLInputElement;
  private focusProjectSlug = false;

  private bindProjectSlug = (node: HTMLInputElement | null): void => {
    this.projectSlugInput = node ?? undefined;
    if (node && this.focusProjectSlug) {
      this.focusProjectSlug = false;
      node.focus();
    }
  };

  async startProject(): Promise<void> {
    await this.revealChatPane();
    if (this.agentState.active !== 'codex') this.selectAgent('codex');
    // Open setup only. Creating a project still requires a name and an explicit action.
    this.switchChat('');
    this.settingsOpen = true;
    this.update();
    if (this.projectSlugInput?.isConnected) this.projectSlugInput.focus();
    else this.focusProjectSlug = true;
  }

  async toggleViewFull(): Promise<void> {
    this.cancelAutoPreview();
    const shell = this.shell;
    const center = this.centralArea();
    if (!shell || !center || this.paneChanging) return;
    this.paneChanging = true;
    try {
      if (this.viewFull) {
        this.restoreViewLayout();
      } else {
        if (!shell.rightPanelHandler.tabBar.currentTitle) await this.showRightView();
        if (!shell.rightPanelHandler.tabBar.currentTitle) return;
        this.viewSnapshot = { left: this.sideWidth('left'), right: this.sideWidth('right') };
        shell.node.setAttribute('data-ordia-view-full', '');
        center.hide();
        shell.leftPanelHandler.container.hide();
        shell.rightPanelHandler.tabBar.parent?.hide();
      }
    } finally {
      this.paneChanging = false;
      this.syncWorkspace?.();
    }
  }

  restoreViewLayout(): void {
    const shell = this.shell;
    const saved = this.viewSnapshot;
    if (!shell || !saved) return;
    this.viewSnapshot = undefined;
    shell.node.removeAttribute('data-ordia-view-full');
    this.centralArea()?.show();
    shell.leftPanelHandler.container.show();
    shell.rightPanelHandler.tabBar.parent?.show();
    if (shell.leftPanelHandler.tabBar.currentTitle && saved.left) shell.resize(saved.left, 'left');
    if (shell.rightPanelHandler.tabBar.currentTitle && saved.right) shell.resize(saved.right, 'right');
    this.syncWorkspace?.();
  }

  private async foldChatPane(): Promise<void> {
    if (this.paneChanging || this.chatFolded) return;
    this.setChatFolded(true);
    await this.reconcileFoldedChat();
  }

  private async reconcileFoldedChat(): Promise<void> {
    const shell = this.shell;
    if (!this.chatFolded || this.paneChanging || !shell || this.viewFull) return;
    const editors = shell.getWidgets('main').filter(widget => widget !== this && !widget.isDisposed);
    const editor = editors.find(widget => widget.id === this.lastEditorId) ?? editors[0];
    if (!editor) { this.syncWorkspace?.(); return; }
    this.paneChanging = true;
    try {
      const ownBar = Array.from(shell.mainPanel.tabBars()).find(bar => bar.titles.some(title => title.owner === this));
      if (ownBar?.titles.length === 1) shell.mainPanel.addWidget(this, { mode: 'tab-before', ref: editor });
      if (!editor.isVisible || shell.currentWidget === this) await shell.activateWidget(editor.id);
    } catch (error) {
      this.setChatFolded(false);
      this.error = this.message(error);
      this.update();
    } finally {
      this.paneChanging = false;
      this.syncWorkspace?.();
    }
  }
  private bindChatTextarea = (element: HTMLTextAreaElement | null): void => {
    this.chatTextarea = element;
    this.chatComposing = false;
    if (element) element.value = this.input.chat;
  };
  private setChatDraft(value: string): void {
    this.input.chat = value;
    if (this.chatTextarea && !this.chatComposing && this.chatTextarea.value !== value) this.chatTextarea.value = value;
  }
  private updateChatDraft(element: HTMLTextAreaElement): void {
    this.input.chat = element.value;
    this.update();
  }
  private reviewPanel?: OrdiaReviewWidget;
  private previewInteraction = 0;
  private pendingPreview?: { runId: string; rootId: string };
  private cancelAutoPreview = (): void => {
    this.previewInteraction++;
    this.pendingPreview = undefined;
  };
  private switchChat(rootId: string): void {
    if (rootId !== this.selectedChat) this.cancelAutoPreview();
    this.selectedChat = rootId;
  }
  private offerStagedPreview(rootId: string, runId: string, detail: Any): void {
    const pending = this.pendingPreview;
    const panel = this.reviewPanel;
    const shell = this.shell;
    if (!pending || pending.runId !== runId || pending.rootId !== rootId
        || detail?.id !== runId || detail?.root_id !== rootId || detail?.status === 'running') return;
    // Consume the exact new run once. Polling or reopening an old chat cannot
    // replay it, even when the result was ambiguous or the View was in use.
    this.pendingPreview = undefined;
    if (this.selectedChat !== rootId || !this.chatPaneVisible || this.viewFull || !panel?.isAttached || !shell
        || panel.node.contains(document.activeElement)) return;
    const documentPreview = selectStagedDocument(detail);
    if (!documentPreview) return;
    panel.showStagedDocument(documentPreview);
    this.returnToReview = undefined;
    // Unlike activateWidget, revealWidget does not take focus from the composer.
    void shell.revealWidget(panel.id).catch(() => { /* The manual Result card stays available. */ });
  }
  wireNavigation(nav: OrdiaNavigation): void {
    this.nav = nav;
    nav.chat = this;
    nav.update();
  }
  get connected(): boolean { return this.health?.ok === true; }
  get solidGlass(): boolean { return this.solid; }
  refreshConnection(): void { void this.refresh(); }
  commandPalette(): void { void this.runCommand('workbench.action.showCommands'); }
  toggleExplorer(): void { void this.toggleExplorerPanel(); }
  focusChat(): void { void this.toggleFocus(); }
  editSettings(): void {
    this.settingsOpen = !this.settingsOpen;
    if (this.settingsOpen && this.agentState.active !== "codex") this.selectAgent("codex");

    this.update();
    if (this.settingsOpen) void this.shell?.activateWidget(this.id);
  }
  toggleGlass(): void {
    this.solid = !this.solid;
    localStorage.setItem('ordia.solidGlass', String(this.solid));
    this.applyGlass();
    this.nav?.update();
  }
  private returnToReview?: HTMLButtonElement;
  private savedPanels?: { left: boolean; right: boolean };
  private solid = localStorage.getItem('ordia.solidGlass') === 'true';

  wireReview(review: OrdiaReviewWidget): void {
    this.reviewPanel = review;
    review.onViewInteraction = this.cancelAutoPreview;
    review.openTerminal = () => void this.runCommand('workbench.action.terminal.toggleTerminal');
  }
  private async runCommand(id: string): Promise<void> {
    try { await this.commands?.executeCommand(id); }
    catch (e) { this.error = this.message(e); this.update(); }
  }
  private returnToChat(): void {
    if (this.returnToReview?.isConnected && this.chatPaneVisible) this.returnToReview.focus();
  }
  async toggleRightView(): Promise<void> {
    this.cancelAutoPreview();
    if (!this.shell) return;
    this.savedPanels = undefined;
    if (this.viewFull) this.restoreViewLayout();
    if (!this.shell.rightPanelHandler.tabBar.currentTitle) {
      await this.showRightView();
      return;
    }
    await this.shell.collapsePanel('right');
    if (this.returnToReview?.isConnected && this.chatPaneVisible) this.returnToChat();
    else this.nav?.node.querySelector<HTMLButtonElement>('.ordia-nav-right')?.focus();
  }
  private async toggleExplorerPanel(): Promise<void> {
    const shell = this.shell;
    if (!shell) return;
    this.savedPanels = undefined;
    if (shell.leftPanelHandler.tabBar.currentTitle) await shell.collapsePanel('left');
    else shell.expandPanel('left');
  }
  private async toggleFocus(): Promise<void> {
    const shell = this.shell;
    if (!shell) return;
    if (shell.isExpanded('left') || shell.isExpanded('right')) {
      this.savedPanels = { left: shell.isExpanded('left'), right: shell.isExpanded('right') };
      await shell.collapsePanel('left');
      await shell.collapsePanel('right');
    } else {
      const previous = this.savedPanels || { left: true, right: true };
      if (previous.left) shell.expandPanel('left');
      if (previous.right) shell.expandPanel('right');
      this.savedPanels = undefined;
    }
    await shell.activateWidget(this.id);
  }
  private applyGlass(): void { document.body.classList.toggle('ordia-glass-solid', this.solid); }
  async showRightView(): Promise<void> {
    this.cancelAutoPreview();
    try {
      if (!this.widgetManager || !this.shell) return;
      const review = await this.widgetManager.getOrCreateWidget<OrdiaReviewWidget>(OrdiaReviewWidget.ID);
      this.returnToReview = undefined;
      this.wireReview(review);
      if (!review.isAttached) await this.shell.addWidget(review, { area: 'right', rank: 10 });
      await this.shell.activateWidget(review.id);
    } catch (e) { this.error = this.message(e); this.update(); }
  }
  private async openReview(runId: string, status: string, detail: Any, origin: HTMLButtonElement): Promise<void> {
    this.cancelAutoPreview();
    try {
      if (!this.widgetManager || !this.shell) return;
      const review = await this.widgetManager.getOrCreateWidget<OrdiaReviewWidget>(OrdiaReviewWidget.ID);
      this.returnToReview = origin;
      this.wireReview(review);
      review.setReview({ runId, status, files: detail.diff || [], events: detail.events || [], error: detail.error, applied: detail.applied || [] });
      if (!review.isAttached) await this.shell.addWidget(review, { area: 'right' });
      await this.shell.activateWidget(review.id);
    } catch (e) { this.error = this.message(e); this.update(); }
  }
  stateData: Any = { projects: [], memory: [], project_files: {}, runs: [], questions: [], answers: [] };
  detail: Any = null;
  questionDetail: Any = null;
  openerService: Any = null;
  fileView: Any = null;
  searchResults: Any[] = [];
  selectedRun = '';
  selectedProject = '';
  worker = 'codex';
  webTest = false;
  mode = 'act';
  selectedChat: string | null = null;
  details: Any = {};
  private readonly detailStatus = new Map<string, string>();
  private readonly detailPending = new Map<string, { status: string }>();
  instruction = '';
  includeFiles: string[] = [];
  includeMemory: string[] = [];
  followup = '';
  answer: Any = {};
  questionAction = 'submit';
  error = '';
  health: Any = null;
  manualUrl = localStorage.getItem('ordia.hostUrl') || '';
  manualToken = localStorage.getItem('ordia.hostToken') || '';
  searchQuery = '';
  projectSlug = '';
  connError = false;
  private timer?: ReturnType<typeof setInterval>;
  private kataNotice = '';
  private copiedQuestionId?: string;
  private copyTimer?: ReturnType<typeof setTimeout>;
  private input = { kataType: '', instruction: '', followup: '', chat: '', search: '', manualUrl: this.manualUrl, manualToken: this.manualToken };

  constructor() {
    super();
    this.id = OrdiaWidget.ID;
    this.title.label = '에이전트';
    this.title.caption = OrdiaWidget.LABEL;
    this.title.iconClass = 'ordia-icon';
    this.title.closable = true;
  }

  protected onAfterAttach(msg: Any): void {
    super.onAfterAttach(msg);
    this.applyGlass();
    this.refresh();
    this.timer = setInterval(() => this.refresh(), 3000);
  }
  protected onBeforeDetach(msg: Any): void { this.clearPolling(); super.onBeforeDetach(msg); }
  dispose(): void { this.clearPolling(); clearTimeout(this.copyTimer); super.dispose(); }
  private clearPolling(): void { if (this.timer) clearInterval(this.timer); this.timer = undefined; }
  private async api(path: string, init?: Any): Promise<Any> {
    const manual = this.manualUrl.trim();
    let url = '/ordia-api' + path;
    const headers: Any = { ...(init?.headers || {}) };
    if (manual) {
      if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(manual)) throw new Error('수동 Host URL은 http://127.0.0.1:포트 형식이어야 합니다.');
      url = manual + '/api' + path;
      headers.Authorization = `Bearer ${this.manualToken}`;
    }
    const response = await fetch(url, { ...init, headers });
    const text = await response.text();
    let value: Any; try { value = text ? JSON.parse(text) : {}; } catch { value = text; }
    if (!response.ok) throw new Error(value?.error || `요청 실패 (${response.status})`);
    return value;
  }
  private async refresh(): Promise<void> {
    try {
      const value = await this.api('/state');
      this.stateData = value;
      if (!this.selectedProject) this.selectedProject = value.projects?.[0] || '';
      this.health = { ok: true };
      if (this.connError) { this.error = ''; this.connError = false; }
      if (this.selectedChat === null && value.runs?.length) this.selectedChat = this.threads()[0]?.root || '';
      if (this.selectedChat) this.loadThread(this.selectedChat);
    } catch (e) {
      this.health = { ok: false }; this.connError = true; this.error = e instanceof Error ? e.message : '연결할 수 없습니다.';
    }
    this.nav?.update();
    this.update();
  }
  private async loadRun(id: string): Promise<void> { try { this.detail = await this.api(`/runs/${encodeURIComponent(id)}`); this.update(); } catch (e) { this.error = this.message(e); this.update(); } }
  private message(e: Any): string { return e instanceof Error ? e.message : '요청에 실패했습니다.'; }
  private async createProject(): Promise<void> {
    const value = this.projectSlug.trim(); if (!value) return;
    try { await this.api('/projects', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ slug: value }) }); this.selectedProject = value; await this.refresh(); } catch (e) { this.error = this.message(e); this.update(); }
  }
  private threads(): Any[] {
    const byRoot: Any = {};
    for (const r of this.stateData.runs || []) {
      const root = r.root_id || r.id;
      (byRoot[root] = byRoot[root] || []).push(r);
    }
    return Object.entries(byRoot).map(([root, runs]: Any) => {
      runs.sort((a: Any, b: Any) => (a.created_at || 0) - (b.created_at || 0));
      const latest = runs[runs.length - 1];
      return { root, runs, latest, title: latest.title || latest.instruction?.slice(0, 40) || root };
    }).sort((a: Any, b: Any) => (b.latest.created_at || 0) - (a.latest.created_at || 0));
  }
  private async loadThread(root: string): Promise<void> {
    const thread = this.threads().find((t: Any) => t.root === root);
    if (!thread) return;
    for (const r of thread.runs) {
      if (this.detailPending.get(r.id)?.status === r.status) continue;
      if (this.details[r.id] && this.detailStatus.get(r.id) === r.status && r.status !== 'running') {
        // Polling can have received a fast follow-up result before the POST
        // acknowledgement armed the preview for that exact run.
        this.offerStagedPreview(root, r.id, this.details[r.id]);
        continue;
      }
      const request = { status: r.status };
      this.detailPending.set(r.id, request);
      try {
        const detail = await this.api(`/runs/${encodeURIComponent(r.id)}`);
        if (this.detailPending.get(r.id) === request) {
          this.details[r.id] = detail;
          this.detailStatus.set(r.id, detail.status || request.status);
          this.offerStagedPreview(root, r.id, detail);
        }
      } catch { /* Retain the previous display and allow the next poll to retry. */ }
      finally {
        if (this.detailPending.get(r.id) === request) this.detailPending.delete(r.id);
      }
    }
    this.update();
  }
  private async sendChat(): Promise<void> {
    if (this.chatComposing) return;
    const submitted = this.chatTextarea?.value ?? this.input.chat;
    const text = submitted.trim();
    if (!text || this.sendingChat) return;
    this.sendingChat = true;
    const interaction = this.previewInteraction;
    const originalRoot = this.selectedChat;
    const mode = this.mode;
    this.update();
    try {
      let run: Any;
      if (!originalRoot) {
        run = await this.api('/runs', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ project: this.selectedProject, instruction: text, worker: this.worker, web_test: this.webTest, mode, include_files: this.includeFiles, include_memory: this.includeMemory }) });
        if (this.selectedChat === originalRoot && run?.id) this.selectedChat = run.root_id || run.id;
      } else {
        const thread = this.threads().find((t: Any) => t.root === originalRoot);
        const latest = thread?.latest; if (!latest) return;
        run = await this.api(`/runs/${encodeURIComponent(latest.id)}/followup`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ instruction: text, mode }) });
      }
      const rootId = run?.root_id || run?.id;
      if (mode === 'act' && typeof run?.id === 'string' && typeof rootId === 'string'
          && rootId === this.selectedChat && interaction === this.previewInteraction) {
        this.pendingPreview = { runId: run.id, rootId };
      }
      if (!this.chatComposing && this.input.chat === submitted) this.setChatDraft('');
      await this.refresh();
    } catch (e) { this.error = this.message(e); }
    finally { this.sendingChat = false; this.update(); }
  }
  private quoteChat(title: string, text: string): void {
    this.setChatDraft(`> [${title}] ${text}\n\n` + this.input.chat);
    this.update();
  }
  private async chatAction(runId: string, kind: string): Promise<void> {
    if (this.pendingPreview?.runId === runId) this.cancelAutoPreview();
    try {
      await this.api(`/runs/${encodeURIComponent(runId)}/${kind}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
      delete this.details[runId];
      await this.refresh();
    } catch (e) { this.error = this.message(e); this.update(); }
  }
  private async action(path: string, body?: Any): Promise<void> { try { const r = await this.api(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}) }); if (r?.id && r.id !== this.selectedRun) { this.selectedRun = r.id; this.input.followup = ''; } await this.loadRun(this.selectedRun); await this.refresh(); } catch (e) { this.error = this.message(e); this.update(); } }
  private async saveManual(): Promise<void> {
    this.cancelAutoPreview();
    if (this.input.manualUrl && !/^http:\/\/127\.0\.0\.1:\d+$/.test(this.input.manualUrl)) { this.error = '수동 Host URL은 http://127.0.0.1:포트 형식이어야 합니다.'; this.update(); return; }
    this.manualUrl = this.input.manualUrl.trim(); this.manualToken = this.input.manualToken;
    if (this.manualUrl) { localStorage.setItem('ordia.hostUrl', this.manualUrl); localStorage.setItem('ordia.hostToken', this.manualToken); }
    this.error = ''; await this.refresh();
  }
  private auto(): void { this.cancelAutoPreview(); this.manualUrl = ''; this.manualToken = ''; localStorage.removeItem('ordia.hostUrl'); localStorage.removeItem('ordia.hostToken'); this.input.manualUrl = ''; this.input.manualToken = ''; this.refresh(); }
  private async openInEditor(scope: string, name: string, project = this.selectedProject, lineNo?: number): Promise<void> {
    try {
      const root = this.stateData.root;
      if (!root) throw new Error('호스트가 데이터 루트를 제공하지 않았습니다.');
      if (!this.openerService) throw new Error('에디터 열기 서비스를 사용할 수 없습니다.');
      const path = scope === 'memory'
        ? `${root}/memory/${name}`
        : `${root}/projects/${project}/files/${name}`;
      const uri = URI.fromFilePath(path);
      const opener = await this.openerService.getOpener(uri);
      if (!opener) throw new Error('이 파일을 열 에디터가 없습니다.');
      if (typeof lineNo === 'number' && Number.isInteger(lineNo) && lineNo > 0) {
        const line = lineNo - 1;
        await opener.open(uri, {
          selection: { start: { line, character: 0 }, end: { line, character: 0 } },
          revealOption: 'center'
        });
      } else {
        await opener.open(uri);
      }
      this.fileView = null;
      this.error = '';
    } catch (e) {
      this.error = `에디터 열기 실패: ${this.message(e)}`;
      await this.openFile(scope, name, project);
    }
    this.update();
  }

  private async openFile(scope: string, name: string, project: string): Promise<void> {
    try {
      const query = new URLSearchParams({ scope, project: project || '', name });
      const file = await this.api(`/file?${query}`);
      this.fileView = { ...file, scope, name, project };
    } catch (e) {
      this.fileView = null;
      this.error += ` 미리보기 실패: ${this.message(e)}`;
    }
  }

  private async search(): Promise<void> { try { this.searchResults = await this.api(`/search?q=${encodeURIComponent(this.input.search)}`); this.update(); } catch (e) { this.error = this.message(e); this.update(); } }
  private async loadQuestion(id: string): Promise<void> { try { this.questionDetail = await this.api(`/questions/${encodeURIComponent(id)}`); const msgs = Array.isArray(this.questionDetail.payload) ? this.questionDetail.payload : []; const model = msgs.find((m: Any) => m.updateDataModel)?.updateDataModel?.value || {}; const comps = msgs.find((m: Any) => m.updateComponents)?.updateComponents?.components || []; this.questionAction = comps.find((c: Any) => c.component === 'Button')?.action?.event?.name || 'submit'; this.answer = this.questionDetail.answer || { ...model }; this.update(); } catch (e) { this.error = this.message(e); this.update(); } }
  private skippedFields(fields: { name: string; reason: string }[]): string {
    return fields.map(field => `${field.name}(${field.reason})`).join(', ');
  }

  private async createKataQuestion(): Promise<void> {
    this.kataNotice = '';
    this.error = '';
    try {
      const type = JSON.parse(this.input.kataType);
      const question = await this.api('/questions/from-kata-type', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ type })
      });
      if (question.skipped?.length) {
        this.kataNotice = '제외된 칸: ' + this.skippedFields(question.skipped);
      }
      await this.refresh();
      await this.loadQuestion(question.id);
    } catch (e) {
      this.error = this.message(e);
      this.update();
    }
  }

  private async copyDraft(id: string, text: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement('textarea');
      const focused = document.activeElement;
      try {
        area.value = text;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        if (!document.execCommand('copy')) throw new Error('카타 초안을 복사할 수 없습니다.');
      } catch (e) {
        this.error = this.message(e);
        this.update();
        return;
      } finally {
        area.remove();
        if (focused instanceof HTMLElement) focused.focus();
      }
    }
    if (this.isDisposed) return;
    clearTimeout(this.copyTimer);
    this.copiedQuestionId = id;
    this.update();
    this.copyTimer = setTimeout(() => {
      this.copiedQuestionId = undefined;
      this.update();
    }, 1500);
  }

  private async sampleQuestion(): Promise<void> { try { const q = await this.api('/questions/sample', { method: 'POST' }); await this.refresh(); this.loadQuestion(q.id); } catch (e) { this.error = this.message(e); this.update(); } }
  private async answerQuestion(): Promise<void> { if (!this.questionDetail) return; const id = this.questionDetail.id; try { await this.api(`/questions/${id}/answer`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: this.questionAction, context: { answer: this.answer } }) }); await this.loadQuestion(id); await this.refresh(); } catch (e) { this.error = this.message(e); this.update(); } }
  private setAnswer(key: string, value: Any): void { this.answer = { ...this.answer, [key]: value }; this.update(); }
  private toggle(list: string[], value: string): string[] { return list.includes(value) ? list.filter(item => item !== value) : [...list, value]; }

  protected render(): any {
    const files = this.stateData.project_files?.[this.selectedProject] || [];
    return <div className="ordia-root ordia-conversation">
      {this.error && <div className="ordia-error" role="alert">{this.error}<button onClick={() => { this.error = ''; this.update(); }}>×</button></div>}
      {this.renderAgentWorkspace(files)}
      {this.settingsOpen && this.agentState.active === 'codex' && <aside className="ordia-settings-sheet" aria-label="작업 설정">
        <div className="ordia-settings-head"><strong>작업 설정</strong><button type="button" onClick={() => this.editSettings()}>닫기</button></div>
        <details className="ordia-secondary"><summary>화면 설정</summary>
          <label className="ordia-display-option"><input type="checkbox" checked={this.solidGlass}
            onChange={() => this.toggleGlass()} /> 유리 효과 줄이기</label>
          <p className="ordia-note">상단과 버튼의 반투명 효과를 줄여요. 화면 배치는 바뀌지 않아요.</p>
          <button type="button" onClick={() => this.focusChat()}>채팅 집중 전환</button>
        </details>
        {this.renderRunSettings(files)}
      <details className="ordia-connection"><summary>연결 설정 {this.manualUrl ? '(수동)' : '(자동)'}</summary><label>Host URL<input value={this.input.manualUrl} onChange={e => { this.input.manualUrl = e.currentTarget.value; this.update(); }} placeholder="http://127.0.0.1:포트" /></label><label>토큰<input type="password" value={this.input.manualToken} onChange={e => { this.input.manualToken = e.currentTarget.value; this.update(); }} /></label><button onClick={() => this.saveManual()}>저장</button><button onClick={() => this.auto()}>자동으로 되돌리기</button></details>
      <details className="ordia-secondary"><summary>프로젝트 / 메모리</summary><div className="ordia-columns"><div><strong>프로젝트</strong>{(this.stateData.projects || []).map((p: string) => <div key={p}><button className="ordia-link" onClick={() => { this.selectedProject = p; this.update(); }}>{p}</button>{p === this.selectedProject && <div className="ordia-file-list">{files.map((f: string) => <button className="ordia-link" key={f} onClick={() => this.openInEditor('project', f, p)}>{f}</button>)}</div>}</div>)}</div><div><strong>메모리</strong>{(this.stateData.memory || []).map((m: string) => <div key={m}><button className="ordia-link" onClick={() => this.openInEditor('memory', m, '')}>{m}</button></div>)}</div></div></details>
      <details className="ordia-secondary"><summary>검색 / 파일</summary><div className="ordia-search"><input value={this.input.search} onChange={e => { this.input.search = e.currentTarget.value; this.update(); }} onKeyDown={e => e.key === 'Enter' && this.search()} placeholder="검색어" /><button onClick={() => this.search()}>검색</button></div>{this.searchResults.map((r, i) => <button className="ordia-result" key={i} onClick={() => this.openInEditor(r.scope, r.name, r.project, r.line_no)}>{r.scope}/{r.project ? r.project + '/' : ''}{r.name}:{r.line_no} — {r.line}</button>)}
        {this.fileView && <div className="ordia-file">
          <button onClick={() => this.openInEditor(this.fileView.scope, this.fileView.name, this.fileView.project)}>에디터로 열기</button>
          <button onClick={() => { this.fileView = null; this.update(); }}>닫기</button>
          <strong>{this.fileView.name || this.fileView.path}</strong>
          <pre>{this.fileView.text || this.fileView.content || ''}</pre>
        </div>}
        <p className="ordia-note">에디터에서 저장하면 정본 파일에 바로 반영됩니다(본인 편집). 실행 중 staging diff가 있으면 확정 시 해시 대조로 거부될 수 있습니다.</p>
      </details>
      <details className="ordia-secondary"><summary>터미널 (본인 셸)</summary>
        <p className="ordia-note">Theia 터미널(Terminal 메뉴 → New Terminal)은 본인 계정의 일반 셸입니다. 작업자(Codex)와 달리 오르디아 경계(sandbox·프록시·committer) 밖에서 실행되며, 명령은 staging diff·확정 절차 없이 바로 반영됩니다. 작업자에게 맡길 일은 위 채팅에서 지시하세요.</p>
        <button type="button" onClick={() => void this.runCommand('workbench.action.terminal.toggleTerminal')}>Theia 터미널 열기</button>
      </details>
      <details className="ordia-secondary"><summary>질문 및 응답</summary>{this.renderQuestions()}</details>
      </aside>}
    </div>;
  }

  private renderAgentWorkspace(files: string[]): any {
    const { open, active, layout } = this.agentState;
    const count = layout === 'grid' ? 4 : layout === 'single' ? 1 : 2;
    const shown = open.slice(0, count);
    if (!shown.includes(active)) shown[shown.length - 1] = active;
    return <div className="ordia-agent-workspace">
      <div className="ordia-agentbar" aria-label="에이전트와 화면 배치">
        <div className="ordia-agent-tabstrip" role="tablist" aria-label="에이전트 탭">
          {open.map(id => <div key={id} className="ordia-agent-tab" data-active={active === id}>
            <button type="button" id={`ordia-agent-tab-${id}`} role="tab" aria-selected={active === id}
              aria-controls={shown.includes(id) ? `ordia-agent-pane-${id}` : undefined}
              onClick={() => this.selectAgent(id)}><i className={`ordia-agent-dot ${agents[id].tone}`} aria-hidden="true"/>{agents[id].name}</button>
            {id !== 'codex' && <button type="button" className="ordia-agent-close"
              aria-label={`${agents[id].name} 탭 닫기`} onClick={() => this.closeAgent(id)}>×</button>}
          </div>)}
        </div>
        <details className="ordia-agent-add"><summary aria-label="에이전트 추가" title="에이전트 추가">＋</summary>
          <div className="ordia-agent-options">{agentKeys.filter(id => !open.includes(id)).length
            ? agentKeys.filter(id => !open.includes(id)).map(id => <button key={id} type="button" onClick={e => {
                e.currentTarget.closest('details')?.removeAttribute('open'); this.selectAgent(id);
              }}><i className={`ordia-agent-dot ${agents[id].tone}`} aria-hidden="true"/>{agents[id].name}</button>)
            : <p>모든 탭이 열려 있어요.</p>}</div>
        </details>
        <div className="ordia-agent-layout" role="group" aria-label="채팅 화면 배치">
          {layouts.map(item => <button key={item.id} type="button" aria-label={item.label} title={item.label}
            aria-pressed={layout === item.id} onClick={() => this.setChatLayout(item.id)}><span aria-hidden="true">{item.icon}</span><span className="ordia-layout-label">{item.label}</span></button>)}
        </div>
        <button type="button" className="ordia-chat-fold" aria-controls="ordia-panel" aria-expanded="true"
          aria-label="채팅 창 접기" title="채팅 창 접기" onClick={() => void this.toggleChatPane()}>
          <span className="codicon codicon-chevron-right" aria-hidden="true"/>
        </button>
      </div>
      <div className={`ordia-agent-grid ordia-layout-${layout}`} data-layout={layout}>
        {shown.map(id => <section key={id} className="ordia-agent-pane" data-agent={id} data-active={active === id}
            role="tabpanel" id={`ordia-agent-pane-${id}`} aria-labelledby={`ordia-agent-tab-${id}`}>
          {layout !== 'single' && <header className="ordia-pane-heading"><i className={`ordia-agent-dot ${agents[id].tone}`} aria-hidden="true"/><b>{agents[id].name}</b>
            {id !== 'codex' && <span>미연결</span>}</header>}
          {id === 'codex' ? this.renderChat(files) : <div className="ordia-agent-unavailable">
            <span className={`ordia-agent-dot ${agents[id].tone}`} aria-hidden="true"/>
            <h2>{agents[id].name}</h2>
            <p>아직 연결되지 않았어요.</p>
            <small>이 패널에서 메시지를 보내거나 받을 수 없어요.</small>
          </div>}
        </section>)}
        {Array.from({length: count - shown.length}, (_,i) => <div key={`empty-${i}`} className="ordia-agent-empty">＋ 메뉴에서 에이전트를 추가하세요.</div>)}
      </div>
    </div>;
  }

  private renderChat(files: string[]): any {
    const threads = this.threads();
    const thread = threads.find((t: Any) => t.root === this.selectedChat);
    const latest = thread?.latest;
    const running = latest?.status === 'running';
    const canSend = !this.sendingChat && (!this.selectedChat || ['finished', 'confirmed'].includes(latest?.status));
    return <section className="ordia-chat-screen" aria-label="오르디아 채팅">
      <div className="ordia-thread-bar">
        <details className="ordia-thread-picker"><summary>{thread?.title || '새 대화'} <span aria-hidden="true">⌄</span></summary>
          <div className="ordia-thread-list">{threads.length ? threads.map((t: Any) => <button type="button" key={t.root} aria-current={t.root === this.selectedChat}
            onClick={event => { event.currentTarget.closest('details')?.removeAttribute('open'); this.switchChat(t.root); this.selectedProject = t.latest.project; void this.loadThread(t.root); this.update(); }}>
            {t.title}{t.latest.web_test ? ' · 웹 시험' : ''}
          </button>) : <span>아직 대화 기록이 없어요.</span>}</div>
        </details>
        <button type="button" className="ordia-new-chat" disabled={this.sendingChat} onClick={() => { this.switchChat(''); this.update(); }}>＋ 새 채팅</button>
      </div>
      <div className="ordia-chat-scroller" tabIndex={0} aria-label="대화 내용">
      {thread ? <div className="ordia-chat">
        {thread.runs.map((r: Any) => {
          const d = this.details[r.id];
          return <div key={r.id} className="ordia-turn">
            <div className="ordia-msg ordia-msg-user">{r.mode === 'plan' && <em>[계획] </em>}{r.instruction}</div>
            {d?.events?.filter((e: Any) => e.type === 'agent_message').map((e: Any, i: number) =>
              <div key={i} className="ordia-msg ordia-msg-agent">{e.text}
                <button className="ordia-quote" title="입력창에 인용" onClick={() => this.quoteChat(thread.title, e.text)}>인용</button>
              </div>)}
            {d?.events?.some((e: Any) => e.type !== 'agent_message') &&
              <details className="ordia-events"><summary>과정</summary>
                {d.events.filter((e: Any) => e.type !== 'agent_message').map((e: Any, i: number) =>
                  <div key={i} className="ordia-event"><b>{e.type}</b> {e.command || e.raw || e.output || ''}</div>)}
              </details>}
            {d && <div className="ordia-diff">
              <button type="button" onClick={event => void this.openReview(r.id, r.status, d, event.currentTarget)}>
                {d.diff?.length ? `변경 보기 · ${d.diff.length}개 ↗` : '결과 보기 ↗'}
              </button>
            </div>}
            {d?.error && <div className="ordia-error">{d.error}</div>}
            {d?.applied?.map((a: string) => <div key={a}>적용됨: {a}</div>)}
            <div className="ordia-actions">
              {r.status === 'finished' && <button className="ordia-confirm" onClick={() => this.chatAction(r.id, 'confirm')}>확정</button>}
              {r.status === 'running' && <button className="ordia-stop" onClick={() => this.chatAction(r.id, 'stop')}>중단</button>}
            </div>
          </div>;
        })}
        {running && <div className="ordia-note">작업 중…</div>}
      </div> : <div className="ordia-welcome"><div className="ordia-welcome-kicker">ORDIA WORKSPACE</div>
        <h1>무엇을 함께 할까요?</h1><p>작업을 요청하거나, 먼저 계획을 세울 수 있어요.</p>
      </div>}
      </div>
      <div className="ordia-composer-wrap">
        <div className="ordia-composer-card">
          <div className="ordia-composer-actions">
            <button type="button" className="ordia-composer-add" aria-label="작업 설정" aria-expanded={this.settingsOpen}
              title="작업 설정: 계획 / 실행, 파일, 화면" onClick={() => this.editSettings()}>+</button>
            <textarea aria-label="메시지" ref={this.bindChatTextarea} rows={1}
              onCompositionStart={() => { this.chatComposing = true; this.update(); }}
              onCompositionEnd={e => { this.chatComposing = false; this.updateChatDraft(e.currentTarget); }}
              onInput={e => { if (!this.chatComposing) this.updateChatDraft(e.currentTarget); }}
              onBlur={e => { if (this.chatComposing) { this.chatComposing = false; this.updateChatDraft(e.currentTarget); } }}
              onKeyDown={e => {
                if (this.chatComposing || e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229) {
                  e.stopPropagation();
                  return;
                }
                if (e.key === 'Enter' && !e.shiftKey && canSend && e.currentTarget.value.trim()) {
                  e.preventDefault();
                  void this.sendChat();
                }
              }}
              placeholder={this.mode === 'plan' ? '어떤 계획을 세울까요?' : '메시지를 입력하세요…'} />
            <button type="button" className="ordia-send" aria-label="보내기" disabled={!canSend || this.chatComposing || !this.input.chat.trim()} onClick={() => void this.sendChat()}>↑</button>
          </div>
          {this.mode === 'plan' && <span className="ordia-composer-project ordia-composer-context">계획 모드</span>}
          {!this.selectedChat && this.selectedProject && <span className="ordia-composer-project ordia-composer-context" title={this.selectedProject}>{this.selectedProject}</span>}
          {this.webTest && !this.selectedChat && <span className="ordia-web-note ordia-composer-context">웹 시험 켜짐</span>}
        </div>
        {!canSend && <p className="ordia-composer-note">{this.sendingChat ? '보내는 중…' : '이전 턴이 끝나면 보낼 수 있어요.'}</p>}
        {this.webTest && !this.selectedChat && <p className="ordia-composer-note ordia-web-note">웹 시험은 로그인된 ego lite를 사용하며 일반 네트워크 허용 목록을 적용하지 않아요.</p>}
      </div>
    </section>;
  }

  private renderRunSettings(files: string[]): any {
    return <>
      <div className="ordia-row">
        {!this.selectedChat && <>
          {this.stateData.projects?.length ? <select value={this.selectedProject} onChange={e => { this.selectedProject = e.currentTarget.value; this.includeFiles = []; this.update(); }}>{(this.stateData.projects || []).map((p: string) => <option key={p}>{p}</option>)}</select> : null}
          <input id="ordia-project-slug" ref={this.bindProjectSlug} placeholder="새 프로젝트 slug" value={this.projectSlug} onChange={e => { this.projectSlug = e.currentTarget.value; this.update(); }} />
          <button onClick={() => this.createProject()}>프로젝트 만들기</button>
          <select value={this.worker} onChange={e => { this.worker = e.currentTarget.value; this.update(); }}><option value="codex">codex</option><option value="fake">fake</option></select>
          <label><input type="checkbox" checked={this.webTest} onChange={e => { this.webTest = e.currentTarget.checked; this.update(); }} />웹 시험 (ego lite)</label>
        </>}
        <label><input type="radio" name="ordia-mode" checked={this.mode === 'plan'} onChange={() => { this.mode = 'plan'; this.update(); }} />계획</label>
        <label><input type="radio" name="ordia-mode" checked={this.mode === 'act'} onChange={() => { this.mode = 'act'; this.update(); }} />실행</label>
      </div>
      {this.webTest && !this.selectedChat && <p className="ordia-note">웹 시험 모드: 작업자가 로그인된 ego lite 브라우저를 조작합니다. 네트워크 허용 목록 경계를 우회하므로 웹페이지 시험에만 켜세요.</p>}
      {!this.selectedChat && <div className="ordia-checks">{files.map((f: string) => <label key={f}><input type="checkbox" checked={this.includeFiles.includes(f)} onChange={() => { this.includeFiles = this.toggle(this.includeFiles, f); this.update(); }} />{f}</label>)}{(this.stateData.memory || []).map((m: string) => <label key={m}><input type="checkbox" checked={this.includeMemory.includes(m)} onChange={() => { this.includeMemory = this.toggle(this.includeMemory, m); this.update(); }} />메모리: {m}</label>)}</div>}
    </>;
  }
  private renderQuestions(): any {
    const detail = this.questionDetail;
    const draft = typeof detail?.kata_draft === 'string' ? detail.kata_draft : JSON.stringify(detail?.kata_draft, null, 2);
    const answers = this.stateData.answers || [];
    return <section>
      <h3>질문</h3>
      <button onClick={() => this.sampleQuestion()}>예시 질문 만들기</button>
      <details>
        <summary>카타 타입으로 질문 만들기</summary>
        <textarea value={this.input.kataType}
          placeholder='{"name":"거래처","fields":[{"name":"거래처명","type":"text","required":true}]}'
          onChange={e => { this.input.kataType = e.currentTarget.value; this.kataNotice = ''; this.update(); }} />
        <button onClick={() => this.createKataQuestion()}>질문 만들기</button>
        {this.kataNotice && <div className="ordia-notice" role="status">{this.kataNotice}</div>}
      </details>
      {(this.stateData.questions || []).slice().sort((a: Any, b: Any) =>
        Number(b.status === 'pending') - Number(a.status === 'pending')
      ).map((q: Any) => <button className="ordia-question" key={q.id} onClick={() => this.loadQuestion(q.id)}>
        {q.title} <span>{q.status}</span>
      </button>)}
      {detail && <div className="ordia-question-detail">
        <h4>{detail.title}</h4>
        {!!detail.kata_skipped?.length && <div className="ordia-notice">폼에서 제외된 칸: {this.skippedFields(detail.kata_skipped)}</div>}
        {this.renderA2UI(detail.payload)}
        {detail.status === 'answered' && <>
          <h4>답변</h4>
          <pre>{JSON.stringify(detail.answer, null, 2)}</pre>
          <h4>카타 초안<button className="ordia-copy" disabled={!draft} onClick={() => this.copyDraft(detail.id, draft)}>
            {this.copiedQuestionId === detail.id ? '복사됨' : 'JSON 복사'}
          </button></h4>
          <pre>{draft}</pre>
        </>}
      </div>}
      <h3>답변</h3>
      {answers.length ? answers.map((item: Any) =>
        <button className="ordia-answer" key={item.question_id} onClick={() => this.loadQuestion(item.question_id)}>
          {item.title}
          <small>{new Date(item.answered_at * 1000).toLocaleString()}</small>
        </button>
      ) : <div className="ordia-notice">답변 없음</div>}
    </section>;
  }
  private renderA2UI(payload: Any): any {
    const msgs = Array.isArray(payload) ? payload : []; const components = msgs.find((m: Any) => m.updateComponents)?.updateComponents?.components || [];
    const map: Any = {}; components.forEach((c: Any) => map[c.id] = c);
    const root = map['root'] ? 'root' : components[0]?.id;
    const draw = (id: string): React.ReactNode => { const c: Any = typeof id === 'string' ? map[id] : id; if (!c) return null; const bind = (c.value as Any)?.['@path']; const key = bind ? bind.replace(/^\/answer\//, '') : c.id; const val = this.answer[key] ?? c.value ?? ''; if (c.component === 'Column' || c.component === 'Row') return <div className={'ordia-a2ui ordia-' + c.component.toLowerCase()}>{(c.children || []).map((x: string) => <React.Fragment key={x}>{draw(x)}</React.Fragment>)}</div>; if (c.component === 'Text') return <div>{c.text}</div>; if (c.component === 'Slider') return <label>{c.label}<input type="range" min={c.min} max={c.max} step={c.steps ? (c.max - c.min) / c.steps : 1} value={val} disabled={this.questionDetail.status === 'answered'} onChange={e => this.setAnswer(key, Number(e.currentTarget.value))} /><span>{val}</span></label>; if (c.component === 'ChoicePicker') return <label>{c.label}<select multiple={c.multiple !== false} value={c.multiple === false ? (Array.isArray(val) ? val[0] || '' : val) : (Array.isArray(val) ? val : [val])} disabled={this.questionDetail.status === 'answered'} onChange={e => this.setAnswer(key, c.multiple === false ? [e.currentTarget.value] : (Array.from(e.currentTarget.selectedOptions) as Any[]).map((o: Any) => o.value))}>{(c.options || []).map((o: Any) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></label>; if (c.component === 'TextField') return <label>{c.label}<input placeholder={c.placeholder} value={val} disabled={this.questionDetail.status === 'answered'} onChange={e => this.setAnswer(key, e.currentTarget.value)} /></label>; if (c.component === 'CheckBox') return <label><input type="checkbox" checked={!!val} disabled={this.questionDetail.status === 'answered'} onChange={e => this.setAnswer(key, e.currentTarget.checked)} />{c.label}</label>; if (c.component === 'Button') return <button disabled={this.questionDetail.status === 'answered'} onClick={() => this.answerQuestion()}>{draw(c.child)}</button>; return null; };
    return <>{draw(root)}</>;
  }
}

export function SpectrumMark(): any { return <svg className="ordia-mark" viewBox="0 0 42 42" aria-label="Ordia"><path d="M4 8h34M4 21h34M4 34h34" stroke="#4b0fa8" strokeWidth="2" /><path d="M8 4v34M15 4v34M22 4v34M29 4v34M36 4v34" stroke="#f5c33b" strokeWidth="3" /><path d="M15 4v34" stroke="#f4934d" strokeWidth="3" /><path d="M22 4v34" stroke="#f2635f" strokeWidth="3" /><path d="M29 4v34" stroke="#9e3984" strokeWidth="3" /></svg>; }
