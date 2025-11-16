# API Endpoints: ChatGPT Portfolio App

**Protocol**: Model Context Protocol (MCP) over HTTP JSON-RPC
**Base URL**: `/api/mcp`
**Framework**: Hono (on Cloudflare Workers)
**Transport**: HTTP POST (JSON-RPC 2.0)

---

## Overview

This app implements the Model Context Protocol (MCP) for ChatGPT integration. All communication uses JSON-RPC 2.0 format over HTTP POST.

**MCP Methods Implemented**:
- `tools/list` - Returns available tools
- `tools/call` - Executes a tool
- `resources/list` - Returns available widget resources
- `resources/read` - Returns widget HTML content

---

## JSON-RPC Format

### Request

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/list" | "tools/call" | "resources/list" | "resources/read",
  "params": { /* method-specific parameters */ }
}
```

### Success Response

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": { /* method-specific result */ }
}
```

### Error Response

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "error": {
    "code": -32600,
    "message": "Invalid Request",
    "data": { /* optional error details */ }
  }
}
```

**Standard Error Codes**:
- `-32700` - Parse error (invalid JSON)
- `-32600` - Invalid Request (missing required fields)
- `-32601` - Method not found
- `-32602` - Invalid params
- `-32603` - Internal error

---

## Tools

### tools/list

**Purpose**: List all available MCP tools

**Request**:
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/list",
  "params": {}
}
```

