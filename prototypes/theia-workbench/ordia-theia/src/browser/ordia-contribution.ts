import { inject, injectable } from '@theia/core/shared/inversify';
import { FrontendApplication, FrontendApplicationContribution, ViewContainer } from '@theia/core/lib/browser';
import { AbstractViewContribution } from '@theia/core/lib/browser/shell/view-contribution';
import { ThemeService } from '@theia/core/lib/browser/theming';
import { PreferenceService } from '@theia/core/lib/common/preferences/preference-service';
import { MonacoThemeRegistry } from '@theia/monaco/lib/browser/textmate/monaco-theme-registry';
import { ordiaInk, ordiaInkEditor } from './ordia-theme.js';
import { OrdiaReviewWidget } from './ordia-review.js';
import { OrdiaNavigation } from './ordia-navigation.js';
import { OrdiaWidget } from './ordia-widget.js';

@injectable()
export class OrdiaContribution extends AbstractViewContribution<OrdiaWidget> implements FrontendApplicationContribution {
  static readonly TOGGLE_COMMAND = 'ordia.togglePanel';
  @inject(MonacoThemeRegistry)
  protected readonly monacoThemes: MonacoThemeRegistry;
  @inject(ThemeService)
  protected readonly themeService: ThemeService;
  @inject(PreferenceService)
  protected readonly preferences: PreferenceService;

  constructor() {
    super({
      widgetId: OrdiaWidget.ID,
      widgetName: OrdiaWidget.LABEL,
      defaultWidgetOptions: { area: 'main' },
      toggleCommandId: OrdiaContribution.TOGGLE_COMMAND
    });
  }
  initialize(): void {
    try {
      this.monacoThemes.register(ordiaInkEditor, {}, 'ordia-ink-editor', 'vs-dark');
    } catch (error) {
      console.error('Ordia Ink editor theme registration failed', error);
    }
    this.themeService.register(ordiaInk);
    if (!localStorage.getItem('theme')) {
      this.themeService.setCurrentTheme('ordia-ink', false);
    }
    // workbench.colorTheme defaults to 'light' in Theia core, and
    // ThemeService re-validates against it once preferences are ready,
    // which would override the line above. Re-apply Ordia Ink after
    // that, but only when the user never chose a theme themselves.
    void this.preferences.ready.then(() => {
      const chosen = this.preferences.inspect('workbench.colorTheme');
      if (!chosen?.globalValue && !chosen?.workspaceValue
          && !localStorage.getItem('theme')) {
        this.themeService.setCurrentTheme('ordia-ink', false);
      }
    });
  }

  async onDidInitializeLayout(_app: FrontendApplication): Promise<void> {
    try { await this.openLayout(); }
    catch (error) { console.error('Ordia layout failed', error); }
  }

  private nav?: OrdiaNavigation;
  private installedDockLayout = false;

  private installExplorerToggle(chat: OrdiaWidget): void {
    const rail = this.shell.leftPanelHandler.tabBar.node;
    if (rail.querySelector('#ordia-explorer-rail-toggle')) return;
    const toggle = document.createElement('button');
    toggle.id = 'ordia-explorer-rail-toggle';
    toggle.type = 'button';
    toggle.className = 'ordia-explorer-rail-toggle codicon codicon-layout-sidebar-left';
    toggle.setAttribute('aria-label', '탐색기 전환');
    toggle.title = '탐색기 열기 / 접기';
    toggle.addEventListener('click', event => { event.stopPropagation(); chat.toggleExplorer(); });
    rail.prepend(toggle);
  }

