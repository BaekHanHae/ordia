import React from 'react';
import type { StagedDocument } from './ordia-auto-preview.js';
import { ReactWidget } from '@theia/core/lib/browser/widgets/react-widget';
import type { FileDialogService } from '@theia/filesystem/lib/browser/file-dialog/file-dialog-service';
import type { FileService } from '@theia/filesystem/lib/browser/file-service';

type Diff = {
  name: string; kind: string; staging_text?: string; current_text?: string;
  memory_proposal?: boolean;
};
type RunEvent = { type?: string; text?: string; command?: string; raw?: string; output?: string };
type Review = { runId: string; status: string; files: Diff[]; events: RunEvent[]; error?: string; applied: string[] };
type View = 'browser' | 'result' | 'document';
const views: { key: View; label: string }[] = [
  { key: 'browser', label: '브라우저' }, { key: 'result', label: '결과' }, { key: 'document', label: '문서' }
];
const TEXT_LIMIT = 512 * 1024;
const statusNames: Record<string, string> = { running: '실행 중', finished: '실행 완료', confirmed: '확정됨', failed: '실패', stopped: '중단됨' };

export class OrdiaReviewWidget extends ReactWidget {
  static readonly ID = 'ordia-review';
  private review?: Review;
  private view: View = 'browser';
  private selected = '';
  private section: 'preview' | 'log' = 'preview';
  private urlInput = '';
  private pageUrl = '';
  private urlError = '';
  private pageRevision = 0;
  private doc?: StagedDocument & { staged?: true };
  private docError = '';
  private docBusy = false;
  openTerminal?: () => void;
  onViewInteraction?: () => void;
  showResults(): void { this.view = 'result'; this.update(); }