**Response**:
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "tools": [
      {
        "name": "show_portfolio",
        "description": "Display portfolio projects in an interactive carousel widget. Shows featured Jezweb projects with details like tech stack, descriptions, and links.",
        "inputSchema": {
          "type": "object",
          "properties": {
            "category": {
              "type": "string",
              "description": "Optional: Filter by category (web-app, ai-integration, e-commerce, hosting, consulting)",
              "enum": ["web-app", "ai-integration", "e-commerce", "hosting", "consulting"]
            }
          }
        },
        "_meta": {
          "openai/outputTemplate": "https://chatgpt-portfolio-app.workers.dev/widgets/portfolio.abc123.html"
        }
      },
      {
        "name": "contact_about_project",
        "description": "Submit a contact inquiry about a specific project or general inquiry. Captures name, email, phone, organization, and message.",
        "inputSchema": {
          "type": "object",
          "properties": {
            "project_id": {
              "type": "string",
              "description": "Optional: UUID of specific project (null for general inquiry)"
            },
            "name": {
              "type": "string",
              "description": "Contact name (required, 2-100 characters)"
            },
            "email": {
              "type": "string",
              "description": "Contact email (required, valid format)"
            },
            "phone": {
              "type": "string",
              "description": "Contact phone (optional, international format accepted)"
            },
            "organisation": {
              "type": "string",
              "description": "Organization name (optional)"
            },
            "comment": {
              "type": "string",
              "description": "Message (optional, max 1000 characters)"
            },
            "projects_viewed": {
              "type": "array",
              "items": { "type": "string" },
              "description": "Array of project UUIDs viewed in session"
            }
          },
          "required": ["name", "email", "projects_viewed"]
        }
      }
    ]
  }
}
```

---

### tools/call: show_portfolio

**Purpose**: Display portfolio projects in widget carousel

**Request**:
```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "tools/call",
  "params": {
    "name": "show_portfolio",
    "arguments": {
      "category": "ai-integration"  // Optional
    }
  }
}
```

**Response**:
```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "result": {
    "content": [
      {
        "type": "text",
        "text": "Here are 5 featured projects from Jezweb's portfolio. You can browse through the carousel and click any project for more details."
      }
    ],
    "structuredContent": {
      "projects": [
        {
          "id": "uuid-v4-string",
          "title": "ChatGPT Portfolio App",
          "description": "MCP-powered portfolio with interactive widget rendering in ChatGPT. Features project carousel, contact form, and lead tracking.",
          "long_description": "Full-stack ChatGPT App built with Cloudflare Workers Static Assets...",
          "category": "ai-integration",
          "image_url": "https://r2.jezweb.ai/portfolio/chatgpt-app.png",
          "project_url": "https://github.com/jezweb/chatgpt-portfolio-app",
          "technologies": ["React 19", "Cloudflare Workers", "D1", "Hono", "Tailwind v4", "MCP"],
          "featured": true,
          "created_at": 1700000000000
        }
        // ... more projects
      ]
    },
    "_meta": {
      "widget_url": "https://chatgpt-portfolio-app.workers.dev/widgets/portfolio.abc123.html",
      "openai/outputTemplate": "https://chatgpt-portfolio-app.workers.dev/widgets/portfolio.abc123.html"
    }
  }
}
```

**Parameters**:
- `category` (optional): Filter projects by category
  - Valid values: `"web-app"`, `"ai-integration"`, `"e-commerce"`, `"hosting"`, `"consulting"`
  - If omitted, returns all featured projects

**Returns**:
- `content`: Array with text description for ChatGPT to narrate
- `structuredContent.projects`: Array of project objects for widget rendering
- `_meta.widget_url`: URL to portfolio widget HTML
- `_meta.openai/outputTemplate`: Same URL (tells ChatGPT to render widget)

**Project Object Structure**:
```typescript
{
  id: string;                 // UUID v4
  title: string;              // Project name
  description: string;        // Brief description (for carousel card)
  long_description?: string;  // Full description (for dialog)
  category: string;           // Project category
  image_url?: string;         // Project image (16:9 aspect ratio)
  project_url?: string;       // Live demo or GitHub URL
  technologies: string[];     // Tech stack (parsed from JSON)
  featured: boolean;          // Is featured project
  created_at: number;         // Unix timestamp (milliseconds)
}
```

**Error Cases**:
- Invalid category: Returns empty projects array (not an error)
- Database error: Returns `-32603` Internal error

---

### tools/call: contact_about_project

**Purpose**: Submit contact form inquiry

**Request**:
```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "tools/call",
  "params": {
    "name": "contact_about_project",
    "arguments": {
      "project_id": "uuid-v4-string",  // Optional
      "name": "Jane Smith",
      "email": "jane@example.com",
      "phone": "+61 400 123 456",      // Optional
      "organisation": "Example Corp",   // Optional
      "comment": "Interested in similar project",  // Optional
      "projects_viewed": ["uuid1", "uuid2", "uuid3"]
    }
  }
}
```

**Response (Success)**:
```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "result": {
    "content": [
      {
        "type": "text",
        "text": "Thanks for your inquiry, Jane! I've received your message about the ChatGPT Portfolio App project. I'll get back to you at jane@example.com within 24 hours."
      }
    ],
    "structuredContent": {
      "success": true,
      "lead_id": "lead-uuid-v4-string",
      "created_at": 1700000000000
    }
  }
}
```

**Parameters**:
- `project_id` (optional): UUID of specific project (null for general inquiry)
- `name` (required): Contact name (2-100 characters)
- `email` (required): Valid email address
- `phone` (optional): International phone format accepted (`/^\+?[\d\s()-]+$/`)
- `organisation` (optional): Company/org name (max 100 characters)
- `comment` (optional): Message (max 1000 characters)
- `projects_viewed` (required): Array of project UUIDs viewed in widget session

**Returns**:
- `content`: Confirmation message for ChatGPT
- `structuredContent.success`: Boolean (true if saved)
- `structuredContent.lead_id`: UUID of created lead record
- `structuredContent.created_at`: Timestamp of submission

**Side Effects**:
1. Saves lead to D1 `leads` table
2. Sends email notification to jeremy@jezweb.net via Cloudflare Email Routing

**Email Notification Format**:
```
To: jeremy@jezweb.net
From: noreply@chatgpt-portfolio-app.workers.dev
Subject: New Portfolio Inquiry - ChatGPT Portfolio App

New contact form submission from ChatGPT Portfolio App

Name: Jane Smith
Email: jane@example.com
Phone: +61 400 123 456
Organisation: Example Corp

Project of Interest: ChatGPT Portfolio App
Project URL: https://github.com/jezweb/chatgpt-portfolio-app

Message:
Interested in similar project

