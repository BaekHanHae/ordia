import { createInterface } from 'node:readline';

const lines = createInterface({ input: process.stdin });
for await (const line of lines) {
  const { id, method, params } = JSON.parse(line);
  if (id === undefined) continue;
  const reply = { jsonrpc: '2.0', id };
  switch (method) {
    case 'initialize':
      reply.result = { protocolVersion: params.protocolVersion, capabilities: { tools: {} },
        serverInfo: { name: 'gate0_probe', version: '1.0.0' } };
      break;
    case 'tools/list':
      reply.result = { tools: [{ name: 'ping', description: 'Return the synthetic sentinel.',
        inputSchema: { type: 'object', properties: {}, additionalProperties: false } }] };
      break;
    case 'tools/call':
      reply.result = params.name === 'ping' ? { content: [{ type: 'text', text: 'gate0-ok' }] }
        : { content: [{ type: 'text', text: 'Unknown tool' }], isError: true };
      break;
    case 'ping':
      reply.result = {};
      break;
    default:
      reply.error = { code: -32601, message: 'Method not found' };
  }
  process.stdout.write(JSON.stringify(reply) + '\n');
}
