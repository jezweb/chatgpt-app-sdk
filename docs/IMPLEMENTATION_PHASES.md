# Implementation Phases: ChatGPT Portfolio App

**Project Type**: ChatGPT App (MCP Server + React Widgets)
**Stack**: Cloudflare Workers with Static Assets + Vite + React + Hono + D1
**Estimated Total**: 9 hours (~9 minutes human time)

---

## Phase 1: Project Setup

**Type**: Infrastructure
**Estimated**: 1 hour (~1 minute human time)
**Files**: `package.json`, `wrangler.jsonc`, `vite.config.ts`, `tailwind.config.ts`, `components.json`, `tsconfig.json`, `drizzle.config.ts`, `src/index.css`

### File Map

- `package.json` (estimated ~70 lines)
  - **Purpose**: Dependencies and scripts
  - **Key dependencies**: React 19, Vite 7, Hono 4, Tailwind v4, Drizzle ORM, shadcn/ui primitives
  - **Scripts**: dev, build, deploy, db migrations

- `wrangler.jsonc` (estimated ~60 lines)
  - **Purpose**: Cloudflare Workers configuration
  - **Key config**: Workers with Static Assets, D1 binding (TBD), compatibility_date 2025-01-01
  - **Assets**: Directory ./dist, run_worker_first: ["/api/*"]

- `vite.config.ts` (estimated ~70 lines)
  - **Purpose**: Vite build configuration
  - **Key plugins**: @vitejs/plugin-react, @tailwindcss/vite, @cloudflare/vite-plugin
  - **Worker main**: ./src/server/index.ts

- `tailwind.config.ts` (estimated ~15 lines)
  - **Purpose**: Tailwind v4 configuration
  - **Content paths**: src/client/**/*.{ts,tsx}

- `components.json` (estimated ~20 lines)
  - **Purpose**: shadcn/ui configuration
  - **Style**: Default (with Tailwind v4)
  - **Aliases**: @/client/components, @/client/lib

- `src/index.css` (estimated ~80 lines)
  - **Purpose**: Tailwind v4 theme with 4-step architecture
  - **Includes**: CSS variables in :root/.dark, @theme inline mapping, base styles
  - **Theme**: Neutral palette (stone/slate), dark/light mode support

### Data Flow

```mermaid
graph TB
    A[npm init] --> B[Install dependencies]
    B --> C[Configure Vite + Tailwind + Cloudflare plugin]
    C --> D[Create base server structure]
    C --> E[Create base client structure]
    D --> F[Test dev server]
    E --> F
    F --> G[Verify both client + server run on single port]
```

### Critical Dependencies

**External** (npm packages):
- `react@^19.2.0`, `react-dom@^19.2.0`
- `vite@^7.2.2`
- `tailwindcss@^4.1.17`, `@tailwindcss/vite@^4.1.17`
- `hono@^4.10.6`
- `@cloudflare/vite-plugin@^1.14.2`
- `drizzle-orm@^0.44.7`, `drizzle-kit@^0.31.7`
- `zod@^4.1.12`
- `react-hook-form@^7.66.0`, `@hookform/resolvers@^5.2.2`
- `@radix-ui/react-*` (shadcn/ui primitives: dialog, carousel, card, button, label, input, form, separator)
- `class-variance-authority@^0.7.1`, `clsx@^2.1.1`, `tailwind-merge@^3.4.0`
- `wrangler@^4.47.0`, `@cloudflare/workers-types@^4.20251115.0`
- `typescript@^5.9.3`, `@types/react@^19.2.5`, `@types/react-dom@^19.2.3`

**Configuration**:
- No environment variables needed yet
- D1 database_id will be added after creation in Phase 2

**Cloudflare Bindings**:
- None yet (D1 added in Phase 2)

### Gotchas & Known Issues

**@cloudflare/vite-plugin Behavior**:
- Plugin runs Worker alongside Vite dev server (single port, no CORS issues)
- During dev, Worker is at `/api/*` routes, static assets served by Vite
- Production build generates `dist/_worker.js` + static assets in `dist/`

**Tailwind v4 Changes**:
- Uses Vite plugin (`@tailwindcss/vite`), NOT PostCSS
- CSS variables must be wrapped with `hsl()` in :root/.dark
- `@theme inline` maps variables to Tailwind utilities
- NO `@apply` directive (deprecated in v4)

**shadcn/ui with Tailwind v4**:
- Set `"tailwind.config": ""` in components.json (v4 ignores tailwind.config.ts for theme)
- Use semantic colors (bg-primary, bg-background) not raw colors (bg-blue-500)

**Workers with Static Assets**:
- Only `/api/*` routes invoke Worker (everything else served FREE as static)
- `not_found_handling: "single-page-application"` serves index.html for all non-asset routes
- Massive cost savings vs traditional Workers (90% reduction)

### Tasks

