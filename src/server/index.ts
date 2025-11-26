import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { drizzle } from 'drizzle-orm/d1';
import { projectsTable } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import mcpRouter from './routes/mcp';

// Cloudflare Workers environment bindings
export interface Env {
  // D1 database binding
  DB: D1Database;
  // Worker domain base URL (for widget URLs in MCP responses)
  WORKER_DOMAIN_BASE?: string;
  // Static assets binding (for serving widgets with CORS)
  ASSETS: Fetcher;
}

const app = new Hono<{ Bindings: Env }>();

// Middleware
app.use('*', logger());

// CORS middleware for ChatGPT (MCP endpoint)
app.use('/mcp', cors({
  origin: ['https://chatgpt.com', 'https://chat.openai.com'],
  allowMethods: ['GET', 'POST', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
  maxAge: 86400,
}));

// CORS middleware for widgets (allow ChatGPT sandboxes to load widget assets)
app.use('/widgets/*', cors({
  origin: '*', // Widget assets can be loaded from any origin
  allowMethods: ['GET', 'OPTIONS'],
  allowHeaders: ['Content-Type'],
  maxAge: 86400,
}));

// CORS middleware for API routes (widget sandbox uses various origins)
app.use('/api/*', cors({
  origin: '*', // Widget sandbox can have null/blob origins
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

// Contact form endpoint (direct API bypass for widget)
app.post('/api/contact', async (c) => {
  try {
    const body = await c.req.json();

    // Import contact tool logic
    const { contactFormSchema } = await import('@/lib/db/schema');
    const validated = contactFormSchema.parse(body);

    // Generate lead ID
    const leadId = `lead-${crypto.randomUUID()}`;
    const createdAt = Date.now();

    // Prepare lead data
    const leadData = {
      id: leadId,
      project_id: validated.project_id || null,
      name: validated.name,
      email: validated.email,
      phone: validated.phone || null,
      organisation: validated.organisation || null,
      comment: validated.comment || null,
      projects_viewed: JSON.stringify(validated.projects_viewed),
      created_at: new Date(createdAt),
    };

    // Insert to database
    const db = drizzle(c.env.DB);
    const { leadsTable } = await import('@/lib/db/schema');
    await db.insert(leadsTable).values(leadData);

    // Log email notification (placeholder)
    console.log('📧 Contact form submission:', {
      name: validated.name,
      email: validated.email,
      project_id: validated.project_id,
    });

    return c.json({
      success: true,
      lead_id: leadId,
      message: `Thanks ${validated.name}! I'll get back to you at ${validated.email} within 24 hours.`,
    });
  } catch (error) {
    console.error('Contact form error:', error);

    if (error instanceof Error && error.name === 'ZodError') {
      return c.json({ success: false, error: 'Validation failed', details: (error as any).errors }, 400);
    }

    return c.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, 500);
  }
});

// Test database endpoint (Phase 2 verification)
app.get('/api/test/projects', async (c) => {
  try {
    const db = drizzle(c.env.DB);
    const projects = await db.select().from(projectsTable).where(eq(projectsTable.featured, 1));

    return c.json({
      success: true,
      count: projects.length,
      projects: projects.map(p => ({
        id: p.id,
        title: p.title,
        category: p.category,
        featured: p.featured === 1,
      })),
    });
  } catch (error) {
    return c.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }, 500);
  }
});

// MCP endpoint (moved to /mcp to match MCP spec convention)
app.route('/mcp', mcpRouter);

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
