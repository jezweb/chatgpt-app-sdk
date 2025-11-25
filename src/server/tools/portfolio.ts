/**
 * MCP Tool: show_portfolio
 * Display portfolio projects in an interactive carousel widget
 */

import { drizzle } from 'drizzle-orm/d1';
import { eq, and } from 'drizzle-orm';
import { projectsTable } from '@/lib/db/schema';
import type { ToolImplementation, ToolCallResult, ToolContext } from '@/lib/mcp/types';

// Widget resource URI - MUST match resources/list for ChatGPT to render the widget
// Uses ui:// protocol like OpenAI's official examples
const PORTFOLIO_WIDGET_URI = 'ui://widget/portfolio.html';

/**
 * Tool metadata for tools/list
 */
const metadata = {
  name: 'show_portfolio',
  description:
    'Display portfolio projects in an interactive carousel widget. Shows featured Jezweb projects with details like tech stack, descriptions, and links.',
  inputSchema: {
    type: 'object' as const,
    properties: {
      category: {
        type: 'string',
        description:
          'Optional: Filter by category (web-app, ai-integration, e-commerce, hosting, consulting)',
        enum: ['web-app', 'ai-integration', 'e-commerce', 'hosting', 'consulting'],
      },
    },
  },
  // Widget descriptor metadata - tells ChatGPT this tool produces a widget
  _meta: {
    'openai/outputTemplate': PORTFOLIO_WIDGET_URI,
    'openai/toolInvocation/invoking': 'Loading portfolio...',
    'openai/toolInvocation/invoked': 'Portfolio loaded',
    'openai/widgetAccessible': true,
    'openai/resultCanProduceWidget': true,
  },
  // Annotations to skip approval prompt (like OpenAI examples)
  annotations: {
    destructiveHint: false,
    openWorldHint: false,
    readOnlyHint: true,
  },
};

/**
 * Tool execution logic
 */
async function execute(
  args: Record<string, unknown>,
  context: ToolContext
): Promise<ToolCallResult> {
  const { category } = args as { category?: string };

  // Initialize Drizzle ORM
  const db = drizzle(context.db);

  // Query projects with optional category filter
  const results = category
    ? await db
        .select()
        .from(projectsTable)
        .where(and(eq(projectsTable.category, category), eq(projectsTable.featured, 1)))
        .all()
    : await db.select().from(projectsTable).where(eq(projectsTable.featured, 1)).all();

  // Transform database results to Project type
  const projects = results.map((p) => ({
    id: p.id,
    title: p.title,
    description: p.description,
    long_description: p.long_description,
    category: p.category,
    image_url: p.image_url,
    project_url: p.project_url,
    technologies: JSON.parse(p.technologies) as string[],
    featured: p.featured === 1,
    sort_order: p.sort_order || 0,
    created_at: p.created_at instanceof Date ? p.created_at.getTime() : p.created_at,
    updated_at: p.updated_at instanceof Date ? p.updated_at.getTime() : p.updated_at,
  }));

  // Build response
  const projectCount = projects.length;
  const categoryText = category ? ` in the "${category}" category` : '';

  return {
    content: [
      {
        type: 'text',
        text: `Here ${projectCount === 1 ? 'is' : 'are'} ${projectCount} featured project${projectCount === 1 ? '' : 's'}${categoryText} from Jezweb's portfolio. You can browse through the carousel and click any project for more details.`,
      },
    ],
    structuredContent: {
      projects,
    },
    // Widget invocation metadata (like OpenAI examples)
    _meta: {
      'openai/toolInvocation/invoking': 'Loading portfolio...',
      'openai/toolInvocation/invoked': 'Portfolio loaded',
    },
  };
}

/**
 * Export tool implementation
 */
export const showPortfolioTool: ToolImplementation = {
  name: 'show_portfolio',
  metadata,
  execute,
};