- [ ] Initialize project: `npm create cloudflare@latest chatgpt-app-sdk -- --framework=none --git`
- [ ] Install core dependencies (React, Vite, Hono, Tailwind v4, Drizzle)
- [ ] Install shadcn/ui dependencies (@radix-ui packages, CVA, clsx, tailwind-merge)
- [ ] Configure wrangler.jsonc with Workers Static Assets
- [ ] Configure vite.config.ts with @cloudflare/vite-plugin
- [ ] Set up Tailwind v4 (index.css with 4-step architecture, vite plugin)
- [ ] Initialize shadcn/ui: `pnpm dlx shadcn@latest init`
- [ ] Install shadcn components: `pnpm dlx shadcn@latest add button card carousel dialog form input label separator`
- [ ] Create src/client/main.tsx (React entry point)
- [ ] Create src/client/App.tsx (root component with ThemeProvider)
- [ ] Create src/server/index.ts (Hono app with /api/health endpoint)
- [ ] Create drizzle.config.ts for Drizzle Kit
- [ ] Test dev server: `pnpm dev` (should run on http://localhost:5173)

### Verification Criteria

- [ ] `pnpm dev` starts server without errors
- [ ] Browser loads http://localhost:5173 and shows React app
- [ ] `/api/health` endpoint returns 200 with JSON
- [ ] Tailwind styles apply correctly (test with bg-primary button)
- [ ] Dark/light theme toggle works (ThemeProvider functional)
- [ ] No console errors in browser or terminal
- [ ] TypeScript compiles without errors: `pnpm type-check`

### Exit Criteria

Development environment is fully configured. Vite dev server runs React frontend and Hono Worker API on single port with hot reload. Tailwind v4 and shadcn/ui are initialized and working. Ready to add database and business logic.

---

## Phase 2: Database Setup

**Type**: Database
**Estimated**: 30 minutes (~30 seconds human time)
**Files**: `src/lib/db/schema.ts`, `drizzle/0000_initial.sql`, `wrangler.jsonc` (modify)

### File Map

- `src/lib/db/schema.ts` (estimated ~120 lines)
  - **Purpose**: Drizzle schema definition for D1
  - **Key exports**: projectsTable, leadsTable, insertProjectSchema, insertLeadSchema
  - **Dependencies**: drizzle-orm/sqlite-core, zod (for schema validation)
  - **Used by**: Server routes, database queries

- `drizzle/0000_initial.sql` (generated ~60 lines)
  - **Purpose**: Initial D1 migration
  - **Creates**: projects table, leads table, indexes
  - **Generated by**: drizzle-kit generate

- `wrangler.jsonc` (modify existing)
  - **Modifications**: Add d1_databases binding with database_id
  - **Used by**: Worker runtime (env.DB)

### Data Flow

```mermaid
graph TB
    A[Define Drizzle schema] --> B[Generate migration SQL]
    B --> C[Create D1 database]
    C --> D[Update wrangler.jsonc with database_id]
    D --> E[Run migration locally]
    E --> F[Create seed data]
    F --> G[Verify queries work]
```

### Database Schema

**projects table**:
| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | TEXT | PRIMARY KEY | UUID v4 |
| title | TEXT | NOT NULL | Project name |
| description | TEXT | NOT NULL | Brief description (2-3 sentences) |
| long_description | TEXT | | Full project details (optional) |
| category | TEXT | NOT NULL | "web-app", "ai-integration", "e-commerce", etc |
| image_url | TEXT | | Cloudflare R2 URL or external |
| project_url | TEXT | | Live demo or case study URL |
| technologies | TEXT | NOT NULL | JSON array ["React", "Cloudflare Workers", "D1"] |
| featured | INTEGER | DEFAULT 0 | Boolean (1 = featured, 0 = normal) |
| sort_order | INTEGER | DEFAULT 0 | Manual ordering |
| created_at | INTEGER | NOT NULL | Unix timestamp |
| updated_at | INTEGER | NOT NULL | Unix timestamp |

**Indexes**:
- `idx_projects_category` on `category` (for filtering)
- `idx_projects_featured` on `featured` (for featured projects query)
- `idx_projects_sort_order` on `sort_order` (for manual ordering)

**leads table**:
| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | TEXT | PRIMARY KEY | UUID v4 |
| project_id | TEXT | | FOREIGN KEY to projects.id (nullable - general inquiry) |
| name | TEXT | NOT NULL | Contact name |
| email | TEXT | NOT NULL | Contact email |
| phone | TEXT | | Contact phone (optional) |
| organisation | TEXT | | Company/org name (optional) |
| comment | TEXT | | Message from contact |
| projects_viewed | TEXT | | JSON array of project IDs viewed in session |
| created_at | INTEGER | NOT NULL | Unix timestamp |

**Indexes**:
- `idx_leads_created_at` on `created_at` (for recent leads query)
- `idx_leads_project_id` on `project_id` (for project-specific leads)

**Relationships**:
- leads.project_id → projects.id (nullable one-to-many)

### Critical Dependencies

**External** (npm packages):
- `drizzle-orm` - ORM for D1
- `drizzle-kit` - Migration generator

**Configuration**:
- `drizzle.config.ts` - Points to schema.ts and migrations directory

**Cloudflare Bindings**:
- `DB` (D1 database) - Will be configured in wrangler.jsonc after creation

### Gotchas & Known Issues

**D1 Database Naming**:
- Use lowercase with hyphens: `chatgpt-portfolio-db`
- Database name must be unique in your Cloudflare account
- Database ID is different from name (long alphanumeric string)

**Drizzle ORM with D1**:
- Import from `drizzle-orm/d1-http` for D1-specific features
- Use `.all()` for SELECT queries, `.run()` for INSERT/UPDATE/DELETE
- Drizzle doesn't auto-generate UUIDs - use `crypto.randomUUID()` in server code

**Migration Workflow**:
- Local dev: `wrangler d1 execute DB --local --file=drizzle/0000_initial.sql`
- Production: `wrangler d1 execute DB --file=drizzle/0000_initial.sql` (no --local flag)
- Always run migrations before deployment

**Seed Data Requirements**:
- Create 3-5 realistic Jezweb projects with actual descriptions
- Include variety of categories (web apps, AI, e-commerce)
- Use real technologies you work with
- Featured projects should be your best work

### Tasks

- [ ] Create D1 database: `wrangler d1 create chatgpt-portfolio-db`
- [ ] Copy database_id from output
- [ ] Update wrangler.jsonc with D1 binding (binding: "DB", database_id from above)
- [ ] Create src/lib/db/schema.ts with Drizzle schema
- [ ] Define projectsTable with all columns and indexes
- [ ] Define leadsTable with all columns and indexes
- [ ] Generate migration: `pnpm db:generate`
- [ ] Run migration locally: `pnpm db:migrate:local`
- [ ] Create seed script in src/lib/db/seed.ts
- [ ] Add 3-5 realistic Jezweb portfolio projects
- [ ] Test queries with Drizzle Studio: `pnpm db:studio`

### Verification Criteria

- [ ] D1 database exists in Cloudflare dashboard
- [ ] wrangler.jsonc has correct database_id
- [ ] Migration file generates without errors
- [ ] Migration runs successfully (local)
- [ ] Drizzle Studio shows projects and leads tables
- [ ] Seed data inserts 3-5 projects successfully
- [ ] Can query projects: `SELECT * FROM projects`
- [ ] Indexes exist: `PRAGMA index_list('projects')`

### Exit Criteria

D1 database is created, schema is defined with Drizzle, migrations run successfully, and seed data populates realistic portfolio projects. Database is ready to be queried from MCP server.

---

## Phase 3: MCP Server Implementation

**Type**: API
**Estimated**: 1 hour (~1 minute human time)
**Files**: `src/server/index.ts` (modify), `src/server/routes/mcp.ts`, `src/lib/mcp/server.ts`, `src/lib/mcp/tools.ts`, `src/lib/mcp/types.ts`, `src/server/tools/portfolio.ts`, `src/server/tools/contact.ts`

### File Map

- `src/server/index.ts` (modify existing, add ~15 lines)
  - **Purpose**: Hono app entry point
  - **Modifications**: Add MCP route, CORS middleware
  - **Exports**: Default export (Hono app)

- `src/server/routes/mcp.ts` (estimated ~80 lines)
  - **Purpose**: MCP JSON-RPC endpoint handler
  - **Key exports**: mcpRoute (Hono route)
  - **Dependencies**: lib/mcp/server.ts, Hono context
  - **Handles**: tools/list, tools/call methods

- `src/lib/mcp/server.ts` (estimated ~150 lines)
  - **Purpose**: MCP protocol implementation
  - **Key exports**: handleMCPRequest function
  - **Dependencies**: tools.ts (tool registry), types.ts
  - **Used by**: routes/mcp.ts

- `src/lib/mcp/tools.ts` (estimated ~60 lines)
  - **Purpose**: Tool registry and metadata
  - **Key exports**: TOOL_REGISTRY (array of tool definitions)
  - **Dependencies**: Zod schemas for input validation
  - **Used by**: mcp/server.ts

- `src/lib/mcp/types.ts` (estimated ~80 lines)
  - **Purpose**: TypeScript types for MCP protocol
  - **Key exports**: MCPRequest, MCPResponse, Tool, ToolCall
  - **Dependencies**: None (pure types)
  - **Used by**: All MCP files

- `src/server/tools/portfolio.ts` (estimated ~100 lines)
  - **Purpose**: show_portfolio tool implementation
  - **Key exports**: showPortfolio function
  - **Dependencies**: D1 binding, Drizzle schema
  - **Returns**: Structured project data + widget resource URL

- `src/server/tools/contact.ts` (estimated ~120 lines)
  - **Purpose**: contact_about_project tool implementation
  - **Key exports**: contactAboutProject function
  - **Dependencies**: D1 binding, Drizzle schema, Zod validation
  - **Returns**: Success confirmation

### Data Flow

```mermaid
sequenceDiagram
    participant C as ChatGPT
    participant W as Worker (/api/mcp)
    participant M as MCP Server
    participant T as Tool Handler
    participant D as D1 Database

    C->>W: POST /api/mcp {"method": "tools/list"}
    W->>M: handleMCPRequest(request, env.DB)
    M->>M: Return tool registry
    M->>W: JSON-RPC response with tools
    W->>C: 200 + tools array

    C->>W: POST /api/mcp {"method": "tools/call", "name": "show_portfolio"}
    W->>M: handleMCPRequest(request, env.DB)
    M->>T: showPortfolio(params, env.DB)
    T->>D: SELECT * FROM projects WHERE featured=1
    D->>T: Array of projects
    T->>M: Structured data + widget URL
    M->>W: JSON-RPC response with content
    W->>C: 200 + tool result
```

### MCP Protocol Implementation

**JSON-RPC Format**:
```typescript
// Request
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/list" | "tools/call",
  "params": { ... }
}

// Response
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": { ... }
}

// Error
{
  "jsonrpc": "2.0",
  "id": 1,
  "error": {
    "code": -32600,
    "message": "Invalid Request"
  }
}
```

**Tools/List Response**:
```typescript
{
  "tools": [
    {
      "name": "show_portfolio",
      "description": "Display portfolio projects in an interactive carousel widget",
      "inputSchema": {
        "type": "object",
        "properties": {
          "category": { "type": "string", "description": "Filter by category" }
        }
      },
      "_meta": {
        "openai/outputTemplate": "https://your-worker.dev/widgets/portfolio.html"
      }
    },
    {
      "name": "contact_about_project",
      "description": "Submit a contact inquiry about a project",
      "inputSchema": { ... }
    }
  ]
}
```

**Tools/Call Response**:
```typescript
{
  "content": [
    {
      "type": "text",
      "text": "Here are 5 featured projects from Jezweb's portfolio"
    }
  ],
  "structuredContent": {
    "projects": [
      {
        "id": "uuid",
        "title": "Project Name",
        "description": "Brief description",
        "category": "web-app",
        "technologies": ["React", "Cloudflare"],
        "image_url": "https://...",
        "project_url": "https://..."
      }
    ]
  },
  "_meta": {
    "widget_url": "https://your-worker.dev/widgets/portfolio.html"
  }
}
```

### Critical Dependencies

**Internal** (codebase files):
- Drizzle schema (`src/lib/db/schema.ts`)
- D1 binding (`env.DB`)

**External** (npm packages):
- `hono` - Web framework
- `zod` - Input validation
- `drizzle-orm` - Database queries

**Configuration**:
- None (no environment variables needed yet)

**Cloudflare Bindings**:
- `DB` (D1 database) - Configured in Phase 2

### Gotchas & Known Issues

**MIME Type for Widgets**:
- Widget resources MUST use `text/html+skybridge` (not just `text/html`)
- This tells ChatGPT the resource is a widget bundle, not a regular webpage

**CORS Configuration**:
- Must allow origin `https://chatgpt.com` (and `https://chat.openai.com` for legacy)
- Allow methods: GET, POST, OPTIONS
- Allow headers: Content-Type, Authorization

**Widget URL Format**:
- During dev: `http://localhost:5173/widgets/portfolio.html`
- Production: `https://your-worker.workers.dev/widgets/portfolio.html`
- Use environment variable for base URL to avoid hardcoding

**Error Handling**:
- Always return JSON-RPC error format (never throw)
- Error codes: -32600 (Invalid Request), -32601 (Method not found), -32603 (Internal error)
- Include helpful error messages for debugging

**Tool Discovery**:
- ChatGPT uses tool descriptions for semantic matching
- Write action-oriented descriptions: "Display portfolio" not "Portfolio viewer"
- Include common trigger phrases: "show", "view", "see"

### Tasks

- [ ] Create src/lib/mcp/types.ts with TypeScript types
- [ ] Create src/lib/mcp/tools.ts with tool registry
- [ ] Define show_portfolio tool metadata (name, description, schema, _meta)
- [ ] Define contact_about_project tool metadata
- [ ] Create src/lib/mcp/server.ts with handleMCPRequest function
- [ ] Implement tools/list method (returns tool registry)
- [ ] Implement tools/call method (dispatches to tool handlers)
- [ ] Create src/server/tools/portfolio.ts
- [ ] Implement showPortfolio: query D1 for projects, return structured data
- [ ] Create src/server/tools/contact.ts
- [ ] Implement contactAboutProject: validate input, insert to D1 leads table
- [ ] Create src/server/routes/mcp.ts with POST handler
- [ ] Add CORS middleware for ChatGPT origins
- [ ] Mount MCP route in src/server/index.ts at /api/mcp
- [ ] Test with curl/Postman

### Verification Criteria

- [ ] POST /api/mcp with tools/list returns 200 + tool array
- [ ] Tool array includes show_portfolio and contact_about_project
- [ ] Each tool has name, description, inputSchema, _meta fields
- [ ] POST /api/mcp with tools/call show_portfolio returns 200 + projects
- [ ] Projects data includes all required fields (id, title, description, etc)
- [ ] POST /api/mcp with tools/call contact_about_project saves to D1
- [ ] Leads table contains inserted record with all fields
- [ ] Invalid JSON returns -32600 error
- [ ] Unknown method returns -32601 error
- [ ] CORS headers present on all responses
- [ ] No console errors during requests

### Exit Criteria

MCP server implements JSON-RPC protocol correctly. Tools/list returns tool metadata. Tools/call executes show_portfolio (queries D1) and contact_about_project (inserts to D1). CORS is configured for ChatGPT. Ready to connect widget.

---

## Phase 4: Portfolio Widget

**Type**: UI
**Estimated**: 2 hours (~2 minutes human time)
**Files**: `src/client/widgets/PortfolioWidget.tsx`, `src/client/components/ui/project-card.tsx`, `src/client/components/ui/project-dialog.tsx`, `src/client/lib/utils.ts`, `public/widgets/portfolio.html`

### File Map

- `src/client/widgets/PortfolioWidget.tsx` (estimated ~200 lines)
  - **Purpose**: Main portfolio carousel widget
  - **Key exports**: PortfolioWidget component (default export)
  - **Dependencies**: window.openai, shadcn Carousel, project-card.tsx
  - **Used by**: portfolio.html (widget entry point)

- `src/client/components/ui/project-card.tsx` (estimated ~120 lines)
  - **Purpose**: Individual project card in carousel
  - **Key exports**: ProjectCard component
  - **Dependencies**: shadcn Card, Button, technologies badge list
  - **Used by**: PortfolioWidget.tsx

- `src/client/components/ui/project-dialog.tsx` (estimated ~150 lines)
  - **Purpose**: Expanded project details dialog
  - **Key exports**: ProjectDialog component
  - **Dependencies**: shadcn Dialog, project data from props
  - **Used by**: PortfolioWidget.tsx (opened on card click)

- `src/client/lib/utils.ts` (existing from shadcn setup)
  - **Purpose**: Utility functions (cn() for classNames)
  - **Used by**: All components

- `public/widgets/portfolio.html` (estimated ~40 lines)
  - **Purpose**: Widget entry point (HTML shell)
  - **Loads**: Bundled PortfolioWidget.js
  - **Mounts**: React component to #root div
  - **Served by**: Cloudflare Workers Static Assets

### Data Flow

```mermaid
flowchart TB
    A[ChatGPT calls show_portfolio tool] --> B[MCP server returns widget URL + data]
    B --> C[ChatGPT loads portfolio.html in iframe]
    C --> D[portfolio.html loads PortfolioWidget bundle]
    D --> E[PortfolioWidget reads window.openai.toolOutput]
    E --> F{Has projects?}
    F -->|Yes| G[Render Carousel with ProjectCard components]
    F -->|No| H[Show empty state]
    G --> I[User clicks project card]
    I --> J[Open ProjectDialog with full details]
    J --> K[User clicks Contact button]
    K --> L[Open contact form - Phase 6]
```

### Component Hierarchy

```
PortfolioWidget
├── Carousel (shadcn)
│   ├── CarouselContent
│   │   └── CarouselItem (forEach project)
│   │       └── ProjectCard
│   │           ├── Card (shadcn)
│   │           │   ├── CardHeader
│   │           │   │   ├── Image
│   │           │   │   └── Title
│   │           │   ├── CardContent
│   │           │   │   ├── Description
│   │           │   │   └── TechnologyBadges
│   │           │   └── CardFooter
│   │           │       └── Button (View Details)
│   ├── CarouselPrevious
│   └── CarouselNext
│
└── ProjectDialog (opens on card click)
    └── Dialog (shadcn)
        ├── DialogContent
        │   ├── DialogHeader
        │   │   └── DialogTitle
        │   ├── DialogDescription (long_description)
        │   ├── Image (larger)
        │   ├── Technologies (expanded list)
        │   ├── Links (project_url)
        │   └── DialogFooter
        │       └── Button (Contact About This Project)
```

### Critical Dependencies

**Internal**:
- `window.openai` API (injected by ChatGPT iframe)
- `window.openai.toolOutput` (project data from MCP server)

**External** (shadcn/ui components):
- `@radix-ui/react-dialog` - Dialog for project details
- `embla-carousel-react` - Carousel engine (via shadcn)
- `@radix-ui/react-card` (via shadcn Card component)

**Configuration**:
- None (reads data from window.openai)

### Gotchas & Known Issues

**window.openai API**:
- Only available inside ChatGPT iframe (not in regular browser)
- Access data via `window.openai.toolOutput` (contains MCP server response)
- Listen for updates: `window.addEventListener('openai:set_globals', ...)`
- Call tools from widget: `window.openai.callTool('tool_name', params)`

**ChatGPT Theme Integration**:
- Widget inherits ChatGPT's current theme (light/dark)
- Use semantic Tailwind colors (bg-background, text-foreground) NOT raw colors
- Theme switches automatically via `.dark` class on html element

**Image Loading**:
- Use loading="lazy" for performance
- Provide fallback if image_url is null
- Consider using Cloudflare Images for optimization (future enhancement)

**Responsive Design**:
- Widget renders in iframe with variable width (mobile/desktop)
- Test at 320px (mobile), 768px (tablet), 1024px (desktop)
- Carousel should be swipeable on mobile

**Empty State**:
- Handle case where toolOutput.projects is empty array
- Show friendly message: "No projects available yet"

**Technology Badges**:
- Parse technologies JSON array from MCP response
- Limit to 4-5 visible badges (rest in "View Details")
- Use consistent styling (bg-secondary, rounded-full, small text)

### Tasks

- [ ] Create src/client/widgets/PortfolioWidget.tsx
- [ ] Set up window.openai.toolOutput reading
- [ ] Implement loading state while data loads
- [ ] Implement empty state if no projects
- [ ] Add shadcn Carousel with project iteration
- [ ] Create src/client/components/ui/project-card.tsx
- [ ] Design card layout (image, title, description, tech badges)
- [ ] Add "View Details" button to each card
- [ ] Create src/client/components/ui/project-dialog.tsx
- [ ] Design dialog layout (large image, full description, all tech, links)
- [ ] Wire up card click to open dialog
- [ ] Add "Contact About This Project" button (placeholder for Phase 6)
- [ ] Create public/widgets/portfolio.html entry point
- [ ] Configure Vite to bundle widget separately
- [ ] Test locally by mocking window.openai

### Verification Criteria

- [ ] PortfolioWidget renders without errors
- [ ] Carousel displays all projects from toolOutput
- [ ] Carousel navigation works (prev/next buttons)
- [ ] Carousel is swipeable on mobile (touch gestures)
- [ ] Project cards show image, title, description, tech badges
- [ ] Click "View Details" opens ProjectDialog
- [ ] Dialog shows full project information
- [ ] Dialog can be closed (X button, outside click, Escape key)
- [ ] Empty state shows when projects array is empty
- [ ] Loading state shows while data is loading
- [ ] Styles match ChatGPT's theme (light/dark)
- [ ] Responsive layout works at 320px, 768px, 1024px
- [ ] No console errors or warnings

### Exit Criteria

Portfolio widget displays projects in an interactive carousel. Cards show essential info (image, title, description, technologies). Clicking a card opens a dialog with full project details. Widget is responsive and theme-aware. Ready to integrate with MCP server.

---

## Phase 5: Widget-MCP Integration

**Type**: Integration
**Estimated**: 1 hour (~1 minute human time)
**Files**: `src/server/routes/mcp.ts` (modify), `src/server/tools/portfolio.ts` (modify), `vite.config.ts` (modify), `.env.local`, `src/client/widgets/portfolio.html` (modify)

### File Map

- `src/server/tools/portfolio.ts` (modify existing, add ~30 lines)
  - **Modifications**: Add widget resource URL to MCP response
  - **Key changes**: Return `_meta: { widget_url }` in tool result

- `src/server/routes/mcp.ts` (modify existing, add ~20 lines)
  - **Modifications**: Serve widget HTML as MCP resource
  - **Key changes**: Handle resources/list and resources/read methods

- `vite.config.ts` (modify existing, add ~25 lines)
  - **Modifications**: Configure separate build for widget bundle
  - **Key changes**: Add build.rollupOptions for widget entry point

- `.env.local` (create ~5 lines)
  - **Purpose**: Environment variables for local dev
  - **Key variables**: WORKER_DOMAIN_BASE=http://localhost:5173

- `public/widgets/portfolio.html` (modify existing, add ~10 lines)
  - **Modifications**: Update script src to use environment-based URL

### Data Flow

```mermaid
sequenceDiagram
    participant C as ChatGPT
    participant W as Worker (/api/mcp)
    participant S as Static Assets
    participant Widget as PortfolioWidget

    C->>W: POST /api/mcp {"method": "resources/list"}
    W->>C: Resource: portfolio.html (text/html+skybridge)

    C->>W: POST /api/mcp {"method": "tools/call", "name": "show_portfolio"}
    W->>C: Tool result + widget_url in _meta

    C->>S: GET /widgets/portfolio.html
    S->>C: HTML with script bundle

    C->>Widget: Load widget in iframe
    Widget->>Widget: Read window.openai.toolOutput
    Widget->>C: Render carousel with projects
```

### MCP Resource Registration

**resources/list response**:
```typescript
{
  "resources": [
    {
      "uri": "https://your-worker.dev/widgets/portfolio.html",
      "name": "Portfolio Widget",
      "description": "Interactive carousel displaying portfolio projects",
      "mimeType": "text/html+skybridge"  // Critical!
    }
  ]
}
```

**resources/read response**:
```typescript
{
  "contents": [
    {
      "uri": "https://your-worker.dev/widgets/portfolio.html",
      "mimeType": "text/html+skybridge",
      "text": "<!DOCTYPE html>..." // Full HTML content
    }
  ]
}
```

**show_portfolio tool result**:
```typescript
{
  "content": [
    { "type": "text", "text": "Here are featured projects..." }
  ],
  "structuredContent": {
    "projects": [ /* ... */ ]
  },
  "_meta": {
    "widget_url": "https://your-worker.dev/widgets/portfolio.html",
    "openai/outputTemplate": "https://your-worker.dev/widgets/portfolio.html"
  }
}
```

### Critical Dependencies

**Configuration**:
- `WORKER_DOMAIN_BASE` environment variable (local: http://localhost:5173, prod: https://your-worker.dev)
- Widget URL must match across MCP response and static asset serving

**Cloudflare Bindings**:
- None new (uses existing D1 binding)

### Gotchas & Known Issues

**MIME Type Critical**:
- Widget resources MUST have `mimeType: "text/html+skybridge"`
- Regular `text/html` will NOT render as widget in ChatGPT
- This is the most common integration mistake

**Environment-Based URLs**:
- Local dev: Widget at `http://localhost:5173/widgets/portfolio.html`
- Production: Widget at `https://your-worker.workers.dev/widgets/portfolio.html`
- Use `env.WORKER_DOMAIN_BASE` or detect automatically
- Hardcoding URLs will break in one environment or the other

**Widget Bundle Path**:
- Vite build outputs widget to `dist/widgets/portfolio.js`
- Workers Static Assets serves from `dist/` directory
- Widget HTML references `/widgets/portfolio.js` (relative path)

**CORS for Widget Assets**:
- Widget HTML and JS must allow ChatGPT origin
- Already handled by Workers Static Assets (serves to any origin)
- No additional CORS config needed for static files

**Content Security Policy**:
- ChatGPT iframe has strict CSP
- Inline scripts blocked (use external bundle)
- eval() blocked (don't use Function constructor)
- External fonts/images allowed

**Testing Widget Locally**:
- Create test page that mocks `window.openai`
- Inject fake toolOutput with sample projects
- Verify widget renders correctly before deploying

### Tasks

- [ ] Create .env.local with WORKER_DOMAIN_BASE=http://localhost:5173
- [ ] Update vite.config.ts to build widget bundle separately
- [ ] Configure Vite build to output to dist/widgets/
- [ ] Modify src/server/routes/mcp.ts to handle resources/list
- [ ] Implement resources/list: return portfolio.html resource
- [ ] Implement resources/read: return portfolio.html content
- [ ] Set mimeType: "text/html+skybridge" in resource response
- [ ] Modify src/server/tools/portfolio.ts to include widget_url
- [ ] Read WORKER_DOMAIN_BASE from environment
- [ ] Return _meta.widget_url and _meta.openai/outputTemplate
- [ ] Update public/widgets/portfolio.html to load bundle
- [ ] Build project: `pnpm build`
- [ ] Verify dist/widgets/portfolio.html exists
- [ ] Test MCP resources/list returns widget resource
- [ ] Test MCP show_portfolio includes widget_url in _meta
- [ ] Create test page to mock window.openai and verify widget renders

### Verification Criteria

- [ ] POST /api/mcp with resources/list returns portfolio.html resource
- [ ] Resource has mimeType: "text/html+skybridge"
- [ ] POST /api/mcp with resources/read returns full HTML content
- [ ] POST /api/mcp with show_portfolio includes widget_url in _meta
- [ ] widget_url matches environment (localhost or workers.dev)
- [ ] GET /widgets/portfolio.html serves widget HTML
- [ ] Widget bundle loads without 404 errors
- [ ] Test page with mocked window.openai renders widget correctly
- [ ] Widget displays projects from mocked toolOutput
- [ ] No CORS errors in console
- [ ] Build completes without errors: `pnpm build`

### Exit Criteria

MCP server registers widget as resource with correct MIME type. show_portfolio tool returns widget URL in _meta field. Widget HTML is served as static asset. Local testing confirms widget renders correctly with mocked ChatGPT environment. Ready for contact form integration.

---

## Phase 6: Contact Form

**Type**: UI + API
**Estimated**: 1.5 hours (~1.5 minutes human time)
**Files**: `src/client/components/ui/contact-form.tsx`, `src/server/tools/contact.ts` (modify), `src/lib/db/schema.ts` (modify - add Zod schemas), `src/client/widgets/PortfolioWidget.tsx` (modify), `wrangler.jsonc` (modify - add Email Routing)

### File Map

- `src/client/components/ui/contact-form.tsx` (estimated ~250 lines)
  - **Purpose**: Contact form with validation
  - **Key exports**: ContactForm component
  - **Dependencies**: React Hook Form, Zod, shadcn Form/Input/Button/Dialog
  - **Used by**: PortfolioWidget.tsx (inside ProjectDialog)

- `src/server/tools/contact.ts` (modify existing, add ~80 lines)
  - **Modifications**: Complete implementation with D1 insert and email sending
  - **Key changes**: Validate input, insert lead, send email via Email Routing

- `src/lib/db/schema.ts` (modify existing, add ~40 lines)
  - **Modifications**: Add Zod schemas for contact form validation
  - **Key exports**: insertLeadSchema, contactFormSchema

- `src/client/widgets/PortfolioWidget.tsx` (modify existing, add ~40 lines)
  - **Modifications**: Add ContactForm to ProjectDialog
  - **Key changes**: Handle "Contact About This Project" button click, call window.openai.callTool

- `wrangler.jsonc` (modify existing, add ~10 lines)
  - **Modifications**: Add Email Routing binding
  - **Key config**: send_email binding for worker

### Data Flow

```mermaid
sequenceDiagram
    participant U as User (Widget)
    participant W as PortfolioWidget
    participant C as ChatGPT
    participant API as Worker (/api/mcp)
    participant D as D1 Database
    participant E as Email Routing

    U->>W: Click "Contact About This Project"
    W->>W: Open ContactForm dialog
    U->>W: Fill form (name, email, phone, org, comment)
    W->>W: Validate with Zod
    W->>C: window.openai.callTool('contact_about_project', formData)
    C->>API: POST /api/mcp tools/call contact_about_project
    API->>API: Validate input server-side (Zod)
    API->>D: INSERT INTO leads (...)
    D->>API: Success
    API->>E: Send email notification to jeremy@jezweb.net
    E->>API: Email sent
    API->>C: Success response
    C->>W: Tool result
    W->>U: Show success message + close form
```

### Form Schema

**Contact Form Fields**:
```typescript
{
  project_id?: string;          // Optional (null for general inquiry)
  name: string;                 // Required, min 2 chars
  email: string;                // Required, valid email format
  phone?: string;               // Optional, valid phone format
  organisation?: string;        // Optional
  comment?: string;             // Optional, max 1000 chars
  projects_viewed: string[];    // Array of project IDs viewed in session
}
```

**Validation Rules**:
- `name`: Required, 2-100 characters
- `email`: Required, valid email format
- `phone`: Optional, but if provided must match regex: `/^\+?[\d\s()-]+$/`
- `organisation`: Optional, max 100 characters
- `comment`: Optional, max 1000 characters
- `projects_viewed`: Array of UUIDs (tracked by widget state)

### Email Notification Format

**To**: jeremy@jezweb.net
**From**: noreply@your-worker.dev (configured in Email Routing)
**Subject**: `New Portfolio Inquiry${project_id ? ` - ${project.title}` : ''}`

**Body**:
```
New contact form submission from ChatGPT Portfolio App

Name: {name}
Email: {email}
Phone: {phone || 'Not provided'}
Organisation: {organisation || 'Not provided'}

Project of Interest: {project?.title || 'General Inquiry'}
Project URL: {project?.project_url || 'N/A'}

Message:
{comment || 'No message provided'}

Projects Viewed:
- {projects_viewed.map(id => projects[id].title).join('\n- ')}

Submitted: {new Date().toLocaleString('en-AU', { timeZone: 'Australia/Sydney' })}
```

### Critical Dependencies

**External** (npm packages):
- `react-hook-form` - Form state management
- `@hookform/resolvers` - Zod integration
- `zod` - Schema validation

**Configuration**:
- `EMAIL_ROUTING_TO` environment variable: jeremy@jezweb.net
- Email Routing binding in wrangler.jsonc

**Cloudflare Bindings**:
- `DB` (D1 database) - Insert leads
- Email Routing - Send notifications (configured in Cloudflare dashboard)

### Gotchas & Known Issues

**Client-Side Validation Only Not Enough**:
- Always validate server-side too (user can bypass client validation)
- Use same Zod schema on client and server (import from shared lib)

**Projects Viewed Tracking**:
- Widget must track which projects user clicked on
- Store in component state: `const [viewedProjects, setViewedProjects] = useState<string[]>([])`
- Add project ID to array when ProjectDialog opens
- Send full array with contact form

**Email Routing Setup**:
- Must configure in Cloudflare dashboard first
- Verify domain ownership (add DNS records)
- Test emails go to spam initially (add SPF/DKIM records)
- Free tier: 1000 emails/month (sufficient for portfolio)

**Phone Number Validation**:
- Support international formats (+61, +1, etc)
- Don't enforce specific format (too restrictive)
- Simple regex check: starts with + optional, contains digits/spaces/parens/hyphens

**Form State After Submission**:
- Show success message in dialog
- Clear form fields
- Close dialog after 3 seconds
- Don't immediately close (user should see confirmation)

**Rate Limiting**:
- ChatGPT may rate-limit tool calls
- Add basic rate limiting server-side (1 submission per minute per email)
- Store in KV or in-memory (for simple MVP, in-memory is fine)

**Error Handling**:
- Email send failures should NOT fail the entire request
- Log email error but still save lead to D1
- Show success to user (you received their info even if email failed)

### Tasks

- [ ] Add Zod schemas to src/lib/db/schema.ts (contactFormSchema, insertLeadSchema)
- [ ] Create src/client/components/ui/contact-form.tsx
- [ ] Set up React Hook Form with Zod resolver
- [ ] Add form fields: name, email, phone, organisation, comment
- [ ] Implement client-side validation
- [ ] Add submit handler that calls window.openai.callTool
- [ ] Show loading state during submission
- [ ] Show success/error messages
- [ ] Modify src/client/widgets/PortfolioWidget.tsx
- [ ] Add state to track viewed projects: `useState<string[]>([])`
- [ ] Update ProjectDialog open handler to add project ID to viewedProjects
- [ ] Add ContactForm to ProjectDialog footer
- [ ] Pass viewedProjects to ContactForm
- [ ] Modify src/server/tools/contact.ts
- [ ] Implement server-side validation with Zod
- [ ] Generate UUID for lead ID
- [ ] Insert lead to D1 leads table
- [ ] Query project details if project_id provided
- [ ] Format email notification HTML
- [ ] Send email via Email Routing
- [ ] Handle email errors gracefully (log but don't fail)
- [ ] Return success response
- [ ] Configure Email Routing in Cloudflare dashboard
- [ ] Add email binding to wrangler.jsonc
- [ ] Test form submission end-to-end

### Verification Criteria

- [ ] Contact form renders in ProjectDialog
- [ ] All fields show correct labels and placeholders
- [ ] Required field validation works (name, email)
- [ ] Email format validation works (invalid email shows error)
- [ ] Phone validation accepts international formats
- [ ] Form submits successfully to contact_about_project tool
- [ ] Lead saves to D1 leads table with all fields
- [ ] projects_viewed array includes all clicked projects
- [ ] Email notification sends to jeremy@jezweb.net
- [ ] Email includes all form data and project context
- [ ] Success message shows after submission
- [ ] Form clears after successful submission
- [ ] Error message shows if submission fails
- [ ] Loading state prevents double submission
- [ ] Form works for both project-specific and general inquiries

### Exit Criteria

Contact form captures leads with name, email, phone, organisation, comment, and projects viewed. Form validates input on client and server. Submissions save to D1 and trigger email notifications. Success/error states provide user feedback. Ready for styling polish.

---

## Phase 7: Styling & Polish

**Type**: UI
**Estimated**: 1 hour (~1 minute human time)
**Files**: `src/index.css` (modify), `src/client/widgets/PortfolioWidget.tsx` (modify), `src/client/components/ui/project-card.tsx` (modify), `src/client/components/ui/project-dialog.tsx` (modify), `src/client/components/ui/contact-form.tsx` (modify)

### File Map

- `src/index.css` (modify existing, add ~50 lines)
  - **Modifications**: Add custom animations, widget-specific styles
  - **Key additions**: Carousel transitions, card hover effects, loading skeletons

- `src/client/widgets/PortfolioWidget.tsx` (modify existing, add ~40 lines)
  - **Modifications**: Add loading skeletons, error states, animations
  - **Key changes**: Smooth transitions, fade-in effects

- `src/client/components/ui/project-card.tsx` (modify existing, add ~30 lines)
  - **Modifications**: Add hover effects, image loading states, transitions
  - **Key changes**: Scale on hover, skeleton while image loads

- `src/client/components/ui/project-dialog.tsx` (modify existing, add ~25 lines)
  - **Modifications**: Improve layout, add transitions, better spacing
  - **Key changes**: Smooth dialog animation, better responsive layout

- `src/client/components/ui/contact-form.tsx` (modify existing, add ~20 lines)
  - **Modifications**: Improve form field styling, better error states
  - **Key changes**: Focus states, error animations, submit button loading

### Styling Checklist

**Theme Compliance**:
- [ ] Use semantic colors only (bg-background, bg-primary, text-foreground)
- [ ] Avoid raw colors (no bg-blue-500, text-purple-600)
- [ ] Test in both light and dark modes
- [ ] Ensure proper contrast ratios (WCAG AA minimum)

**Animations**:
- [ ] Carousel slide transitions (300ms ease-in-out)
- [ ] Card hover effects (scale 1.02, shadow increase)
- [ ] Dialog open/close animation (fade + scale)
- [ ] Form submit button loading spinner
- [ ] Success message fade-in
- [ ] Image lazy load fade-in

**Loading States**:
- [ ] Widget initial load: skeleton carousel
- [ ] Images: shimmer effect while loading
- [ ] Form submission: button spinner + disabled state
- [ ] Empty state: friendly message with icon

**Responsive Design**:
- [ ] Mobile (320px): Single card visible, swipe navigation
- [ ] Tablet (768px): Two cards visible
- [ ] Desktop (1024px+): Three cards visible
- [ ] Dialog: Full width on mobile, max-width on desktop

**Spacing & Layout**:
- [ ] Consistent padding (use Tailwind spacing scale: p-4, p-6, p-8)
- [ ] Proper card spacing in carousel (gap-4)
- [ ] Form field spacing (space-y-4)
- [ ] Dialog content padding (p-6)

**Typography**:
- [ ] Project titles: font-semibold text-xl
- [ ] Descriptions: text-sm text-muted-foreground
- [ ] Technology badges: text-xs font-medium
- [ ] Form labels: text-sm font-medium

**Images**:
- [ ] Aspect ratio: 16:9 for project images
- [ ] Object-fit: cover (crop to aspect ratio)
- [ ] Loading: lazy (only load visible images)
- [ ] Fallback: placeholder image or gradient if image_url null

### Critical Dependencies

**External** (CSS/Animation):
- Tailwind v4 animations (built-in)
- shadcn/ui component animations (built-in)

**Configuration**:
- None (uses existing Tailwind config)

### Gotchas & Known Issues

**Dark Mode Testing**:
- ChatGPT can switch theme mid-session
- Widget must react to theme changes (no manual refresh)
- Use Tailwind's `.dark` selector (auto-applied by ChatGPT)
- Test by toggling ChatGPT theme in settings

**Animation Performance**:
- Use `transform` and `opacity` for animations (GPU-accelerated)
- Avoid animating `width`, `height`, `margin` (causes reflow)
- Use `will-change` sparingly (only on elements that definitely animate)

**Image Optimization**:
- Large images slow down carousel
- Recommend: 800x450px max resolution (16:9 aspect ratio)
- Use WebP format for 30-50% size reduction
- Consider Cloudflare Images in future (automatic optimization)

**Loading Skeleton Flicker**:
- Don't show skeleton for < 200ms (causes flicker)
- Use `setTimeout` to delay skeleton appearance
- If data loads quickly, skip skeleton entirely

**Focus Management in Dialog**:
- Dialog should trap focus (built into shadcn Dialog)
- First focusable element should be close button or first form field
- Escape key should close dialog
- Focus should return to trigger button when closed

**Mobile Swipe Gesture**:
- Embla Carousel (shadcn Carousel engine) handles touch events
- Ensure swipe threshold is reasonable (not too sensitive)
- Test on actual mobile device (not just browser DevTools)

### Tasks

- [ ] Update src/index.css with custom animations
- [ ] Add carousel transition animations
- [ ] Add card hover scale + shadow effects
- [ ] Add dialog fade-in/out animation
- [ ] Update PortfolioWidget.tsx with loading skeleton
- [ ] Add fade-in animation when data loads
- [ ] Add empty state UI (no projects)
- [ ] Update project-card.tsx with hover effects
- [ ] Add image lazy loading with fade-in
- [ ] Add fallback for missing images
- [ ] Add technology badge styling (pills with icons)
- [ ] Update project-dialog.tsx layout
- [ ] Improve responsive layout (mobile vs desktop)
- [ ] Add smooth open/close transitions
- [ ] Update contact-form.tsx styling
- [ ] Improve focus states on form fields
- [ ] Add error message animations
- [ ] Add submit button loading spinner
- [ ] Test in ChatGPT light mode
- [ ] Test in ChatGPT dark mode
- [ ] Test responsive layout at 320px, 768px, 1024px
- [ ] Test on actual mobile device (iOS/Android)

### Verification Criteria

- [ ] Carousel slides smoothly between projects (no janky transitions)
- [ ] Cards scale slightly on hover (subtle, not excessive)
- [ ] Dialog animates in smoothly when opening
- [ ] Form fields have clear focus states (visible outline)
- [ ] Loading skeleton shows while initial data loads
- [ ] Images fade in smoothly as they load
- [ ] Empty state shows friendly message (not just blank screen)
- [ ] All text is readable in both light and dark modes
- [ ] Contrast ratios meet WCAG AA standards
- [ ] Layout is responsive (works well on mobile and desktop)
- [ ] Touch swipe works on mobile carousel
- [ ] No layout shift when images load (aspect ratio reserved)
- [ ] No console warnings about animations or styles

### Exit Criteria

Widget has professional styling with smooth animations, proper loading states, and responsive design. All components work correctly in both light and dark ChatGPT themes. No jarring transitions or layout shifts. Ready for production deployment.

---

## Phase 8: Content Hashing & Manifest

**Type**: Integration
**Estimated**: 30 minutes (~30 seconds human time)
**Files**: `scripts/build-widget.ts`, `scripts/generate-manifest.ts`, `package.json` (modify - add scripts), `src/server/routes/mcp.ts` (modify)

### File Map

- `scripts/build-widget.ts` (estimated ~100 lines)
  - **Purpose**: Custom build script for widget with content hashing
  - **Key exports**: buildWidget function
  - **Dependencies**: Node fs, crypto, child_process (run vite build)
  - **Generates**: dist/widgets/portfolio.[hash].html

- `scripts/generate-manifest.ts` (estimated ~80 lines)
  - **Purpose**: Generate manifest.json mapping widget names to hashed URLs
  - **Key exports**: generateManifest function
  - **Dependencies**: Node fs, path
  - **Generates**: dist/manifest.json

- `package.json` (modify existing, add ~5 lines)
  - **Modifications**: Add prebuild and postbuild scripts
  - **Key scripts**: `"prebuild": "node scripts/build-widget.ts"`, `"postbuild": "node scripts/generate-manifest.ts"`

- `src/server/routes/mcp.ts` (modify existing, add ~40 lines)
  - **Modifications**: Read manifest.json at runtime, serve correct hashed widget URL
  - **Key changes**: Replace hardcoded URLs with manifest lookups

### Data Flow

```mermaid
flowchart TB
    A[npm run build] --> B[prebuild: Run build-widget.ts]
    B --> C[Vite builds React widget bundle]
    C --> D[Hash widget HTML content]
    D --> E[Rename: portfolio.html → portfolio.abc123.html]
    E --> F[Main build: Vite builds entire app]
    F --> G[postbuild: Run generate-manifest.ts]
    G --> H[Scan dist/widgets/ for .html files]
    H --> I[Extract hashes from filenames]
    I --> J[Generate manifest.json mapping]
    J --> K[Deploy: wrangler deploy]
    K --> L[Worker reads manifest.json at runtime]
    L --> M[Return correct widget URL in MCP responses]
```

### Manifest Format

**dist/manifest.json**:
```json
{
  "version": "1.0.0",
  "generated": "2025-11-17T12:34:56.789Z",
  "widgets": {
    "portfolio": {
      "path": "/widgets/portfolio.abc123.html",
      "url": "https://your-worker.workers.dev/widgets/portfolio.abc123.html",
      "hash": "abc123",
      "size": 12345
    }
  }
}
```

**Usage in MCP server**:
```typescript
import manifest from './dist/manifest.json';

const widgetUrl = manifest.widgets.portfolio.url;
// Returns: https://your-worker.workers.dev/widgets/portfolio.abc123.html
```

### Content Hashing Algorithm

**Hash Generation**:
```typescript
import crypto from 'crypto';
import fs from 'fs';

function hashContent(content: string): string {
  return crypto.createHash('sha256')
    .update(content)
    .digest('hex')
    .substring(0, 8); // First 8 chars (e.g., "abc12345")
}

const htmlContent = fs.readFileSync('dist/widgets/portfolio.html', 'utf-8');
const hash = hashContent(htmlContent);
const hashedFilename = `portfolio.${hash}.html`;
```

### Critical Dependencies

**External** (Node built-ins):
- `fs` - File system operations
- `crypto` - SHA-256 hashing
- `path` - Path manipulation
- `child_process` - Run Vite build

**Configuration**:
- `WORKER_DOMAIN_BASE` environment variable (for manifest URLs)

### Gotchas & Known Issues

**Build Order Critical**:
- build-widget.ts MUST run BEFORE main Vite build
- generate-manifest.ts MUST run AFTER main Vite build
- Use package.json lifecycle scripts: prebuild, build, postbuild

**Manifest in Production Build**:
- manifest.json must be included in Worker bundle (not static assets)
- Add to Vite build config: `rollupOptions.input['manifest'] = './dist/manifest.json'`
- Or read manifest.json at build time and inline into Worker code

**Widget URL Environment**:
- Manifest URLs must match deployment environment
- Local dev: http://localhost:5173/widgets/portfolio.abc123.html
- Production: https://your-worker.workers.dev/widgets/portfolio.abc123.html
- Read WORKER_DOMAIN_BASE from environment in generate-manifest.ts

**Hash Stability**:
- Same content = same hash (deterministic)
- Even whitespace changes = new hash
- Minification changes = new hash (run minifier BEFORE hashing)

**Old Widget Cleanup**:
- Each deploy creates new hashed file
- Old files accumulate in dist/widgets/
- Add cleanup script to remove old hashes (keep last 3 versions)

**Manifest Caching**:
- ChatGPT caches widget URLs aggressively
- Hash change forces cache invalidation
- No manual cache clearing needed (hash is the cache key)

### Tasks

- [ ] Create scripts/build-widget.ts
- [ ] Implement hashContent function (SHA-256, first 8 chars)
- [ ] Read portfolio.html, hash content
- [ ] Rename to portfolio.[hash].html
- [ ] Create scripts/generate-manifest.ts
- [ ] Scan dist/widgets/ for .html files
- [ ] Extract hash from filename (regex: `portfolio\.([a-f0-9]+)\.html`)
- [ ] Read WORKER_DOMAIN_BASE from environment
- [ ] Generate manifest.json with widget paths and URLs
- [ ] Write manifest to dist/manifest.json
- [ ] Update package.json scripts
- [ ] Add `"prebuild": "tsx scripts/build-widget.ts"`
- [ ] Add `"postbuild": "tsx scripts/generate-manifest.ts"`
- [ ] Modify src/server/routes/mcp.ts
- [ ] Import manifest.json (or read at runtime)
- [ ] Replace hardcoded widget URLs with manifest lookups
- [ ] Test build: `pnpm build`
- [ ] Verify dist/widgets/portfolio.[hash].html exists
- [ ] Verify dist/manifest.json contains correct mapping
- [ ] Test MCP endpoint returns hashed URL

### Verification Criteria

- [ ] `pnpm build` runs without errors
- [ ] dist/widgets/portfolio.[hash].html generated (8-char hash)
- [ ] dist/manifest.json exists with correct structure
- [ ] Manifest contains widget path, URL, hash, size
- [ ] MCP resources/list returns hashed widget URL
- [ ] MCP show_portfolio returns hashed widget URL in _meta
- [ ] Widget URL changes when content changes (new hash)
- [ ] Widget URL stays same when content unchanged (stable hash)
- [ ] Local dev URL: http://localhost:5173/widgets/portfolio.[hash].html
- [ ] Production URL: https://your-worker.workers.dev/widgets/portfolio.[hash].html
- [ ] Old widget files cleaned up (only latest 3 versions kept)

### Exit Criteria

Build process generates content-hashed widget filenames. Manifest maps widget names to hashed URLs. MCP server reads manifest and returns correct URLs. Cache busting works automatically when widget content changes. Ready for deployment.

---

## Phase 9: Deployment

**Type**: Integration
**Estimated**: 30 minutes (~30 seconds human time)
**Files**: `wrangler.jsonc` (modify), `.env.production`, `README.md` (create)

### File Map

- `wrangler.jsonc` (modify existing, add ~15 lines)
  - **Modifications**: Add production environment config, update account_id
  - **Key changes**: Production D1 database_id, email routing config

- `.env.production` (create ~10 lines)
  - **Purpose**: Production environment variables
  - **Key variables**: WORKER_DOMAIN_BASE (production URL)

- `README.md` (create ~150 lines)
  - **Purpose**: Setup and deployment guide
  - **Sections**: Prerequisites, local dev, deployment, ChatGPT config

### Deployment Checklist

**Pre-Deployment**:
- [ ] Build locally succeeds: `pnpm build`
- [ ] All tests pass (manual verification of features)
- [ ] No console errors or warnings
- [ ] Database schema up to date
- [ ] Seed data ready for production

**Cloudflare Setup**:
- [ ] Wrangler logged in: `wrangler login`
- [ ] Account ID added to wrangler.jsonc
- [ ] Production D1 database created
- [ ] Database ID added to wrangler.jsonc (env.production)
- [ ] Email Routing configured in Cloudflare dashboard
- [ ] Domain verified (if using custom domain)

**Database Migration**:
- [ ] Production D1 database created: `wrangler d1 create chatgpt-portfolio-db-production`
- [ ] Migration run: `wrangler d1 execute chatgpt-portfolio-db-production --file=drizzle/0000_initial.sql`
- [ ] Seed data inserted: `wrangler d1 execute chatgpt-portfolio-db-production --file=scripts/seed-production.sql`
- [ ] Verify data: `wrangler d1 execute chatgpt-portfolio-db-production --command="SELECT * FROM projects"`

**Worker Deployment**:
- [ ] Build production bundle: `pnpm build`
- [ ] Deploy to Cloudflare: `wrangler deploy --env production`
- [ ] Note Worker URL: https://chatgpt-portfolio-app.[subdomain].workers.dev
- [ ] Test health endpoint: `curl https://[worker-url]/api/health`
- [ ] Test MCP endpoint: `curl -X POST https://[worker-url]/api/mcp -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'`

**ChatGPT Configuration**:
- [ ] Enable developer mode in ChatGPT settings
- [ ] Add connector: Settings → Beta → GPT Actions
- [ ] Enter MCP endpoint URL: https://[worker-url]/api/mcp
- [ ] Save connector
- [ ] Test in ChatGPT: "@portfolio-app show me your projects"

### Data Flow

```mermaid
graph TB
    A[Local dev complete] --> B[Create production D1 database]
    B --> C[Run production migrations]
    C --> D[Insert production seed data]
    D --> E[Update wrangler.jsonc with prod database_id]
    E --> F[Build production bundle: pnpm build]
    F --> G[Deploy to Cloudflare: wrangler deploy]
    G --> H[Note Worker URL]
    H --> I[Test MCP endpoint with curl]
    I --> J[Configure ChatGPT connector]
    J --> K[Test in ChatGPT conversation]
```

### Critical Dependencies

**Configuration**:
- `account_id` in wrangler.jsonc (from Cloudflare dashboard)
- Production D1 `database_id`
- `WORKER_DOMAIN_BASE` (production URL)

**Cloudflare Bindings**:
- D1 database (production)
- Email Routing (if configured)

### Gotchas & Known Issues

**First Deploy May Fail**:
- Wrangler creates Worker on first deploy
- May fail if account_id missing or incorrect
- Fix: Add account_id from Cloudflare dashboard → Workers → Account ID

**Database ID vs Name**:
- Database name: chatgpt-portfolio-db-production (human-readable)
- Database ID: abc123-def456-ghi789 (used in wrangler.jsonc)
- Don't confuse the two (deployment will fail)

**Environment Variables**:
- Secrets must be set via wrangler: `wrangler secret put SECRET_NAME`
- Don't commit secrets to wrangler.jsonc (use .env.production locally only)
- Production secrets: EMAIL_FROM, any API keys

**Worker URL Format**:
- Free tier: https://chatgpt-portfolio-app.[random-subdomain].workers.dev
- Paid tier: Can use custom domain
- Subdomain is auto-generated (can't choose it on free tier)

**CORS in Production**:
- Worker must allow https://chatgpt.com origin
- Check CORS headers in deployed Worker: `curl -I https://[worker-url]/api/mcp`

**Widget URL Must Match**:
- Manifest must use production Worker URL
- Update WORKER_DOMAIN_BASE before build: `export WORKER_DOMAIN_BASE=https://[worker-url]`
- Or set in .env.production and source before build

**ChatGPT Discovery**:
- Connector must be added to ChatGPT settings
- Use @mention to trigger: "@portfolio-app show projects"
- Discovery may take 1-2 minutes after adding connector

**Rate Limits**:
- Free tier: 100k requests/day
- Portfolio app should stay well under this
- Monitor usage in Cloudflare dashboard

### Tasks

- [ ] Log in to Wrangler: `wrangler login`
- [ ] Get account_id from Cloudflare dashboard
- [ ] Update wrangler.jsonc with account_id
- [ ] Create production D1 database: `wrangler d1 create chatgpt-portfolio-db-production`
- [ ] Copy database_id from output
- [ ] Update wrangler.jsonc env.production with database_id
- [ ] Create scripts/seed-production.sql with real portfolio projects
- [ ] Run production migration: `wrangler d1 execute chatgpt-portfolio-db-production --file=drizzle/0000_initial.sql`
- [ ] Run seed script: `wrangler d1 execute chatgpt-portfolio-db-production --file=scripts/seed-production.sql`
- [ ] Verify data: `wrangler d1 execute chatgpt-portfolio-db-production --command="SELECT * FROM projects"`
- [ ] Set WORKER_DOMAIN_BASE in .env.production
- [ ] Build production bundle: `pnpm build`
- [ ] Deploy to Cloudflare: `wrangler deploy --env production`
- [ ] Copy Worker URL from deploy output
- [ ] Test health endpoint: `curl https://[worker-url]/api/health`
- [ ] Test MCP tools/list: `curl -X POST https://[worker-url]/api/mcp -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'`
- [ ] Configure ChatGPT connector with Worker URL
- [ ] Test in ChatGPT: "@portfolio-app show me your work"
- [ ] Verify widget renders correctly in ChatGPT
- [ ] Test contact form end-to-end in ChatGPT

### Verification Criteria

- [ ] Wrangler deploy succeeds without errors
- [ ] Worker accessible at https://[worker-url]
- [ ] /api/health returns 200 with JSON
- [ ] /api/mcp tools/list returns tool array
- [ ] /widgets/portfolio.[hash].html serves widget
- [ ] Production D1 database has projects and leads tables
- [ ] Seed data visible in database (3-5 projects)
- [ ] ChatGPT connector configured with Worker URL
- [ ] ChatGPT discovers app via @mention
- [ ] Widget renders in ChatGPT iframe
- [ ] Contact form submits successfully
- [ ] Lead saves to production D1 database
- [ ] Email notification sends to jeremy@jezweb.net

### Exit Criteria

Worker is deployed to Cloudflare Workers in production. Production D1 database is migrated and seeded. ChatGPT connector is configured and tested. App works end-to-end in ChatGPT: tool discovery, widget rendering, contact form submission. Ready for production use.

---

## Phase 10: Documentation

**Type**: Documentation
**Estimated**: 30 minutes (~30 seconds human time)
**Files**: `README.md`, `docs/ARCHITECTURE.md`, `docs/DATABASE_SCHEMA.md`, `docs/API_ENDPOINTS.md`, `docs/DEPLOYMENT.md`

### File Map

- `README.md` (estimated ~200 lines)
  - **Purpose**: Project overview and quick start guide
  - **Sections**: Overview, features, tech stack, local dev, deployment, ChatGPT config

- `docs/ARCHITECTURE.md` (estimated ~250 lines)
  - **Purpose**: System architecture and design decisions
  - **Sections**: Overview diagram, data flow, component structure, MCP protocol

- `docs/DATABASE_SCHEMA.md` (generated in Phase 2, update ~30 lines)
  - **Purpose**: Database schema documentation
  - **Updates**: Add seed data examples, query patterns

- `docs/API_ENDPOINTS.md` (estimated ~150 lines)
  - **Purpose**: MCP tools documentation
  - **Sections**: show_portfolio, contact_about_project, request/response examples

- `docs/DEPLOYMENT.md` (estimated ~200 lines)
  - **Purpose**: Step-by-step deployment guide
  - **Sections**: Prerequisites, D1 setup, Worker deploy, ChatGPT config, troubleshooting

### Documentation Checklist

**README.md**:
- [ ] Project overview (what it does, why it exists)
- [ ] Features list (portfolio widget, contact form, MCP server)
- [ ] Tech stack (Cloudflare Workers, React, Hono, D1, Tailwind, shadcn)
- [ ] Prerequisites (Node.js, pnpm, Wrangler, Cloudflare account)
- [ ] Installation steps (`pnpm install`, database setup)
- [ ] Local development (`pnpm dev`)
- [ ] Build and deploy (`pnpm build`, `wrangler deploy`)
- [ ] ChatGPT configuration (add connector, test with @mention)
- [ ] Project structure (directory tree)
- [ ] License (MIT)

**ARCHITECTURE.md**:
- [ ] System overview diagram (Mermaid)
- [ ] Component breakdown (Worker, MCP server, Widget, D1)
- [ ] Data flow diagrams (tool call sequence, contact form submission)
- [ ] Widget rendering process (ChatGPT → MCP → Widget)
- [ ] Content hashing strategy
- [ ] CORS and security considerations
- [ ] Performance optimizations (static assets, D1 indexes)

**DATABASE_SCHEMA.md**:
- [ ] Already created in Phase 2
- [ ] Add seed data examples
- [ ] Add common query patterns
- [ ] Add migration workflow

**API_ENDPOINTS.md**:
- [ ] MCP protocol overview (JSON-RPC)
- [ ] tools/list endpoint documentation
- [ ] tools/call endpoint documentation
- [ ] show_portfolio tool (input schema, output format, example)
- [ ] contact_about_project tool (input schema, output format, example)
- [ ] resources/list and resources/read (widget serving)
- [ ] Error responses (JSON-RPC error format)

**DEPLOYMENT.md**:
- [ ] Prerequisites checklist (Wrangler installed, logged in, account setup)
- [ ] D1 database creation steps
- [ ] Migration execution (local and production)
- [ ] Seed data insertion
- [ ] wrangler.jsonc configuration
- [ ] Build process (`pnpm build`)
- [ ] Deploy process (`wrangler deploy`)
- [ ] ChatGPT connector setup (screenshots if possible)
- [ ] Testing checklist
- [ ] Troubleshooting common issues

### Critical Dependencies

**External**:
- None (documentation only)

**Configuration**:
- None (documentation only)

### Gotchas & Known Issues

**Documentation Staleness**:
- Docs can go out of date quickly
- Link docs to specific code locations (file:line references)
- Add "Last updated" dates to each doc
- Review docs with each major change

**Screenshots in DEPLOYMENT.md**:
- ChatGPT UI may change (screenshots become outdated)
- Use text descriptions as primary, screenshots as supplement
- Add "as of November 2025" notes to time-sensitive info

**Mermaid Diagrams**:
- Test diagrams render correctly in GitHub markdown
- Use simple diagrams (complex ones are hard to maintain)
- Provide text alternatives for screen readers

**Code Examples**:
- Use syntax highlighting (```typescript)
- Keep examples short and focused
- Link to actual code files when possible

### Tasks

- [ ] Create README.md with project overview
- [ ] Add features list and tech stack
- [ ] Document installation and local dev setup
- [ ] Add deployment instructions
- [ ] Add ChatGPT configuration guide
- [ ] Create docs/ARCHITECTURE.md
- [ ] Add system overview Mermaid diagram
- [ ] Document data flow for tool calls
- [ ] Document widget rendering process
- [ ] Explain content hashing strategy
- [ ] Update docs/DATABASE_SCHEMA.md
- [ ] Add seed data examples
- [ ] Add common query patterns
- [ ] Create docs/API_ENDPOINTS.md
- [ ] Document MCP protocol overview
- [ ] Document each tool with examples
- [ ] Add error response formats
- [ ] Create docs/DEPLOYMENT.md
- [ ] Write step-by-step deployment guide
- [ ] Add troubleshooting section
- [ ] Add screenshots for ChatGPT config (optional)
- [ ] Review all docs for accuracy
- [ ] Test all code examples
- [ ] Verify all links work

### Verification Criteria

- [ ] README.md renders correctly on GitHub
- [ ] All Mermaid diagrams render
- [ ] All code examples have syntax highlighting
- [ ] Installation steps can be followed by another developer
- [ ] Deployment guide successfully deploys from scratch
- [ ] ChatGPT configuration steps are clear and complete
- [ ] All internal links work (docs cross-references)
- [ ] No broken external links
- [ ] Documentation covers all major features
- [ ] Troubleshooting section addresses common issues

### Exit Criteria

All documentation is complete and accurate. README provides clear project overview and quick start. ARCHITECTURE explains system design. DATABASE_SCHEMA documents data model. API_ENDPOINTS details MCP tools. DEPLOYMENT provides step-by-step deployment guide. Another developer can clone, build, deploy, and configure ChatGPT using only the documentation.

---

## Summary

**Total Estimated Time**: 9 hours (~9 minutes human time with Claude Code)

**Phase Breakdown**:
- Infrastructure: 1.5 hours (Phases 1, 2)
- Backend: 1 hour (Phase 3)
- Frontend: 3 hours (Phases 4, 5)
- Features: 1.5 hours (Phase 6)
- Polish: 1 hour (Phase 7)
- Build/Deploy: 1 hour (Phases 8, 9)
- Documentation: 0.5 hours (Phase 10)

**Testing Strategy**: Inline per-phase verification (no separate testing phase)

**Deployment Strategy**: Deploy at Phase 9 after all features complete

**Context Management**: Phases sized to fit in single session with verification. Can checkpoint after any phase and resume.

---

## Notes

### Why This Approach Works

**Workers with Static Assets**:
- Only `/api/mcp` endpoint runs Worker (pay only for API calls)
- Widget served FREE as static HTML/JS (90% cost reduction)
- Global CDN distribution (fast worldwide)

**Content Hashing**:
- Automatic cache invalidation when widget updates
- No manual cache clearing needed
- ChatGPT always gets latest widget version

**Minimal Tooling**:
- Two core MCP tools (show_portfolio, contact_about_project)
- Simple widget (carousel + contact form)
- Expandable later (add more tools/widgets as needed)

**Database-First**:
- Real portfolio data in D1 (not hardcoded)
- Easy to add admin panel later
- Lead tracking from day one

### Future Enhancements

After completing all phases, consider:
- Admin panel for managing projects
- Analytics tracking (widget views, form submissions)
- More MCP tools (show_services, calculate_quote)
- Image optimization with Cloudflare Images
- Email auto-response to leads
- CRM integration (HubSpot, Pipedrive)
- Additional widgets (services, pricing, testimonials)

### Success Metrics

**Technical**:
- < 1 second widget load time
- < 100ms MCP API response time
- 100% uptime (Cloudflare Workers SLA)

**Business**:
- Lead capture rate (contact forms submitted / widget views)
- ChatGPT discovery rate (tools/list calls)
- Email deliverability (sent vs delivered)

**User Experience**:
- Widget renders correctly in ChatGPT light/dark themes
- Carousel is smooth and responsive
- Contact form has clear validation and feedback
