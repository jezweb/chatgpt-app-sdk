/**
 * MCP API Route Handler
 * POST /api/mcp - Model Context Protocol JSON-RPC endpoint
 */

import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { handleMcpRequest } from '@/lib/mcp/server';
import type { Env } from '@/server/index';

const mcpRouter = new Hono<{ Bindings: Env }>();

// CORS middleware for ChatGPT
mcpRouter.use(
  '*',
  cors({
    origin: ['https://chatgpt.com', 'https://chat.openai.com'],
    allowMethods: ['GET', 'POST', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
    maxAge: 86400,
  })
);

// MCP endpoint - JSON-RPC 2.0 over HTTP POST
mcpRouter.post('/', async (c) => {
  try {
    // Parse JSON-RPC request
    const request = await c.req.json();

    // Handle MCP request
    const response = await handleMcpRequest(request, {
      db: c.env.DB,
      env: {
        WORKER_DOMAIN_BASE: c.env.WORKER_DOMAIN_BASE || c.req.url.split('/api')[0], // From env or extract base URL
      },
    });

    // Return JSON-RPC response
    return c.json(response);
  } catch (error) {
    // Parse error (invalid JSON)
    return c.json(
      {
        jsonrpc: '2.0',
        id: null,
        error: {
          code: -32700,
          message: 'Parse error',
          data: {
            message: error instanceof Error ? error.message : 'Invalid JSON',
          },
        },
      },
      400
    );
  }
});

// OPTIONS preflight (for CORS)
mcpRouter.options('/', (c) => {
  return c.body(null, 204);
});

export default mcpRouter;
