# ChatGPT Portfolio App

> MCP-powered portfolio with interactive widgets rendered in ChatGPT

A full-stack ChatGPT App built with Cloudflare Workers, React, and the Model Context Protocol (MCP). Features an interactive portfolio carousel widget that displays projects directly within ChatGPT conversations, plus a contact form for lead capture.

## Features

- **MCP Server**: JSON-RPC 2.0 protocol implementation for ChatGPT integration
- **Interactive Widgets**: React-based portfolio carousel rendered in ChatGPT
- **Portfolio Management**: Browse featured projects by category (web apps, AI integrations, consulting, etc.)
- **Contact Form**: Lead capture with D1 database storage
- **Edge-First Architecture**: Built on Cloudflare Workers with Static Assets for global performance
- **Type-Safe**: Full TypeScript implementation with Zod validation

## Tech Stack

- **Runtime**: Cloudflare Workers with Static Assets
- **Frontend**: React 19 + Vite 7 + Tailwind v4 + shadcn/ui
- **Backend**: Hono 4 web framework
- **Database**: Cloudflare D1 (SQLite at edge) with Drizzle ORM
- **Protocol**: Model Context Protocol (MCP) for ChatGPT integration
- **Validation**: Zod schemas for runtime type safety

## Installation

### Prerequisites

- Node.js 18+ and pnpm
- Cloudflare account (free tier works)
- Wrangler CLI (`npm install -g wrangler`)

### Setup

1. Clone the repository:
```bash
git clone https://github.com/jezweb/chatgpt-app-sdk.git
cd chatgpt-app-sdk
```

2. Install dependencies:
```bash
pnpm install
```

3. Create D1 database:
```bash
npx wrangler d1 create chatgpt-portfolio-db
```

4. Update `wrangler.jsonc` with your database ID (from previous command output)

5. Run migrations:
```bash
pnpm db:migrate:local
```

6. Seed development data:
```bash
npx wrangler d1 execute chatgpt-portfolio-db --local --file=./scripts/seed-dev.sql
```

7. Start development server:
```bash
pnpm dev
```

The app will be available at `http://localhost:5174`

## Usage

### Development

```bash
# Start dev server (Vite + Worker on single port)
pnpm dev

# Type checking
pnpm type-check

# Build for production
pnpm build

# Deploy to Cloudflare
pnpm deploy
```

### MCP Endpoints

The app exposes MCP tools at `/api/mcp`:

**tools/list** - List available tools:
```bash
curl -X POST http://localhost:5174/api/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc": "2.0", "id": 1, "method": "tools/list", "params": {}}'
```

**show_portfolio** - Display portfolio projects:
```bash
curl -X POST http://localhost:5174/api/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 2,
    "method": "tools/call",
    "params": {
      "name": "show_portfolio",
      "arguments": {"category": "ai-integration"}
    }
  }'
```

**contact_about_project** - Submit contact inquiry:
```bash
curl -X POST http://localhost:5174/api/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 3,
    "method": "tools/call",
    "params": {
      "name": "contact_about_project",
      "arguments": {
        "name": "Your Name",
        "email": "you@example.com",
        "projects_viewed": ["project-uuid-1", "project-uuid-2"]
      }
    }
  }'
```

## Project Structure

```
chatgpt-app-sdk/
├── src/
│   ├── client/          # React frontend
│   │   ├── components/  # UI components (shadcn/ui)
│   │   ├── App.tsx      # Root component
│   │   └── main.tsx     # Entry point
│   ├── server/          # Hono backend
│   │   ├── routes/      # API routes
│   │   ├── tools/       # MCP tool implementations
│   │   └── index.ts     # Server entry
│   └── lib/
│       ├── mcp/         # MCP protocol implementation
│       └── db/          # Database schema (Drizzle)
├── drizzle/             # Database migrations
├── scripts/             # Seed data and utilities
├── docs/                # Planning and architecture docs
├── wrangler.jsonc       # Cloudflare Workers config
└── vite.config.ts       # Vite + Cloudflare plugin config
```

## Database Schema

- **projects**: Portfolio projects with categories, tech stacks, and metadata
- **leads**: Contact form submissions with project references

See `docs/DATABASE_SCHEMA.md` for full schema details.

## Deployment

### Cloudflare Workers

1. Login to Cloudflare:
```bash
pnpm cf:login
```

2. Create production D1 database:
```bash
npx wrangler d1 create chatgpt-portfolio-db --env production
```

3. Run migrations on production:
```bash
pnpm db:migrate:production
```

4. Deploy:
```bash
pnpm deploy:production
```

The app will be deployed to `https://chatgpt-portfolio-app.workers.dev` (or your custom domain).

## Development Workflow

This project uses a phased development approach tracked in `SESSION.md`:

- **Phase 1**: Project Setup ✅
- **Phase 2**: Database Setup ✅
- **Phase 3**: MCP Server Implementation ✅
- **Phase 4**: Portfolio Widget (in progress)
- **Phase 5**: Widget-MCP Integration
- **Phase 6**: Contact Form
- **Phase 7**: Styling & Polish
- **Phase 8**: Content Hashing & Manifest
- **Phase 9**: Deployment
- **Phase 10**: Documentation

See `docs/IMPLEMENTATION_PHASES.md` for detailed phase breakdown.

## Architecture

Built using the **Workers with Static Assets** pattern:

- Static assets (HTML, CSS, JS) served FREE from Cloudflare's global CDN
- Only `/api/*` routes invoke the Worker (billed execution)
- Single port development with `@cloudflare/vite-plugin`
- React SPA + Hono API on unified infrastructure

See `docs/ARCHITECTURE.md` for architecture details.

## Contributing

Contributions are welcome! This project demonstrates:

- Modern Cloudflare Workers development
- MCP protocol implementation for ChatGPT
- Edge-first full-stack TypeScript
- D1 database with Drizzle ORM

Feel free to use this as a template for your own ChatGPT Apps.

## License

MIT License - see [LICENSE](LICENSE) file for details.

## Author

**Jeremy Dawes** (Jezweb)
- Website: https://www.jezweb.com.au
- Email: jeremy@jezweb.net
- GitHub: [@jezweb](https://github.com/jezweb)

## Acknowledgments

- Built with [Claude Code](https://claude.com/claude-code) AI assistant
- Cloudflare Workers platform
- Model Context Protocol (MCP) specification

---

**Status**: Phase 3 complete (MCP Server) - Portfolio widget in development

For questions or issues, please open an issue on GitHub.
