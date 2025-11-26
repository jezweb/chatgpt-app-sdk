/**
 * MCP Server - JSON-RPC 2.0 Request Handler
 * Implements Model Context Protocol for ChatGPT integration
 */

import type {
  JsonRpcRequest,
  JsonRpcResponse,
  JsonRpcErrorResponse,
  McpMethod,
  ToolCallParams,
  ResourceReadParams,
  ToolContext,
} from './types';
import { ErrorCode } from './types';
import { getToolRegistry } from './tools';

/**
 * Handle MCP JSON-RPC request
 */
export async function handleMcpRequest(
  request: unknown,
  context: ToolContext
): Promise<JsonRpcResponse> {
  // Validate JSON-RPC structure
  if (!isValidJsonRpcRequest(request)) {
    return createErrorResponse(null, ErrorCode.INVALID_REQUEST, 'Invalid Request', {
      message: 'Request must have jsonrpc, id, and method fields',
    });
  }

  const req = request as JsonRpcRequest;

  try {
    // Route to method handler
    switch (req.method as McpMethod) {
      case 'initialize':
        return handleInitialize(req);

      case 'tools/list':
        return await handleToolsList(req);

      case 'tools/call':
        return await handleToolsCall(req, context);

      case 'resources/list':
        return await handleResourcesList(req);

      case 'resources/read':
        return await handleResourcesRead(req, context);

      default:
        return createErrorResponse(
          req.id,
          ErrorCode.METHOD_NOT_FOUND,
          'Method not found',
          { method: req.method }
        );
    }
  } catch (error) {
    console.error('MCP request error:', error);
    return createErrorResponse(
      req.id,
      ErrorCode.INTERNAL_ERROR,
      'Internal error',
      {
        message: error instanceof Error ? error.message : 'Unknown error',
      }
    );
  }
}

/**
 * Handle initialize - MCP handshake
 */
function handleInitialize(req: JsonRpcRequest): JsonRpcResponse {
  return {
    jsonrpc: '2.0',
    id: req.id,
    result: {
      protocolVersion: '2024-11-05',
      serverInfo: {
        name: 'chatgpt-portfolio-app',
        version: '1.0.0',
      },
      capabilities: {
        tools: {},
        resources: {},
      },
    },
  };
}

/**
 * Handle tools/list - Return available tools
 */
async function handleToolsList(req: JsonRpcRequest): Promise<JsonRpcResponse> {
  const registry = getToolRegistry();
  const tools = registry.map((tool) => tool.metadata);

  return {
    jsonrpc: '2.0',
    id: req.id,
    result: {
      tools,
    },
  };
}

/**
 * Handle tools/call - Execute a tool
 */