  private installWorkspaceControls(chat: OrdiaWidget): () => void {
    const shell = this.shell;
    const rail = shell.leftPanelHandler.tabBar.node;
    const chatButton = document.createElement('button');
    chatButton.type = 'button';
    chatButton.id = 'ordia-chat-rail';
    chatButton.className = 'ordia-explorer-rail-toggle codicon codicon-comment-discussion';
    chatButton.setAttribute('aria-controls', chat.id);
    chatButton.addEventListener('click', () => void chat.toggleChatPane());
    rail.prepend(chatButton);

    const guide = document.createElement('section');
    guide.id = 'ordia-workspace-start';
    guide.setAttribute('aria-label', '작업 시작');
    const heading = document.createElement('h1');
    heading.textContent = '새 작업을 시작하세요';
    const note = document.createElement('p');
    note.textContent = '채팅을 열거나 실행 결과를 확인하세요. 왼쪽 탐색기에서 파일을 열 수도 있어요.';
    const actions = document.createElement('div');
    const addAction = (label: string, run: () => void) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.addEventListener('click', run);
      actions.append(button);
    };
    addAction('채팅 열기', () => void chat.revealChatPane());
    addAction('실행 결과 보기', () => void chat.openRunView());
    addAction('새 프로젝트 시작', () => void chat.startProject());
    guide.append(heading, note, actions);
    shell.mainPanel.node.append(guide);

    const toolbar = shell.rightPanelHandler.toolBar.node;
    const full = document.createElement('button');
    full.type = 'button';
    full.id = 'ordia-view-full';
    full.addEventListener('click', () => void chat.toggleViewFull());
    toolbar.append(full);

    const placeChat = () => {
      const search = rail.querySelector('#shell-tab-search-view-container');
      const bounds = search?.getBoundingClientRect();
      const row = rail.getBoundingClientRect();
      chatButton.hidden = !bounds?.height || !row.height || bounds.bottom < row.top || bounds.bottom + 48 > row.bottom;
      if (bounds?.height) chatButton.style.top = (bounds.bottom - row.top) + 'px';
    };
    new ResizeObserver(placeChat).observe(rail);
    new MutationObserver(placeChat).observe(rail, { childList: true, subtree: true });
    rail.addEventListener('scroll', placeChat, true);

