import type { Theme } from '@theia/core/lib/common/theme';

const ink = '#101624';
const surface = '#182236';
const surface2 = '#263550';
const ivory = '#F1F5FF';
const warpBlue = '#A0D3FF';
const colors = {
  'editor-background': ink,
  'editor-foreground': ivory,
  'sideBar-background': surface,
  'sideBar-foreground': ivory,
  'activityBar-background': ink,
  'activityBar-foreground': ivory,
  'activityBar-inactiveForeground': '#5A6482',
  'statusBar-background': surface,
  'statusBar-foreground': ivory,
  'panel-background': surface,
  'titleBar-activeBackground': ink,
  'titleBar-activeForeground': ivory,
  foreground: ivory,
  descriptionForeground: '#A8B0C4',
  'textLink-foreground': warpBlue,
  focusBorder: warpBlue,
  'input-background': surface2,
  'input-foreground': ivory,
  'input-border': '#343B57',
  'button-background': '#2E3A6E',
  'button-foreground': ivory,
  'button-hoverBackground': '#3A4A8A',
  'badge-background': surface2,
  'badge-foreground': ivory,
  'list-hoverBackground': surface2,
  'list-activeSelectionBackground': '#2E3A6E',
  'list-activeSelectionForeground': ivory,
  'tab-activeBackground': ink,
  'tab-inactiveBackground': surface,
  'editorGroupHeader-tabsBackground': surface,
  'panel-border': '#2A3049',
  'sideBar-border': '#2A3049',
  'activityBar-border': '#2A3049',
  errorForeground: '#E56B6B'
};

export const ordiaInkEditor = {
  name: 'ordia-ink-editor',
  colors: {
    'editor.background': ink,
    'editor.foreground': ivory,
    'editorLineNumber.foreground': '#5A6482',
    'editorLineNumber.activeForeground': '#A8B0C4',
    'editorCursor.foreground': warpBlue,
    'editor.selectionBackground': '#2E3A6E',
    'editor.lineHighlightBackground': surface,
    'editorGutter.background': ink,
    'editorWidget.background': surface,
    'editorWidget.border': '#2A3049',
    'editorIndentGuide.background1': surface2,
    'editorWhitespace.foreground': '#343B57'
  },
  tokenColors: []
};

export const ordiaInk: Theme = {
  id: 'ordia-ink',
  type: 'dark',
  label: 'Ordia Glass',
  editorTheme: 'ordia-ink-editor',
  activate() {
    // Monaco's theme service rewrites --theia-* inline variables on
    // theme change, after activate() runs. The body class carries
    // !important rules in style.css that survive that rewrite.
    document.body.classList.add('ordia-ink-theme');
    const style = document.documentElement.style;
    for (const [key, color] of Object.entries(colors)) {
      style.setProperty(`--theia-${key}`, color);
      style.setProperty(`--vscode-${key}`, color);
    }
  },
  deactivate() {
    document.body.classList.remove('ordia-ink-theme');
    const style = document.documentElement.style;
    for (const key of Object.keys(colors)) {
      style.removeProperty(`--theia-${key}`);
      style.removeProperty(`--vscode-${key}`);
    }
  }
};
