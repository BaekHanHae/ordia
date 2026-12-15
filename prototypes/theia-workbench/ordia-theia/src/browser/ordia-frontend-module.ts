import './style.css';
import { ContainerModule } from '@theia/core/shared/inversify';
import { FrontendApplicationContribution, WidgetFactory, bindViewContribution } from '@theia/core/lib/browser';
import { WindowTitleContribution } from '@theia/core/lib/browser/window/window-title-service';
import { OpenerService } from '@theia/core/lib/browser/opener-service';
import { OrdiaContribution } from './ordia-contribution.js';
import { ApplicationShell } from '@theia/core/lib/browser/shell/application-shell';
import { WidgetManager } from '@theia/core/lib/browser/widget-manager';
import { CommandService } from '@theia/core/lib/common/command';
import { FileDialogService } from '@theia/filesystem/lib/browser/file-dialog/file-dialog-service';
import { FileService } from '@theia/filesystem/lib/browser/file-service';
import { OrdiaReviewWidget } from './ordia-review.js';
import { OrdiaShell } from './ordia-shell.js';
import { OrdiaWidget } from './ordia-widget.js';

export default new ContainerModule((bind, _unbind, _isBound, rebind) => {
  rebind(ApplicationShell).to(OrdiaShell).inSingletonScope();
  bind<WindowTitleContribution>(WindowTitleContribution).toConstantValue({
    enhanceTitle(_title: string, parts: Map<string, string | undefined>): string {
      const editor = parts.get('activeEditorShort');
      return editor ? `${editor} — Ordia` : 'Ordia';
    }
  });
  bindViewContribution(bind, OrdiaContribution);
  bind(FrontendApplicationContribution).toService(OrdiaContribution);
  bind(WidgetFactory).toDynamicValue(ctx => ({
    id: OrdiaWidget.ID,
    createWidget: () => {
      const widget = ctx.container.get(OrdiaWidget);
      if (ctx.container.isBound(OpenerService)) {
        widget.openerService = ctx.container.get(OpenerService);
      }
      widget.shell = ctx.container.get(ApplicationShell);
      widget.widgetManager = ctx.container.get(WidgetManager);
      widget.commands = ctx.container.get(CommandService);
      return widget;
    }
  })).inSingletonScope();
  bind(WidgetFactory).toDynamicValue(ctx => ({
    id: OrdiaReviewWidget.ID,
    createWidget: () => new OrdiaReviewWidget(ctx.container.get(FileDialogService), ctx.container.get(FileService))
  })).inSingletonScope();
  bind(OrdiaWidget).toSelf();
});