Projects Viewed:
- Vite-Flare-Stack Starter Kit
- Spell Checker MCP Server
- ChatGPT Portfolio App

Submitted: 17 Nov 2025, 12:34 PM AEDT
```

**Error Cases**:

**Validation Error** (`-32602` Invalid params):
```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "error": {
    "code": -32602,
    "message": "Invalid params",
    "data": {
      "errors": [
        {
          "field": "email",
          "message": "Invalid email address"
        },
        {
          "field": "name",
          "message": "Name must be at least 2 characters"
        }
      ]
    }
  }
}
```

**Database Error** (`-32603` Internal error):
```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "error": {
    "code": -32603,
    "message": "Internal error",
    "data": {
      "message": "Failed to save lead to database"
    }
  }
}
```

**Email Send Failure** (still returns success):
```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "result": {
    "content": [
      {
        "type": "text",
        "text": "Thanks for your inquiry, Jane! I've received your message. (Note: Email notification failed, but your inquiry was saved)"
      }
    ],
    "structuredContent": {
      "success": true,
      "lead_id": "lead-uuid",
      "email_sent": false,
      "email_error": "Email routing not configured"
    }
  }
}
```

**Note**: Email failures don't fail the entire request. Lead is still saved to D1.

---

## Resources

### resources/list

**Purpose**: List available widget resources

**Request**:
```json
{
  "jsonrpc": "2.0",
  "id": 4,
  "method": "resources/list",
  "params": {}
}
```

**Response**:
```json
{
  "jsonrpc": "2.0",
  "id": 4,
  "result": {
    "resources": [
      {
        "uri": "https://chatgpt-portfolio-app.workers.dev/widgets/portfolio.abc123.html",
        "name": "Portfolio Widget",
        "description": "Interactive carousel displaying portfolio projects with contact form",
        "mimeType": "text/html+skybridge"
      }
    ]
  }
}
```

**Critical**: `mimeType` MUST be `"text/html+skybridge"` for ChatGPT to recognize as widget.

---

### resources/read

**Purpose**: Retrieve widget HTML content

**Request**:
```json
{
  "jsonrpc": "2.0",
  "id": 5,
  "method": "resources/read",
  "params": {
    "uri": "https://chatgpt-portfolio-app.workers.dev/widgets/portfolio.abc123.html"
  }
}
```

**Response**:
```json
{
  "jsonrpc": "2.0",
  "id": 5,
  "result": {
    "contents": [
      {
        "uri": "https://chatgpt-portfolio-app.workers.dev/widgets/portfolio.abc123.html",
        "mimeType": "text/html+skybridge",
        "text": "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"UTF-8\">\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n  <title>Portfolio Widget</title>\n</head>\n<body>\n  <div id=\"root\"></div>\n  <script type=\"module\" src=\"/widgets/portfolio.abc123.js\"></script>\n</body>\n</html>"
      }
    ]
  }
}
```

**Returns**:
- Full HTML content of widget
- Same `mimeType: "text/html+skybridge"`
- ChatGPT renders this in iframe

---

## CORS Configuration

**Required for ChatGPT**:
```typescript
{
  'Access-Control-Allow-Origin': 'https://chatgpt.com',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Max-Age': '86400'
}
```

**Also support**:
- `https://chat.openai.com` (legacy ChatGPT domain)

**OPTIONS preflight**:
```typescript
app.options('/api/mcp', (c) => {
  return c.text('', 204, {
    'Access-Control-Allow-Origin': 'https://chatgpt.com',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
});
```

---

## Authentication

**Current**: None (public MCP server)

**Future considerations**:
- API key authentication via `Authorization` header
- Rate limiting per IP or API key
- CAPTCHA for contact form (Cloudflare Turnstile)

---

## Rate Limiting

**Current**: Cloudflare Workers automatic DDoS protection

**Future manual rate limiting**:
```typescript
// Example: 1 contact form submission per minute per email
const rateLimitKey = `ratelimit:${email}`;
const lastSubmit = await env.KV.get(rateLimitKey);

if (lastSubmit && Date.now() - parseInt(lastSubmit) < 60000) {
  return c.json({
    jsonrpc: '2.0',
    id: request.id,
    error: {
      code: -32603,
      message: 'Rate limit exceeded. Please wait 1 minute between submissions.'
    }
  });
}

await env.KV.put(rateLimitKey, Date.now().toString(), { expirationTtl: 60 });
```

