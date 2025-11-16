-- Development Seed Data for ChatGPT Portfolio App
-- Real Jezweb projects for demonstration

-- Featured web app project (Vite-Flare-Stack)
INSERT INTO projects VALUES (
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  'Vite-Flare-Stack Starter Kit',
  'Production-ready full-stack starter using Cloudflare Workers with Static Assets, Vite, Hono, and React. Includes auth, D1 database, and Drizzle ORM.',
  'A comprehensive starter kit for building modern web applications on Cloudflare''s edge platform. Features include authentication with better-auth, D1 SQLite database with Drizzle ORM, Tailwind v4 styling with shadcn/ui components, and TanStack Query for data management. Demonstrates Workers with Static Assets pattern for cost-effective hosting (static assets served free, only API routes invoke Worker).',
  'web-app',
  'https://www.jezweb.com.au/wp-content/uploads/2021/11/cloudflare-workers-logo.png',
  'https://github.com/jezweb/vite-flare-stack',
  '["React 19", "Vite 7", "Hono 4", "Cloudflare Workers", "D1", "Drizzle ORM", "Tailwind v4", "shadcn/ui"]',
  1,
  0,
  1700000000000,
  1700000000000
);

-- AI integration project (Spell Checker MCP)
INSERT INTO projects VALUES (
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
  'Spell Checker MCP Server',
  'Multi-language spell checking and AI-powered grammar correction for MCP clients. Supports 53 languages with automatic detection.',
  'MCP server deployed on Cloudflare Workers providing real-time spell checking and grammar correction. Uses nspell dictionaries for 53 languages, automatic language detection with franc-min, and DeepSeek R1 via Workers AI for context-aware grammar checking. Includes three modes: spelling only, grammar only, or both. All corrected documents saved to R2 with 30-day auto-delete.',
  'ai-integration',
  'https://www.jezweb.com.au/wp-content/uploads/2024/03/ai-spell-checker.png',
  'https://spellcheck.mcp.jezweb.ai',
  '["Cloudflare Workers", "Workers AI", "R2", "MCP", "Hono", "nspell", "DeepSeek R1"]',
  1,
  1,
  1700000001000,
  1700000001000
);

-- WordPress / E-commerce project
INSERT INTO projects VALUES (
  'cccccccc-cccc-cccc-cccc-cccccccccccc',
  'WordPress Hosting & Optimization',
  'Managed WordPress hosting with performance optimization, security hardening, and ongoing maintenance for Australian SMEs.',
  'Comprehensive WordPress hosting and optimization service for small and medium businesses. Includes Cloudflare CDN integration, R2 object storage for media, automated backups, security monitoring, plugin updates, and performance tuning. Average 90+ PageSpeed score and 99.9% uptime. Clients include local retailers, professional services, and community organizations.',
  'hosting',
  'https://www.jezweb.com.au/wp-content/uploads/2020/05/wordpress-logo.png',
  'https://www.jezweb.com.au/wordpress-hosting/',
  '["WordPress", "Cloudflare", "R2", "MySQL", "PHP", "WooCommerce"]',
  0,
  2,
  1700000002000,
  1700000002000
);

-- Consulting project
INSERT INTO projects VALUES (
  'dddddddd-dddd-dddd-dddd-dddddddddddd',
  'AI Integration Consulting',
  'Strategic AI integration consulting for businesses looking to leverage AI agents, automation, and LLM-powered features.',
  'Help businesses identify AI opportunities, select appropriate tools (OpenAI, Claude, Gemini, Cloudflare AI), design agent architectures, and implement production-ready AI features. Specialties include MCP server development, RAG implementations, workflow automation with Cloudflare Workflows, and cost-effective edge AI with Workers AI. Projects range from chatbots and document processing to custom AI agents and multi-model workflows.',
  'consulting',
  'https://www.jezweb.com.au/wp-content/uploads/2024/11/ai-consulting.png',
  'https://www.jezweb.com.au/ai-integration/',
  '["OpenAI", "Claude", "Gemini", "Cloudflare AI", "MCP", "RAG", "Workflows"]',
  0,
  3,
  1700000003000,
  1700000003000
);

-- Sample lead (general inquiry)
INSERT INTO leads VALUES (
  'lead-1111-1111-1111-111111111111',
  NULL,
  'Test User',
  'test@example.com',
  '+61 400 000 000',
  'Test Corp',
  'Just testing the contact form during development',
  '["aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa", "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb"]',
  1700000004000
);