    const sync = () => {
      const occupied = shell.getWidgets('main').some(widget => widget !== chat && widget.isVisible);
      guide.hidden = chat.chatPaneVisible || occupied || chat.viewFull;
      const chatLabel = chat.chatPaneVisible ? '채팅 접기' : '채팅 열기';
      chatButton.title = chatLabel;
      chatButton.setAttribute('aria-label', chatLabel);
      chatButton.setAttribute('aria-expanded', String(chat.chatPaneVisible));
      const fullLabel = chat.viewFull ? 'View 크기 복원' : 'View 전체 채우기';
      full.title = fullLabel;
      full.className = 'codicon ' + (chat.viewFull ? 'codicon-screen-normal' : 'codicon-screen-full');
      full.setAttribute('aria-label', fullLabel);
      full.setAttribute('aria-pressed', String(chat.viewFull));
      placeChat();
    };
    shell.mainPanel.layoutModified.connect(sync);
    shell.rightPanelHandler.tabBar.currentChanged.connect(() => {
      if (!shell.rightPanelHandler.tabBar.currentTitle) chat.restoreViewLayout();
      sync();
    });
    return sync;
  }

  private installChatDockLayout(chat: OrdiaWidget): void {
    if (this.installedDockLayout) return;
    this.installedDockLayout = true;
    const dock = this.shell.mainPanel;
    const wiredBars = new WeakSet<object>();
    const sync = (): void => {
      let changed = false;
      for (const bar of dock.tabBars()) {
        if (!wiredBars.has(bar)) {
          wiredBars.add(bar);
          bar.tabActivateRequested.connect((_sender, { title }) => {
            if (title.owner === chat) void chat.revealChatPane();
          });
        }
        const onlyOrdia = bar.titles.length === 1 && bar.titles[0].owner.id === OrdiaWidget.ID;
        if (onlyOrdia && !bar.node.hasAttribute('data-ordia-layout-hidden')) {
          bar.node.setAttribute('data-ordia-layout-hidden', '');
          changed = true;
          bar.hide(); // Lumino refits the dock instead of keeping an invisible tab-height slot.
        } else if (!onlyOrdia && bar.node.hasAttribute('data-ordia-layout-hidden')) {
          bar.node.removeAttribute('data-ordia-layout-hidden');
          changed = true;
          bar.show(); // Explorer-opened editors keep their native tabs.
        }
      }
      if (changed) { dock.fit(); dock.update(); }
    };
    dock.layoutModified.connect(sync);
    this.shell.onDidAddWidget(sync);
    this.shell.onDidRemoveWidget(sync);
    sync();
  }

  private installPaneDividers(): void {
    for (const side of ['left', 'right'] as const) {
      const panel = this.shell.node.querySelector<HTMLElement>('#theia-' + side + '-content-panel');
      const handle = (side === 'left' ? panel?.nextElementSibling : panel?.previousElementSibling) as HTMLElement | null;
      if (!panel || !handle?.classList.contains('lm-SplitPanel-handle')) continue;
      handle.setAttribute('role', 'separator');
      handle.setAttribute('aria-orientation', 'vertical');
      handle.setAttribute('aria-label', side === 'left' ? '탐색기 너비' : '오른쪽 뷰 너비');
      handle.setAttribute('aria-controls', panel.id);
      const update = () => {
        handle.tabIndex = handle.classList.contains('sash-hidden') || handle.classList.contains('lm-mod-hidden') ? -1 : 0;
        handle.setAttribute('aria-valuenow', String(Math.round(panel.getBoundingClientRect().width)));
        handle.setAttribute('aria-valuemin', '0');
        handle.setAttribute('aria-valuemax', String(this.shell.node.clientWidth));
      };
      new ResizeObserver(update).observe(panel);
      new MutationObserver(update).observe(handle, { attributes: true, attributeFilter: ['class'] });
      handle.addEventListener('keydown', event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        event.stopPropagation();
        const direction = (event.key === 'ArrowRight' ? 1 : -1) * (side === 'left' ? 1 : -1);
        this.shell.resize(Math.max(0, panel.getBoundingClientRect().width + direction * (event.shiftKey ? 64 : 24)), side);
      });
      update();
    }
  }

  private async openLayout(): Promise<void> {
    const chat = await this.widget;
    const previous = this.shell.getAreaFor(chat);
    if (previous && previous !== 'main') {
      await this.shell.addWidget(chat, { area: 'main' });
    }
    await this.openView({ activate: false });
    if (!this.nav) this.nav = new OrdiaNavigation();
    if (!this.nav.isAttached) await this.shell.addWidget(this.nav, { area: 'top' });
    chat.wireNavigation(this.nav);
    this.installExplorerToggle(chat);
    this.installChatDockLayout(chat);
    const review = await this.widgetManager.getOrCreateWidget<OrdiaReviewWidget>(OrdiaReviewWidget.ID);
    if (!review.isAttached) {
      const toolsWereOpen = !this.shell.bottomPanel.isHidden;
      await this.shell.addWidget(review, { area: 'right', rank: 10 });
      this.shell.expandPanel('left');
      this.shell.resize(225, 'left');
      this.shell.resize(Math.max(310, Math.min(540, Math.floor(window.innerWidth * .36))), 'right');
      if (toolsWereOpen) this.shell.expandPanel('right');
      else await this.shell.collapsePanel('right');
    }
    chat.wireReview(review);
    chat.wirePaneLayout(this.installWorkspaceControls(chat));
    this.installPaneDividers();
    const explorer = await this.widgetManager.getOrCreateWidget<ViewContainer>('explorer-view-container');
    const outline = await this.widgetManager.getOrCreateWidget('outline-view');
    if (!explorer.getPartFor(outline)) {
      explorer.addWidget(outline, { order: 2, weight: 25, initiallyCollapsed: true, canHide: true, disableDraggingToOtherContainers: true });
    }
  }
}