async function handleToolsCall(
  req: JsonRpcRequest,
  context: ToolContext
): Promise<JsonRpcResponse> {
  const params = req.params as ToolCallParams | undefined;

  if (!params || !params.name) {
    return createErrorResponse(
      req.id,
      ErrorCode.INVALID_PARAMS,
      'Invalid params',
      { message: 'Missing required parameter: name' }
    );
  }

  // Find tool in registry
  const registry = getToolRegistry();
  const tool = registry.find((t) => t.name === params.name);

  if (!tool) {
    return createErrorResponse(
      req.id,
      ErrorCode.INVALID_PARAMS,
      'Invalid params',
      { message: `Unknown tool: ${params.name}` }
    );
  }

  try {
    // Execute tool
    const result = await tool.execute(params.arguments || {}, context);

    return {
      jsonrpc: '2.0',
      id: req.id,
      result,
    };
  } catch (error) {
    // Tool execution error
    console.error('Tool execution error:', error);

    if (error instanceof Error && error.name === 'ZodError') {
      // Validation error
      return createErrorResponse(req.id, ErrorCode.INVALID_PARAMS, 'Invalid params', {
        errors: (error as any).errors,
      });
    }

    // Internal error
    return createErrorResponse(req.id, ErrorCode.INTERNAL_ERROR, 'Internal error', {
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

// Widget resource URI - logical identifier (like OpenAI examples use ui://widget/...)
// This MUST match between resources/list, resources/read, and tool _meta.openai/outputTemplate
const PORTFOLIO_WIDGET_URI = 'ui://widget/portfolio.html';

/**
 * Handle resources/list - Return available widget resources
 */
async function handleResourcesList(
  req: JsonRpcRequest
): Promise<JsonRpcResponse> {
  // Widget metadata following OpenAI examples pattern
  const resources = [
    {
      uri: PORTFOLIO_WIDGET_URI,
      name: 'Portfolio Widget',
      description: 'Interactive carousel displaying portfolio projects with contact form',
      mimeType: 'text/html+skybridge', // CRITICAL: Must be text/html+skybridge for ChatGPT
      _meta: {
        'openai/outputTemplate': PORTFOLIO_WIDGET_URI,
        'openai/widgetDescription': 'Interactive carousel showing Jezweb portfolio projects. Users can browse, view screenshots, and contact about projects directly in the widget.',
        'openai/toolInvocation/invoking': 'Loading portfolio...',
        'openai/toolInvocation/invoked': 'Portfolio loaded',
        'openai/widgetAccessible': true,
        'openai/resultCanProduceWidget': true,
      },
    },
  ];

  return {
    jsonrpc: '2.0',
    id: req.id,
    result: {
      resources,
    },
  };
}

/**
 * Handle resources/read - Return widget HTML content
 */
async function handleResourcesRead(
  req: JsonRpcRequest,
  context: ToolContext
): Promise<JsonRpcResponse> {
  const params = req.params as ResourceReadParams | undefined;

  if (!params || !params.uri) {
    return createErrorResponse(req.id, ErrorCode.INVALID_PARAMS, 'Invalid params', {
      message: 'Missing required parameter: uri',
    });
  }

  // Verify the requested URI matches our widget
  if (params.uri !== PORTFOLIO_WIDGET_URI) {
    return createErrorResponse(req.id, ErrorCode.INVALID_PARAMS, 'Unknown resource', {
      message: `Unknown resource: ${params.uri}`,
    });
  }

  // Get Worker base URL for same-origin asset serving (CSP-compliant)
  const baseUrl =
    (context.env.WORKER_DOMAIN_BASE as string) ||
    'https://chatgpt-portfolio-app-production.webfonts.workers.dev';

  // Cache-busting version
  const version = '12'; // v12: Fixed event data path (event.detail.globals.toolOutput)

  // Widget HTML with CSS and JavaScript served from same Worker origin
  const widgetHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Portfolio Widget</title>
  <link rel="stylesheet" href="${baseUrl}/widgets/chatgpt-app-sdk.css?v=${version}">
</head>
<body>
  <div id="root"></div>
  <script type="module" src="${baseUrl}/widgets/portfolio.js?v=${version}"></script>
</body>
</html>`;

  return {
    jsonrpc: '2.0',
    id: req.id,
    result: {
      contents: [
        {
          uri: PORTFOLIO_WIDGET_URI,
          mimeType: 'text/html+skybridge',
          text: widgetHtml,
          _meta: {
            'openai/outputTemplate': PORTFOLIO_WIDGET_URI,
            'openai/widgetDescription': 'Interactive carousel showing Jezweb portfolio projects. Users can browse, view screenshots, and contact about projects directly in the widget.',
            'openai/toolInvocation/invoking': 'Loading portfolio...',
            'openai/toolInvocation/invoked': 'Portfolio loaded',
            'openai/widgetAccessible': true,
            'openai/resultCanProduceWidget': true,
          },
        },
      ],
    },
  };
}

/**
 * Validate JSON-RPC request structure
 */
function isValidJsonRpcRequest(req: unknown): boolean {
  if (!req || typeof req !== 'object') return false;
  const r = req as Record<string, unknown>;
  return (
    r.jsonrpc === '2.0' &&
    (typeof r.id === 'string' || typeof r.id === 'number') &&
    typeof r.method === 'string'
  );
}

/**
 * Create JSON-RPC error response
 */
function createErrorResponse(
  id: string | number | null,
  code: number,
  message: string,
  data?: unknown
): JsonRpcErrorResponse {
  const error: { code: number; message: string; data?: unknown } = {
    code,
    message,
  };

  if (data) {
    error.data = data;
  }

  return {
    jsonrpc: '2.0',
    id,
    error,
  };
}
