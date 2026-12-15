import { inject, injectable } from '@theia/core/shared/inversify';
import { BoxPanel, DockLayout, Layout, SplitPanel, Widget } from '@theia/core/shared/@lumino/widgets';
import { CommandService } from '@theia/core/lib/common/command';
import { ApplicationShell } from '@theia/core/lib/browser/shell/application-shell';
import { TheiaSplitPanel } from '@theia/core/lib/browser/shell/theia-split-panel';

@injectable()
export class OrdiaShell extends ApplicationShell {
  @inject(CommandService)
  protected readonly drawerCommands: CommandService;

  override setLayoutData(layoutData: ApplicationShell.LayoutData): Promise<void> {
    const bottom = layoutData.bottomPanel;
    if (!bottom) return super.setLayoutData(layoutData);
    const includesActive = (area: DockLayout.AreaConfig | null | undefined): boolean => {
      if (!area) return false;
      return area.type === 'tab-area'
        ? area.widgets.some(widget => widget.id === layoutData.activeWidgetId)
        : area.children.some(includesActive);
    };
    // Restore the native tabs and their last height, but do not focus a
    // previously active terminal and thereby reopen the drawer at startup.
    return super.setLayoutData({
      ...layoutData,
      bottomPanel: { ...bottom, expanded: false },
      activeWidgetId: includesActive(bottom.config?.main) ? undefined : layoutData.activeWidgetId
    });
  }

  protected override getDefaultBottomPanelSize(): number {
    const viewportHeight = this.bottomPanel.parent?.node.getBoundingClientRect().height || this.node.clientHeight;
    return viewportHeight > 0 ? Math.round(viewportHeight * .4) : super.getDefaultBottomPanelSize();
  }

  protected override createLayout(): Layout {
    const layout = super.createLayout();
    const handler = this.rightPanelHandler;
    const view = handler.dockPanel;
    const content = view.parent;
    if (!(content instanceof BoxPanel)) return layout;

    // Reuse the actual Theia bottom dock, including terminal instances, keybindings,
    // Problems, output, and persisted tabs. Only its layout parent changes.
    const stack = new TheiaSplitPanel({ orientation: 'vertical', spacing: 5 });
    stack.id = 'ordia-view-stack';
    BoxPanel.setStretch(stack, 1);
    content.addWidget(stack);
    SplitPanel.setStretch(view, 1);
    SplitPanel.setStretch(this.bottomPanel, 0);
    stack.addWidget(view);
    stack.addWidget(this.bottomPanel);

    const footer = new Widget();
    footer.id = 'ordia-view-tools-footer';
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.id = 'ordia-view-tools-toggle';
    toggle.setAttribute('aria-controls', this.bottomPanel.id);
    const label = document.createElement('span');
    label.textContent = '터미널 · Problems';
    const icon = document.createElement('span');
    icon.setAttribute('aria-hidden', 'true');
    toggle.append(label, icon);
    footer.node.append(toggle);
    BoxPanel.setStretch(footer, 0);
    content.addWidget(footer);
    const syncToggle = () => {
      const expanded = !this.bottomPanel.isHidden;
      toggle.setAttribute('aria-expanded', String(expanded));
      toggle.title = expanded ? '터미널·Problems 접기' : '터미널·Problems 펼치기';
      icon.className = expanded ? 'codicon codicon-chevron-down' : 'codicon codicon-chevron-up';
    };
    toggle.addEventListener('click', () => {
      if (!this.bottomPanel.isHidden) void this.collapseBottomPanel();
      // Open Problems, not a shell, if no native tool has been opened yet.
      else if (this.bottomPanel.isEmpty) void this.drawerCommands.executeCommand('problemsView:toggle');
      else this.expandBottomPanel();
      syncToggle();
    });
    const watcher = new MutationObserver(syncToggle);
    watcher.observe(this.bottomPanel.node, { attributes: true, attributeFilter: ['class'] });
    footer.disposed.connect(() => watcher.disconnect());
    const sync = () => {
      const closed = !handler.tabBar.currentTitle;
      stack.setHidden(closed);
      footer.setHidden(closed);
      syncToggle();
    };
    handler.tabBar.currentChanged.connect(sync);
    sync();
    return layout;
  }

  protected override expandBottomPanel(): void {
    const right = this.rightPanelHandler;
    if (!right.tabBar.currentTitle && right.tabBar.titles.length) this.expandPanel('right');
    super.expandBottomPanel();
  }
}
