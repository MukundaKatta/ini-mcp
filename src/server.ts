#!/usr/bin/env node
/**
 * ini MCP server. Two tools: `to_json`, `to_ini`.
 *
 * Convert between INI files and JSON. Section headers map to nested
 * objects; bare keys go on the top-level. Backed by the `ini` package
 * (Node tooling standard).
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import ini from 'ini';

const VERSION = '0.1.0';

export function iniToJson(text: string): Record<string, unknown> {
  // ini.parse returns null-prototype objects, which trip strict equality
  // checks on the caller side. JSON round-trip yields plain objects.
  return JSON.parse(JSON.stringify(ini.parse(text))) as Record<string, unknown>;
}

export function jsonToIni(value: Record<string, unknown>): string {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error('INI top-level must be an object');
  }
  return ini.stringify(value);
}

const server = new Server({ name: 'ini', version: VERSION }, { capabilities: { tools: {} } });

const TOOLS = [
  {
    name: 'to_json',
    description: 'Parse INI text into a JSON object. Sections become nested objects.',
    inputSchema: {
      type: 'object',
      properties: { text: { type: 'string' } },
      required: ['text'],
    },
  },
  {
    name: 'to_ini',
    description: 'Serialize a JSON object back to INI. Top-level must be an object.',
    inputSchema: {
      type: 'object',
      properties: { value: { type: 'object' } },
      required: ['value'],
    },
  },
] as const;

server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: TOOLS }));

server.setRequestHandler(CallToolRequestSchema, async (req) => {
  const { name, arguments: args } = req.params;
  try {
    if (name === 'to_json') {
      const a = args as unknown as { text: string };
      return jsonResult({ value: iniToJson(a.text) });
    }
    if (name === 'to_ini') {
      const a = args as unknown as { value: Record<string, unknown> };
      return textResult(jsonToIni(a.value));
    }
    return errorResult('unknown tool: ' + name);
  } catch (err) {
    return errorResult('ini failed: ' + (err as Error).message);
  }
});

function jsonResult(value: unknown) {
  return { content: [{ type: 'text', text: JSON.stringify(value, null, 2) }] };
}
function textResult(text: string) {
  return { content: [{ type: 'text', text }] };
}
function errorResult(message: string) {
  return { isError: true, content: [{ type: 'text', text: message }] };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  process.stderr.write(`ini MCP server v${VERSION} ready on stdio\n`);
}
