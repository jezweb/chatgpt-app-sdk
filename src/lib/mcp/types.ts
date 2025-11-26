/**
 * MCP (Model Context Protocol) Type Definitions
 * JSON-RPC 2.0 over HTTP for ChatGPT integration
 */

// ============================================================================
// JSON-RPC 2.0 Base Types
// ============================================================================

export interface JsonRpcRequest {
  jsonrpc: '2.0';
  id: string | number;
  method: string;
  params?: Record<string, unknown>;
}

export interface JsonRpcSuccessResponse<T = unknown> {
  jsonrpc: '2.0';
  id: string | number;
  result: T;
}

export interface JsonRpcErrorResponse {
  jsonrpc: '2.0';
  id: string | number | null;
  error: JsonRpcError;
}

export interface JsonRpcError {
  code: number;
  message: string;
  data?: unknown;
}

export type JsonRpcResponse<T = unknown> =
  | JsonRpcSuccessResponse<T>
  | JsonRpcErrorResponse;

// ============================================================================
// JSON-RPC Error Codes
// ============================================================================

export const ErrorCode = {
  PARSE_ERROR: -32700,      // Invalid JSON
  INVALID_REQUEST: -32600,  // Missing required fields
  METHOD_NOT_FOUND: -32601, // Unknown method
  INVALID_PARAMS: -32602,   // Invalid method parameters
  INTERNAL_ERROR: -32603,   // Internal server error
} as const;

// ============================================================================
// MCP Methods
// ============================================================================

export type McpMethod =
  | 'initialize'
  | 'tools/list'
  | 'tools/call'
  | 'resources/list'
  | 'resources/read';

// ============================================================================
// MCP Tool Types
// ============================================================================

export interface McpTool {
  name: string;
  description: string;
  inputSchema: {
    type: 'object';
    properties: Record<string, unknown>;
    required?: string[];
  };
  _meta?: {
    'openai/outputTemplate'?: string;
    'openai/widgetAccessible'?: boolean;
    'openai/toolInvocation/invoking'?: string;
    'openai/toolInvocation/invoked'?: string;
    'openai/widgetDescription'?: string;
    'openai/resultCanProduceWidget'?: boolean;
    widget_url?: string;
  };
  annotations?: {
    destructiveHint?: boolean;
    openWorldHint?: boolean;
    readOnlyHint?: boolean;
  };
}

export interface ToolsListResult {
  tools: McpTool[];
}

export interface ToolCallParams {
  name: string;
  arguments: Record<string, unknown>;
}

// Widget metadata fields for OpenAI Apps SDK
export interface WidgetMeta {
  widget_url?: string;
  'openai/outputTemplate'?: string;
  'openai/toolInvocation/invoking'?: string;
  'openai/toolInvocation/invoked'?: string;
  'openai/widgetAccessible'?: boolean;
  'openai/resultCanProduceWidget'?: boolean;
}

export interface ToolCallResult {
  content: Array<{
    type: 'text' | 'image' | 'resource';
    text?: string;
    data?: string;
    mimeType?: string;
  }>;
  structuredContent?: Record<string, unknown>;
  _meta?: WidgetMeta;
}

// ============================================================================
// MCP Resource Types
// ============================================================================

export interface McpResource {
  uri: string;
  name: string;
  description: string;
  mimeType: string;
}

export interface ResourcesListResult {
  resources: McpResource[];
}

export interface ResourceReadParams {
  uri: string;
}

export interface ResourceReadResult {
  contents: Array<{
    uri: string;
    mimeType: string;
    text?: string;
    blob?: string;
  }>;
}

// ============================================================================
// Tool Implementation Interface
// ============================================================================

export interface ToolContext {
  db: D1Database;
  env: {
    // WordPress API
    WP_API_URL?: string;
    WP_API_USER?: string;
    WP_API_PASSWORD?: string;
    // Other env vars
    WORKER_DOMAIN_BASE?: string;
    [key: string]: unknown;
  };
}

export interface ToolImplementation {
  name: string;
  metadata: McpTool;
  execute: (args: Record<string, unknown>, context: ToolContext) => Promise<ToolCallResult>;
}

// ============================================================================
// Project Types (from database)
// ============================================================================

export interface Project {
  id: string;
  title: string;
  description: string;
  long_description: string | null;
  category: string;
  image_url: string | null;
  screenshot_url: string | null; // Full-height screenshot from content
  project_url: string | null;
  technologies: string[]; // Parsed from JSON
  featured: boolean;
  sort_order: number;
  created_at: number;
  updated_at: number;
}

export interface Lead {
  id: string;
  project_id: string | null;
  name: string;
  email: string;
  phone: string | null;
  organisation: string | null;
  comment: string | null;
  projects_viewed: string[]; // Parsed from JSON
  created_at: number;
}

// ============================================================================
// Contact Form Types
// ============================================================================

export interface ContactFormInput {
  project_id?: string | null;
  name: string;
  email: string;
  phone?: string | null;
  organisation?: string | null;
  comment?: string | null;
  projects_viewed: string[];
}

export interface ContactFormResult {
  success: boolean;
  lead_id: string;
  created_at: number;
  email_sent?: boolean;
  email_error?: string;
}

// ============================================================================
// Widget Types
// ============================================================================

export interface WidgetManifest {
  portfolio: {
    url: string;
    hash: string;
    mimeType: 'text/html+skybridge';
  };
}
