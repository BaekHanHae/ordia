import { injectable } from '@theia/core/shared/inversify';
import { BackendApplicationContribution } from '@theia/core/lib/node/backend-application';
import type { Request, Response } from 'express';
import { promises as fs } from 'fs';
import os from 'os';
import path from 'path';

type Endpoint = { url: string; token: string };

@injectable()
export class OrdiaProxy implements BackendApplicationContribution {
  configure(app: any): void {
    app.use('/ordia-api', async (req: Request, res: Response) => {
      const origin = req.headers.origin;
      if (origin && !/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(origin)) {
        res.status(403).json({ error: 'origin not allowed' });
        return;
      }
      try {
        const endpoint = await this.endpoint();
        if (req.path === '/health' && req.method === 'GET') {
          const state = await this.fetchHost(endpoint, '/api/state', req.method);
          if (state.status !== 200) throw new Error('host error ' + state.status);
          const json = JSON.parse(state.body);
          res.json({ ok: true, projects: (json.projects || []).length, runs: (json.runs || []).length, questions: (json.questions || []).length });
          return;
        }
        const rest = req.path === '/' ? '' : req.path;
        const body = req.method === 'GET' || req.method === 'HEAD' ? undefined : await this.rawBody(req);
        const result = await this.fetchHost(endpoint, `/api${rest}${req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : ''}`, req.method, body, req.headers['content-type']);
        res.status(result.status);
        if (result.contentType) res.setHeader('content-type', result.contentType);
        res.send(result.body);
      } catch (error) {
        const message = error instanceof Error ? error.message : 'host unavailable';
        const status = message === 'invalid endpoint' ? 503 : 502;
        if (req.path === '/health') res.status(503).json({ ok: false, error: 'host unavailable', hint: 'ordia.sh로 호스트를 먼저 켜세요' });
        else res.status(status).json({ error: 'host unavailable' });
      }
    });
  }

  private async endpoint(): Promise<Endpoint> {
    const file = process.env.ORDIA_ENDPOINT_FILE || path.join(os.homedir(), '.ordia', 'host-endpoint.json');
    const value = JSON.parse(await fs.readFile(file, 'utf8'));
    if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(value.url) || typeof value.token !== 'string') throw new Error('invalid endpoint');
    return { url: value.url, token: value.token };
  }

  private async fetchHost(endpoint: Endpoint, suffix: string, method: string, body?: Buffer, contentType?: string): Promise<{ status: number; body: string; contentType?: string }> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(`${endpoint.url}${suffix}`, { method, body: body as any, signal: controller.signal, headers: { ...(contentType ? { 'content-type': contentType } : {}), authorization: `Bearer ${endpoint.token}` } });
      return { status: response.status, body: await response.text(), contentType: response.headers.get('content-type') || undefined };
    } finally { clearTimeout(timer); }
  }

  private rawBody(req: Request): Promise<Buffer> {
    // Theia's express stack parses JSON bodies before contributions
    // run, so the stream may already be consumed (measured: POST
    // hung waiting for 'end'). Re-serialize the parsed body then.
    const parsed = (req as any).body;
    if (parsed !== undefined && parsed !== null &&
        (typeof parsed !== 'object' || Object.keys(parsed).length > 0 ||
         (req.headers['content-type'] || '').includes('application/json'))) {
      return Promise.resolve(Buffer.from(
        typeof parsed === 'string' ? parsed : JSON.stringify(parsed)));
    }
    if ((req as any).readableEnded) return Promise.resolve(Buffer.alloc(0));
    return new Promise((resolve, reject) => {
      const chunks: Buffer[] = [];
      req.on('data', chunk => chunks.push(Buffer.from(chunk)));
      req.on('end', () => resolve(Buffer.concat(chunks)));
      req.on('error', reject);
    });
  }
}
