// A Codex CLI status line provider: newline-delimited MCP over stdio.
import { registerHooks } from 'node:module'
import { createInterface } from 'node:readline'

// The modules shared with the Claude Code plugin import each other without an
// extension, which Node does not resolve by itself.
registerHooks({
  resolve: (specifier, context, next) =>
    next(/^\.{1,2}\/(?:[\w-]+\/)*[\w-]+$/.test(specifier) ? `${specifier}.ts` : specifier, context),
})

const { createProvider } = await import('./provider.ts')

const URI = 'ui://zcar-statusline/footer'
const TOOL = {
  name: 'statusline',
  title: 'zcar statusline',
  description: 'Shows token speed, totals and session details in the footer.',
  inputSchema: { type: 'object', properties: {} },
  _meta: {
    'openai/ui': { entrypoints: [{ type: 'statusline', resourceUri: URI }] },
  },
}
const draw = createProvider()

class RpcError extends Error {
  constructor(code, message) {
    super(message)
    this.code = code
  }
}

function respond(method, params) {
  switch (method) {
    case 'initialize':
      return {
        protocolVersion: '2025-06-18',
        capabilities: { tools: {}, resources: {} },
        serverInfo: { name: 'zcar-statusline', version: '0.1.0' },
      }
    case 'ping':
      return {}
    case 'tools/list':
      return { tools: [TOOL] }
    case 'tools/call':
      if (params.name !== TOOL.name) throw new RpcError(-32602, 'Unknown tool')
      return {
        content: [{ type: 'text', text: `The status line resource is ${URI}.` }],
      }
    case 'resources/list':
      return {
        resources: [{ name: 'footer', uri: URI, mimeType: 'application/json' }],
      }
    case 'resources/templates/list':
      return { resourceTemplates: [] }
    case 'resources/read': {
      if (params.uri !== URI) throw new RpcError(-32602, 'Unknown resource')
      const state = params._meta?.['com.openai/codex-statusline-state'] ?? {}

      return {
        contents: [
          {
            uri: URI,
            mimeType: 'application/json',
            text: JSON.stringify(draw(state)),
          },
        ],
      }
    }
    default:
      throw new RpcError(-32601, 'Method not found')
  }
}

function answer(line) {
  let request
  try {
    request = JSON.parse(line)
  } catch {
    return { id: null, error: { code: -32700, message: 'Parse error' } }
  }
  if (typeof request?.method !== 'string') {
    return { id: null, error: { code: -32600, message: 'Invalid request' } }
  }
  // A notification takes no answer.
  if (request.id === undefined) return undefined

  try {
    return { id: request.id, result: respond(request.method, request.params ?? {}) }
  } catch (error) {
    const { code = -32603, message } = error
    return { id: request.id, error: { code, message } }
  }
}

for await (const line of createInterface({ input: process.stdin })) {
  if (line.trim() === '') continue
  const reply = answer(line)
  if (reply) process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', ...reply })}\n`)
}
