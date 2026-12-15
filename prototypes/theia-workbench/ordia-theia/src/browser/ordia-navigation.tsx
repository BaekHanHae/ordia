import React from 'react';
import { ReactWidget } from '@theia/core/lib/browser/widgets/react-widget';
import { OrdiaWidget, SpectrumMark } from './ordia-widget.js';

export class OrdiaNavigation extends ReactWidget {
  chat?: OrdiaWidget;

  constructor() {
    super();
    this.id = 'ordia-navigation';
  }

  protected render() {
    const chat = this.chat;
    return <div className="ordia-nav-inner" role="toolbar" aria-label="오르디아 상단 메뉴">
      <span className="ordia-nav-brand"><SpectrumMark /><span>ORDIA</span></span>
      <button type="button" className="ordia-nav-search" aria-label="빠른 명령" onClick={() => chat?.commandPalette()}>⌕ <span>빠른 명령</span></button>
      <div className="ordia-nav-tools">
        <button type="button" className="ordia-nav-icon ordia-nav-right" onClick={() => void chat?.toggleRightView()}
          aria-label="View 전환" aria-controls="ordia-review" title="View 열기 / 접기">
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.2">
            <rect x="2" y="3" width="12" height="10" rx="1.5"/><path d="M9.5 3v10"/>
            <path d="M10 4h3v8h-3z" fill="currentColor" opacity=".32" stroke="none"/>
          </svg>
        </button>
        <button type="button" className="ordia-nav-status" data-connected={chat?.connected || false} onClick={() => chat?.refreshConnection()} title="로컬 호스트 연결 새로고침">
          <span aria-hidden="true">●</span> {chat?.connected ? '연결됨' : '연결 안 됨'}
        </button>
      </div>
    </div>;
  }
}