---

## Testing

### cURL Examples

**tools/list**:
```bash
curl -X POST https://chatgpt-portfolio-app.workers.dev/api/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "tools/list",
    "params": {}
  }'
```

**show_portfolio** (all featured):
```bash
curl -X POST https://chatgpt-portfolio-app.workers.dev/api/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 2,
    "method": "tools/call",
    "params": {
      "name": "show_portfolio",
      "arguments": {}
    }
  }'
```

**show_portfolio** (AI projects only):
```bash
curl -X POST https://chatgpt-portfolio-app.workers.dev/api/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 2,
    "method": "tools/call",
    "params": {
      "name": "show_portfolio",
      "arguments": {
        "category": "ai-integration"
      }
    }
  }'
```

**contact_about_project**:
```bash
curl -X POST https://chatgpt-portfolio-app.workers.dev/api/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 3,
    "method": "tools/call",
    "params": {
      "name": "contact_about_project",
      "arguments": {
        "project_id": "uuid-here",
        "name": "Test User",
        "email": "test@example.com",
        "phone": "+61 400 000 000",
        "organisation": "Test Corp",
        "comment": "Test inquiry",
        "projects_viewed": ["uuid1", "uuid2"]
      }
    }
  }'
```

**resources/list**:
```bash
curl -X POST https://chatgpt-portfolio-app.workers.dev/api/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 4,
    "method": "resources/list",
    "params": {}
  }'
```

---

## Performance

**Expected Response Times**:
- `tools/list`: < 10ms (no DB query)
- `show_portfolio`: < 50ms (D1 query with index)
- `contact_about_project`: < 200ms (D1 insert + email send)
- `resources/list`: < 10ms (returns manifest)
- `resources/read`: < 20ms (reads static file)

**Optimization**:
- D1 queries use indexes for fast lookups
- Widget HTML served as static asset (FREE, global CDN)
- Email sending is async (doesn't block response)

---

## Security Considerations

### SQL Injection Prevention

✅ **Safe** (Drizzle ORM parameterized queries):
```typescript
await db.select().from(projectsTable).where(eq(projectsTable.id, userInput));
```

❌ **Unsafe** (never do this):
```typescript
await db.execute(`SELECT * FROM projects WHERE id = '${userInput}'`);
```

### Input Validation

All inputs validated with Zod schemas before processing:
```typescript
import { contactFormSchema } from '@/lib/db/schema';

// Throws if invalid
const validated = contactFormSchema.parse(params.arguments);
```

### CORS Restrictions

Only allow ChatGPT origins:
```typescript
const allowedOrigins = ['https://chatgpt.com', 'https://chat.openai.com'];
```

### Email Injection Prevention

Email subject and body sanitized:
```typescript
const sanitize = (str: string) => str.replace(/[\r\n]/g, ' ').substring(0, 1000);
```

### Rate Limiting

Consider adding:
- Per-IP rate limiting
- Per-email rate limiting for contact form
- CAPTCHA (Cloudflare Turnstile) for contact form

---

## Error Handling Best Practices

### Client-Side (Widget)

```typescript
try {
  const result = await window.openai.callTool('show_portfolio', {});
  // Handle success
} catch (error) {
  // Show error message in widget
  console.error('Failed to load portfolio:', error);
}
```

### Server-Side (MCP Handler)

```typescript
try {
  // Tool logic
  return {
    jsonrpc: '2.0',
    id: request.id,
    result: { /* success */ }
  };
} catch (error) {
  return {
    jsonrpc: '2.0',
    id: request.id,
    error: {
      code: -32603,
      message: 'Internal error',
      data: { message: error.message }
    }
  };
}
```

### Graceful Degradation

- If email fails, still save lead to D1
- If image fails to load, show fallback
- If widget fails to load, ChatGPT shows text-only content

---

**Last Updated**: November 2025
