import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';

// Cloudflare Workers environment bindings
export interface Env {
  // D1 database binding (will be added in Phase 2)
  // DB: D1Database;
}

const app = new Hono<{ Bindings: Env }>();

// Middleware
app.use('*', logger());

// CORS middleware for ChatGPT
app.use('/api/*', cors({
  origin: ['https://chatgpt.com', 'https://chat.openai.com'],
  allowMethods: ['GET', 'POST', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
  maxAge: 86400,
}));

// Health check endpoint
app.get('/api/health', (c) => {
  return c.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'chatgpt-portfolio-app',
    version: '1.0.0',
  });
});

// MCP endpoints will be added in Phase 3
// app.post('/api/mcp', mcpHandler);

// 404 handler for API routes
app.notFound((c) => {
  if (c.req.path.startsWith('/api/')) {
    return c.json({ error: 'Not Found' }, 404);
  }
  // For non-API routes, let static assets handle it
  return c.notFound();
});

// Error handler
app.onError((err, c) => {
  console.error('Error:', err);
  return c.json(
    {
      error: 'Internal Server Error',
      message: err.message,
    },
    500
  );
});

export default app;
