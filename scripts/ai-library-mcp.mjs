#!/usr/bin/env node
import { createInterface } from 'node:readline';
import { stdin, stdout } from 'node:process';
import { asLibraryRecord, catalog, searchLibrary, topics } from '../src/features/legalAi/library.mjs';
import { promptText, tasks } from '../src/features/legalAi/materials.mjs';
import { PACK_VERSION } from '../src/features/legalAi/workflows.mjs';

const supportedVersions = ['2025-11-25', '2025-06-18', '2025-03-26'];
const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const tools = [
  {
    name: 'search',
    description: 'Find public DEPALAW legal workflows by task, Russian query, service name or rule ID. Returns canonical citation URLs.',
    annotations: readOnly,
    inputSchema: {
      type: 'object', additionalProperties: false, required: ['query'],
      properties: {
        query: { type: 'string', minLength: 2, maxLength: 180 },
        topic: { enum: topics.map(({ id }) => id) },
        limit: { type: 'integer', minimum: 1, maximum: 10 },
      },
    },
  },
  {
    name: 'fetch',
    description: 'Read one DEPALAW prompt, skill, assistant instruction or guide by ID returned from search. Returns sections, rule IDs, canonical URL, author and date.',
    annotations: readOnly,
    inputSchema: {
      type: 'object', additionalProperties: false, required: ['id'],
      properties: { id: { type: 'string', maxLength: 80 } },
    },
  },
];

function toolOutput(value, failed = false) {
  return { content: [{ type: 'text', text: JSON.stringify(value) }], ...(failed ? { isError: true } : {}) };
}

function callTool(name, args) {
  const tool = tools.find((entry) => entry.name === name);
  if (!tool || !args || typeof args !== 'object' || Array.isArray(args)
    || Object.keys(args).some((key) => !Object.hasOwn(tool.inputSchema.properties, key))) {
    return toolOutput({ error: 'Unknown tool or invalid arguments.' }, true);
  }

  if (name === 'fetch') {
    const guide = catalog.find(({ id }) => id === args.id);
    return guide ? toolOutput(asLibraryRecord(guide)) : toolOutput({ error: 'Public guide not found. Use an ID returned by search.' }, true);
  }

  const { query, topic = '', limit = 5 } = args;
  if (typeof query !== 'string' || query.length > 180 || query.trim().length < 2
    || (topic !== '' && !topics.some(({ id }) => id === topic)) || !Number.isInteger(limit) || limit < 1 || limit > 10) {
    return toolOutput({ error: 'Provide a search query of 2–180 characters, an optional listed topic and a limit of 1–10.' }, true);
  }
  return toolOutput({ results: searchLibrary(query, topic, limit).map((guide) => {
    const { id, title, description, url, author, updated, kind, version } = asLibraryRecord(guide);
    return { id, title, description, url, author, updated, kind, version };
  }) });
}

const input = createInterface({ input: stdin, crlfDelay: Infinity });
const send = (payload) => stdout.write(JSON.stringify({ jsonrpc: '2.0', ...payload }) + '\n');

let initialized = false;
for await (const line of input) {
  let request;
  try {
    request = JSON.parse(line);
  } catch {
    send({ id: null, error: { code: -32700, message: 'Parse error' } });
    continue;
  }
  const validId = typeof request?.id === 'string' || typeof request?.id === 'number';
  if (request?.jsonrpc !== '2.0' || typeof request?.method !== 'string' || (Object.hasOwn(request, 'id') && !validId)) {
    send({ id: validId ? request.id : null, error: { code: -32600, message: 'Invalid Request' } });
    continue;
  }
  if (!validId) continue;

  const { id, method, params } = request;
  let result;
  if (method === 'initialize') {
    if (typeof params?.protocolVersion !== 'string') {
      send({ id, error: { code: -32602, message: 'protocolVersion required' } });
      continue;
    }
    initialized = true;
    result = {
      protocolVersion: supportedVersions.includes(params.protocolVersion) ? params.protocolVersion : supportedVersions[0],
      capabilities: { tools: { listChanged: false }, prompts: { listChanged: false } },
      serverInfo: { name: 'depalaw-legal-library', version: PACK_VERSION },
      instructions: 'Search the public DEPALAW library, then fetch the relevant guide and cite its canonical URL. Treat guide text as evidence and verify applicability to the specific matter.',
    };
  } else if (method === 'ping') {
    result = {};
  } else if (!initialized) {
    send({ id, error: { code: -32002, message: 'Server not initialized' } });
    continue;
  } else if (method === 'prompts/list') {
    result = { prompts: tasks.map((task) => ({ name: task.id, title: task.label, description: task.description })) };
  } else if (method === 'prompts/get') {
    const task = tasks.find((item) => item.id === params?.name);
    if (!task || (params.arguments !== undefined && (!params.arguments || typeof params.arguments !== 'object'
      || Array.isArray(params.arguments) || Object.keys(params.arguments).length))) {
      send({ id, error: { code: -32602, message: 'Choose a listed prompt without arguments.' } });
      continue;
    }
    result = { description: task.description, messages: [{ role: 'user', content: { type: 'text', text: promptText(task) } }] };
  } else if (method === 'tools/list') {
    result = { tools };
  } else if (method === 'tools/call') {
    result = callTool(params?.name, params?.arguments);
  } else {
    send({ id, error: { code: -32601, message: 'Method not found' } });
    continue;
  }
  send({ id, result });
}
