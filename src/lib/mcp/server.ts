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
      case 'tools/list':
        return await handleToolsList(req);

      case 'tools/call':
        return await handleToolsCall(req, context);

      case 'resources/list':
        return await handleResourcesList(req, context);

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

/**
 * Handle resources/list - Return available widget resources
 */
async function handleResourcesList(
  req: JsonRpcRequest,
  context: ToolContext
): Promise<JsonRpcResponse> {
  // Get base URL from environment (WORKER_DOMAIN_BASE) or fallback to production
  const baseUrl =
    (context.env.WORKER_DOMAIN_BASE as string) ||
    'https://chatgpt-portfolio-app.workers.dev';

  // Widget manifest (will be updated in Phase 8 with content hashing)
  const resources = [
    {
      uri: `${baseUrl}/widgets/portfolio.html`,
      name: 'Portfolio Widget',
      description: 'Interactive carousel displaying portfolio projects with contact form',
      mimeType: 'text/html+skybridge', // CRITICAL: Must be text/html+skybridge for ChatGPT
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

  // Get base URL from environment
  const baseUrl =
    (context.env.WORKER_DOMAIN_BASE as string) ||
    'https://chatgpt-portfolio-app.workers.dev';

  // Widget HTML - script src will be replaced during build (Phase 8)
  const widgetHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Portfolio Widget</title>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="${baseUrl}/widgets/portfolio.js"></script>
</body>
</html>`;

  return {
    jsonrpc: '2.0',
    id: req.id,
    result: {
      contents: [
        {
          uri: params.uri,
          mimeType: 'text/html+skybridge',
          text: widgetHtml,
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
