# Quick Start Guide - ChatGPT App SDK

## What You Have Working! 🎉

You now have a fully functional ChatGPT App using the Model Context Protocol (MCP)! Here's what's running:

### Your MCP Server
- **Server URL**: http://localhost:8787
- **MCP Endpoint**: http://localhost:8787/api/mcp
- **Status**: ✅ Running (in the background)

### Available Tools

Your app has 2 working MCP tools:

1. **show_portfolio** - Display interactive portfolio projects
   - Filter by category: web-app, ai-integration, e-commerce, hosting, consulting
   - Returns project details with tech stack, descriptions, and links
   - Includes widget URL for ChatGPT rendering

2. **contact_about_project** - Submit contact inquiries
   - Captures name, email, phone, organization, and message
   - Stores leads in D1 database
   - Tracks which projects were viewed

## How to Test It

### Quick Test
Run the included test script:
```bash
./test-mcp.sh
```

### Manual Testing

**List all available tools:**
```bash
curl -X POST http://localhost:8787/api/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc": "2.0", "id": 1, "method": "tools/list", "params": {}}'
```

**Show all portfolio projects:**
```bash
curl -X POST http://localhost:8787/api/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc": "2.0", "id": 2, "method": "tools/call", "params": {"name": "show_portfolio", "arguments": {}}}'
```

**Filter by category:**
```bash
curl -X POST http://localhost:8787/api/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {"name": "show_portfolio", "arguments": {"category": "ai-integration"}}}'
```

**Submit a contact form:**
```bash
curl -X POST http://localhost:8787/api/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 4,
    "method": "tools/call",
    "params": {
      "name": "contact_about_project",
      "arguments": {
        "name": "Your Name",
        "email": "your@email.com",
        "comment": "Your message here",
        "projects_viewed": []
      }
    }
  }'
```

## What's in the Database

The local D1 database has been seeded with sample projects including:
- Spell Checker MCP Server (AI Integration)
- Other portfolio projects

You can view the data using:
```bash
npx wrangler d1 execute chatgpt-portfolio-db --local --command="SELECT * FROM projects"
```

## Project Structure

```
chatgpt-app-sdk/
├── src/
│   ├── server/          # Hono backend with MCP routes
│   │   ├── routes/
│   │   │   └── mcp.ts   # MCP endpoint handler
│   │   └── tools/       # MCP tool implementations
│   ├── lib/
│   │   └── mcp/         # MCP protocol implementation
│   │       ├── server.ts  # Main MCP server logic
│   │       └── types.ts   # Type definitions
│   └── client/          # React frontend (for widgets)
├── drizzle/             # Database migrations
├── scripts/             # Seed data
└── test-mcp.sh          # Test script (NEW!)
```

## Next Steps

Now that you have a working MCP server, you can:

1. **Add More Tools**: Create new tools in `src/server/tools/`
2. **Customize Projects**: Update the seed data in `scripts/seed-dev.sql`
3. **Build Widgets**: Create React components in `src/client/`
4. **Deploy**: Use `pnpm deploy` to publish to Cloudflare Workers

## Key Files to Explore

- `src/lib/mcp/server.ts` - Core MCP protocol implementation
- `src/server/tools/portfolio.ts` - Portfolio tool implementation
- `src/server/tools/contact.ts` - Contact form tool
- `src/lib/db/schema.ts` - Database schema

## Stop the Server

The server is running in the background. To stop it:
```bash
# Find the process
ps aux | grep wrangler

# Kill it
pkill -f wrangler
```

Or just close your terminal session.

## Troubleshooting

**Server not responding?**
- Check if it's still running: `curl http://localhost:8787/api/mcp`
- Restart: `pkill -f wrangler && pnpm preview`

**Database issues?**
- Rebuild: `pnpm db:migrate:local`
- Re-seed: `npx wrangler d1 execute chatgpt-portfolio-db --local --file=./scripts/seed-dev.sql`

## Learn More

- [MCP Documentation](https://modelcontextprotocol.org/)
- [Cloudflare Workers](https://developers.cloudflare.com/workers/)
- [Hono Framework](https://hono.dev/)

---

**You did it!** You have a working ChatGPT App SDK implementation! 🚀
