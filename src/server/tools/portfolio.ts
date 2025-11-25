/**
 * MCP Tool: show_portfolio
 * Display portfolio projects in an interactive carousel widget
 * Fetches real projects from jezweb.com.au WordPress site
 */

import { fetchPortfolioProjects } from '@/lib/wordpress/client';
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
    'Display portfolio projects in an interactive carousel widget. Shows real Jezweb client websites with screenshots and details.',
  inputSchema: {
    type: 'object' as const,
    properties: {
      category: {
        type: 'string',
        description:
          'Optional: Filter by industry category',
        enum: [
          'accommodation',
          'animals',
          'community',
          'creative',
          'dining',
          'ecommerce',
          'education',
          'health',
          'home-improvement',
          'industry',
          'professional',
          'retail',
          'services',
          'sport',
          'trades',
          'transport',
          'travel-agency',
        ],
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

  // Fetch projects from WordPress REST API (public endpoint, no auth needed)
  const projects = await fetchPortfolioProjects(
    {
      WP_API_URL:
        context.env.WP_API_URL || 'https://www.jezweb.com.au/wp-json/wp/v2',
    },
    {
      category,
      limit: 12,
    }
  );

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