  constructor(private readonly dialog: FileDialogService, private readonly files: FileService) {
    super();
    this.id = OrdiaReviewWidget.ID;
    this.title.label = 'View';
    this.title.caption = 'View 열기 / 접기 · 브라우저, 결과, 문서';
    this.title.iconClass = 'codicon codicon-layout-sidebar-right';
    this.title.closable = false;
    this.node.tabIndex = -1;
    this.addClass('ordia-review-widget');
    this.node.addEventListener('pointerdown', () => this.onViewInteraction?.());
    this.node.addEventListener('keydown', () => this.onViewInteraction?.());
  }
  protected onAfterAttach(msg: Parameters<ReactWidget['onAfterAttach']>[0]): void {
    super.onAfterAttach(msg);
    this.update();
  }
  protected onActivateRequest(msg: Parameters<ReactWidget['onActivateRequest']>[0]): void {
    super.onActivateRequest(msg);
    this.node.focus();
  }
  showStagedDocument(doc: StagedDocument): void {
    this.view = 'document';
    this.doc = { ...doc, staged: true };
    this.docError = '';
    this.update();
  }
  setReview(review: Review): void {
    this.view = 'result';
    this.review = review;
    this.selected = review.files[0]?.name || '';
    this.section = 'preview';
    this.update();
  }
  private snapshot(value: string | undefined): string {
    return value === undefined ? '이 판본이 제공되지 않았어요.' : value || '빈 파일';
  }
  private go(): void {
    try {
      const raw = this.urlInput.trim();
      if (!raw) throw Error();
      const candidate = new URL(raw);
      const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(candidate.hostname);
      if (candidate.username || candidate.password || !(candidate.protocol === 'https:' || (loopback && candidate.protocol === 'http:'))) throw Error();
      if (candidate.origin === location.origin) {
        this.urlError = '현재 오르디아 화면은 뷰 안에 다시 열 수 없어요.';
      } else {
        this.pageUrl = candidate.href;
        this.urlInput = candidate.href;
        this.urlError = '';
        this.pageRevision++;
      }
    } catch {
      this.urlError = 'https:// 주소 또는 이 맥에서 실행 중인 http://localhost 주소를 입력하세요.';
    }
    this.update();
  }
  private async selectDocument(): Promise<void> {
    if (this.docBusy) return;
    this.docBusy = true; this.docError = ''; this.update();
    try {
      const uri = await this.dialog.showOpenDialog({ title: '오른쪽에서 문서 열기', openLabel: '열기', canSelectFiles: true, canSelectFolders: false });
      if (!uri) return;
      if (uri.scheme !== 'file') throw Error('이 기기의 로컬 파일을 선택하세요.');
      const stat = await this.files.resolve(uri, { resolveMetadata: true });
      if (!stat.isFile || stat.size > TEXT_LIMIT) throw Error('512 KiB 이하의 텍스트 문서만 미리 볼 수 있어요.');
      const result = await this.files.read(uri, { acceptTextOnly: true, limits: { size: TEXT_LIMIT } });
      this.doc = { name: uri.path.base, text: result.value };
    } catch (e) {
      this.docError = e instanceof Error ? e.message : '문서를 읽을 수 없어요.';
    } finally {
      this.docBusy = false; this.update();
    }
  }
  private renderResult() {
    const data = this.review;
    if (!data) return <div className="ordia-view-empty"><h3>아직 선택한 결과가 없어요</h3><p>채팅에서 ‘결과 보기’ 또는 ‘변경 보기’를 누르세요.</p></div>;
    const file = data.files.find(f => f.name === this.selected);
    const replies = data.events.filter(e => e.type === 'agent_message' && e.text);
    const logs = data.events.filter(e => e.type !== 'agent_message');
    return <div className="ordia-result-body">
      <p className="ordia-result-status"><b>{statusNames[data.status] || data.status}</b> · 변경 파일 {data.files.length}개</p>
      {data.error && <p role="alert">{data.error}</p>}
      <div className="ordia-review-files" aria-label="변경 파일">
        {data.files.map(f => <button type="button" key={f.name} aria-pressed={f.name === this.selected}
          onClick={() => { this.selected = f.name; this.update(); }}>{f.name}</button>)}
      </div>
      <div className={`ordia-review-split${file ? '' : ' ordia-review-no-files'}`}>
        <section className="ordia-review-source" aria-label="결과와 변경 내용">
          {file ? <><h3>{file.name}</h3><p>{file.kind}{file.memory_proposal && ' · 메모리 초안'}</p>
            {file.kind !== 'added' && <><h4>현재</h4><pre>{this.snapshot(file.current_text)}</pre></>}
            {file.kind !== 'deleted' && <><h4>Staging</h4><pre>{this.snapshot(file.staging_text)}</pre></>}
          </> : replies.length || data.applied.length ? <>
            {replies.map((reply, i) => <pre key={i}>{reply.text}</pre>)}
            {data.applied.map(name => <p key={name}>적용됨: {name}</p>)}
          </> : <p>이 실행에 표시할 메시지나 변경 파일이 없어요.</p>}
        </section>
        <section className="ordia-review-lower" aria-label="요약 및 실행 로그">
          <div className="ordia-review-files">
            <button type="button" aria-pressed={this.section === 'preview'} onClick={() => { this.section = 'preview'; this.update(); }}>요약</button>
            <button type="button" aria-pressed={this.section === 'log'} onClick={() => { this.section = 'log'; this.update(); }}>실행 로그</button>
            <button type="button" onClick={() => this.openTerminal?.()}>터미널 열기</button>
          </div>
          {this.section === 'preview' ? <p>확정과 중단은 원래 채팅에서 할 수 있어요.</p>
            : logs.length ? <pre>{logs.map(e => [e.type, e.command, e.output || e.raw].filter(Boolean).join(' ')).join('\n')}</pre> : <p>기록된 실행 로그가 없어요.</p>}
        </section>
      </div>
    </div>;
  }
  private renderBrowser() {
    return <div className="ordia-browser-view">
      <form className="ordia-browser-form" onSubmit={event => { event.preventDefault(); this.go(); }}>
        <input type="url" aria-label="브라우저 주소" placeholder="https://… 또는 http://localhost:…" value={this.urlInput}
          onChange={event => { this.urlInput = event.currentTarget.value; this.update(); }} />
        <button type="submit">열기</button>
      </form>
      {this.urlError && <p className="ordia-view-alert" role="alert">{this.urlError}</p>}
      <p className="ordia-view-note">내장 보기를 차단하는 사이트는 새 탭에서 여세요.
        {this.pageUrl && <> <a href={this.pageUrl} target="_blank" rel="noopener noreferrer">새 탭에서 열기 ↗</a></>}
      </p>
      {this.pageUrl ? <iframe key={this.pageRevision} className="ordia-browser-frame" title="브라우저 미리보기" referrerPolicy="no-referrer"
        sandbox="allow-scripts" {...{ credentialless: '' }} src={this.pageUrl} />
        : <div className="ordia-view-empty"><h3>브라우저</h3><p>주소를 입력하면 이곳에서 웹페이지를 볼 수 있어요.</p></div>}
    </div>;
  }
  private renderDocument() {
    return <div className="ordia-document-view">
      <div className="ordia-document-actions">
        <button type="button" disabled={this.docBusy} onClick={() => void this.selectDocument()}>문서 열기…</button>
        {this.doc && <button type="button" onClick={() => { this.doc = undefined; this.docError = ''; this.update(); }}>문서 닫기</button>}
      </div>
      <p className="ordia-view-note">{this.doc?.staged
        ? '실행 결과 · 확정 전 작업본 스냅샷 · 읽기 전용'
        : 'TXT, Markdown, 코드 등 텍스트 파일 · 읽기 전용 · 최대 512 KiB'}</p>
      {this.docError && <p className="ordia-view-alert" role="alert">{this.docError}</p>}
      {this.doc ? <div className="ordia-document-content"><h3>{this.doc.name}</h3><pre>{this.snapshot(this.doc.text)}</pre></div>
        : <div className="ordia-view-empty"><h3>문서가 열려 있지 않아요</h3><p>‘문서 열기’를 눌러 파일을 선택하세요.</p></div>}
    </div>;
  }
  protected render() {
    return <div className="ordia-review-content" role="region" aria-label="오른쪽 브라우저, 결과, 문서">
      <div className="ordia-view-body">
        <div className="ordia-view-tabs" role="group" aria-label="오른쪽 뷰 종류">
          {views.map(item => <button type="button" key={item.key} aria-pressed={this.view === item.key}
            onClick={() => { this.view = item.key; this.update(); }}>{item.label}</button>)}
        </div>
        <div className="ordia-view-pane">
          {this.view === 'browser' ? this.renderBrowser() : this.view === 'document' ? this.renderDocument() : this.renderResult()}
        </div>
      </div>
    </div>;
  }
}
