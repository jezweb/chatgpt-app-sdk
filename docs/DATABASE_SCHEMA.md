# Database Schema: ChatGPT Portfolio App

**Database**: Cloudflare D1 (SQLite at edge)
**Migrations**: Located in `drizzle/`
**ORM**: Drizzle ORM

---

## Overview

The database stores portfolio projects and lead inquiries. Simple relational model with optional foreign key from leads to projects.

**Entity Relationship**:
```
projects (1) ←──── (*) leads
             optional
```

---

## Tables

### `projects`

**Purpose**: Portfolio projects displayed in ChatGPT widget

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | TEXT | PRIMARY KEY | UUID v4 (generated with crypto.randomUUID()) |
| title | TEXT | NOT NULL | Project name (e.g., "Vite-Flare-Stack Starter Kit") |
| description | TEXT | NOT NULL | Brief description (2-3 sentences for carousel card) |
| long_description | TEXT | | Full project details (shown in dialog, optional) |
| category | TEXT | NOT NULL | Project type: "web-app", "ai-integration", "e-commerce", "hosting", "consulting" |
| image_url | TEXT | | Cloudflare R2 URL or external image (16:9 aspect ratio recommended) |
| project_url | TEXT | | Live demo, case study, or GitHub URL |
| technologies | TEXT | NOT NULL | JSON array of tech stack: ["React", "Cloudflare Workers", "D1"] |
| featured | INTEGER | DEFAULT 0 | Boolean: 1 = show in featured widget, 0 = normal |
| sort_order | INTEGER | DEFAULT 0 | Manual ordering (lower = shown first) |
| created_at | INTEGER | NOT NULL | Unix timestamp (milliseconds) |
| updated_at | INTEGER | NOT NULL | Unix timestamp (milliseconds) |

**Indexes**:
- `idx_projects_category` on `category` - For category filtering
- `idx_projects_featured` on `featured` - For featured projects query
- `idx_projects_sort_order` on `sort_order` - For manual ordering

**Example Row**:
```sql
INSERT INTO projects (id, title, description, long_description, category, image_url, project_url, technologies, featured, sort_order, created_at, updated_at) VALUES (
  'uuid-v4-string',
  'ChatGPT Portfolio App',
  'MCP-powered portfolio with interactive widget rendering in ChatGPT. Features project carousel, contact form, and lead tracking.',
  'Full-stack ChatGPT App built with Cloudflare Workers Static Assets, React 19, Hono, and D1. Demonstrates MCP protocol implementation, widget development, and real-time lead capture.',
  'ai-integration',
  'https://r2.jezweb.ai/portfolio/chatgpt-app.png',
  'https://github.com/jezweb/chatgpt-portfolio-app',
  '["React 19", "Cloudflare Workers", "D1", "Hono", "Tailwind v4", "shadcn/ui", "MCP"]',
  1,
  0,
  1700000000000,
  1700000000000
);
```

---

### `leads`

**Purpose**: Contact form submissions from ChatGPT widget

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | TEXT | PRIMARY KEY | UUID v4 |
| project_id | TEXT | | FOREIGN KEY to projects.id (nullable - general inquiry if null) |
| name | TEXT | NOT NULL | Contact name |
| email | TEXT | NOT NULL | Contact email (validated) |
| phone | TEXT | | Contact phone (optional, international format accepted) |
| organisation | TEXT | | Company/organization name (optional) |
| comment | TEXT | | Message from contact (optional) |
| projects_viewed | TEXT | | JSON array of project IDs viewed in widget session: ["uuid1", "uuid2"] |
| created_at | INTEGER | NOT NULL | Unix timestamp (milliseconds) |

**Indexes**:
- `idx_leads_created_at` on `created_at` - For recent leads query
- `idx_leads_project_id` on `project_id` - For project-specific leads query

**Example Row**:
```sql
INSERT INTO leads (id, project_id, name, email, phone, organisation, comment, projects_viewed, created_at) VALUES (
  'uuid-v4-string',
  'project-uuid',
  'Jane Smith',
  'jane@example.com',
  '+61 400 123 456',
  'Example Corp',
  'Interested in discussing a similar project for our company',
  '["project-uuid-1", "project-uuid-2", "project-uuid-3"]',
  1700000000000
);
```

---

## Relationships

### projects → leads (one-to-many, optional)

- One project can have many leads (people inquiring about it)
- A lead may reference a specific project via `project_id`, or be a general inquiry (`project_id = NULL`)
- No cascade delete (if project deleted, leads remain for historical tracking)

**Query for project-specific leads**:
```sql
SELECT l.* FROM leads l
JOIN projects p ON l.project_id = p.id
WHERE p.id = 'project-uuid'
ORDER BY l.created_at DESC;
```

**Query for general inquiries**:
```sql
SELECT * FROM leads
WHERE project_id IS NULL
ORDER BY created_at DESC;
```

---

## Migrations

### Migration 0000: Initial Schema

**File**: `drizzle/0000_initial.sql`
**Creates**: `projects` table, `leads` table, all indexes

```sql
-- Projects table
CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  long_description TEXT,
  category TEXT NOT NULL,
  image_url TEXT,
  project_url TEXT,
  technologies TEXT NOT NULL,
  featured INTEGER DEFAULT 0,
  sort_order INTEGER DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

-- Indexes for projects
CREATE INDEX idx_projects_category ON projects(category);
CREATE INDEX idx_projects_featured ON projects(featured);
CREATE INDEX idx_projects_sort_order ON projects(sort_order);

-- Leads table
CREATE TABLE leads (
  id TEXT PRIMARY KEY,
  project_id TEXT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  organisation TEXT,
  comment TEXT,
  projects_viewed TEXT,
  created_at INTEGER NOT NULL,
  FOREIGN KEY (project_id) REFERENCES projects(id)
);

-- Indexes for leads
CREATE INDEX idx_leads_created_at ON leads(created_at);
CREATE INDEX idx_leads_project_id ON leads(project_id);
```

**Run locally**:
```bash
wrangler d1 execute chatgpt-portfolio-db --local --file=drizzle/0000_initial.sql
```

**Run in production**:
```bash
wrangler d1 execute chatgpt-portfolio-db --file=drizzle/0000_initial.sql
```

---

## Seed Data

### Development Seed

For local testing, seed with realistic Jezweb projects:

**File**: `scripts/seed-dev.sql`

```sql
-- Featured web app project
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

-- AI integration project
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

-- E-commerce / WordPress project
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
```

**Run seed**:
```bash
wrangler d1 execute chatgpt-portfolio-db --local --file=scripts/seed-dev.sql
```

### Production Seed

For production, replace with actual Jezweb portfolio projects. Same structure, real data.

---

## Common Queries

### Get Featured Projects (for show_portfolio MCP tool)

```sql
SELECT * FROM projects
WHERE featured = 1
ORDER BY sort_order ASC, created_at DESC;
```

**Drizzle ORM**:
```typescript
import { eq, desc, asc } from 'drizzle-orm';
import { projectsTable } from './schema';

const featuredProjects = await db
  .select()
  .from(projectsTable)
  .where(eq(projectsTable.featured, 1))
  .orderBy(asc(projectsTable.sort_order), desc(projectsTable.created_at));
```

### Get Projects by Category

```sql
SELECT * FROM projects
WHERE category = 'ai-integration'
ORDER BY sort_order ASC, created_at DESC;
```

**Drizzle ORM**:
```typescript
const aiProjects = await db
  .select()
  .from(projectsTable)
  .where(eq(projectsTable.category, 'ai-integration'))
  .orderBy(asc(projectsTable.sort_order), desc(projectsTable.created_at));
```

### Insert Lead (from contact form)

```sql
INSERT INTO leads (id, project_id, name, email, phone, organisation, comment, projects_viewed, created_at)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);
```

**Drizzle ORM**:
```typescript
import { leadsTable } from './schema';

await db.insert(leadsTable).values({
  id: crypto.randomUUID(),
  project_id: formData.project_id || null,
  name: formData.name,
  email: formData.email,
  phone: formData.phone || null,
  organisation: formData.organisation || null,
  comment: formData.comment || null,
  projects_viewed: JSON.stringify(formData.projects_viewed),
  created_at: Date.now()
});
```

### Get Recent Leads (last 30 days)

```sql
SELECT l.*, p.title as project_title
FROM leads l
LEFT JOIN projects p ON l.project_id = p.id
WHERE l.created_at >= ?
ORDER BY l.created_at DESC;
```

**Drizzle ORM**:
```typescript
import { gte } from 'drizzle-orm';

const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);

const recentLeads = await db
  .select({
    lead: leadsTable,
    projectTitle: projectsTable.title
  })
  .from(leadsTable)
  .leftJoin(projectsTable, eq(leadsTable.project_id, projectsTable.id))
  .where(gte(leadsTable.created_at, thirtyDaysAgo))
  .orderBy(desc(leadsTable.created_at));
```

---

## Drizzle Schema Definition

**File**: `src/lib/db/schema.ts`

```typescript
import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core';
import { createInsertSchema, createSelectSchema } from 'drizzle-zod';
import { z } from 'zod';

// Projects table
export const projectsTable = sqliteTable('projects', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  long_description: text('long_description'),
  category: text('category').notNull(),
  image_url: text('image_url'),
  project_url: text('project_url'),
  technologies: text('technologies').notNull(), // JSON array
  featured: integer('featured').default(0),
  sort_order: integer('sort_order').default(0),
  created_at: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  updated_at: integer('updated_at', { mode: 'timestamp_ms' }).notNull()
}, (table) => ({
  categoryIdx: index('idx_projects_category').on(table.category),
  featuredIdx: index('idx_projects_featured').on(table.featured),
  sortOrderIdx: index('idx_projects_sort_order').on(table.sort_order)
}));

// Leads table
export const leadsTable = sqliteTable('leads', {
  id: text('id').primaryKey(),
  project_id: text('project_id').references(() => projectsTable.id),
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone'),
  organisation: text('organisation'),
  comment: text('comment'),
  projects_viewed: text('projects_viewed'), // JSON array
  created_at: integer('created_at', { mode: 'timestamp_ms' }).notNull()
}, (table) => ({
  createdAtIdx: index('idx_leads_created_at').on(table.created_at),
  projectIdIdx: index('idx_leads_project_id').on(table.project_id)
}));

// Zod schemas for validation
export const insertProjectSchema = createInsertSchema(projectsTable, {
  technologies: z.string().refine(
    (val) => {
      try {
        const arr = JSON.parse(val);
        return Array.isArray(arr) && arr.every(item => typeof item === 'string');
      } catch {
        return false;
      }
    },
    { message: 'technologies must be a JSON array of strings' }
  )
});

export const selectProjectSchema = createSelectSchema(projectsTable);

export const insertLeadSchema = createInsertSchema(leadsTable, {
  email: z.string().email('Invalid email format'),
  phone: z.string().regex(/^\+?[\d\s()-]+$/, 'Invalid phone format').optional(),
  projects_viewed: z.string().refine(
    (val) => {
      try {
        const arr = JSON.parse(val);
        return Array.isArray(arr) && arr.every(item => typeof item === 'string');
      } catch {
        return false;
      }
    },
    { message: 'projects_viewed must be a JSON array of strings' }
  ).optional()
});

export const selectLeadSchema = createSelectSchema(leadsTable);

// Contact form schema (client-side)
export const contactFormSchema = z.object({
  project_id: z.string().uuid().optional(),
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().email('Invalid email address'),
  phone: z.string().regex(/^\+?[\d\s()-]+$/, 'Invalid phone number format').optional().or(z.literal('')),
  organisation: z.string().max(100).optional().or(z.literal('')),
  comment: z.string().max(1000).optional().or(z.literal('')),
  projects_viewed: z.array(z.string().uuid())
});

export type Project = typeof projectsTable.$inferSelect;
export type NewProject = typeof projectsTable.$inferInsert;
export type Lead = typeof leadsTable.$inferSelect;
export type NewLead = typeof leadsTable.$inferInsert;
export type ContactFormData = z.infer<typeof contactFormSchema>;
```

---

## Migration Workflow

### Generate Migration

After modifying schema.ts:

```bash
pnpm db:generate
```

Generates migration file in `drizzle/` directory.

### Run Migration (Local)

```bash
pnpm db:migrate:local
```

Runs migration against local D1 database.

### Run Migration (Production)

```bash
pnpm db:migrate:production
```

Runs migration against production D1 database.

### Rollback (Manual)

D1 doesn't support automated rollbacks. To rollback:

1. Create new migration with reverse changes
2. Run new migration

**Example**:
```sql
-- Rollback: Drop column added in previous migration
ALTER TABLE projects DROP COLUMN new_column;
```

---

## Performance Considerations

### Indexes

All frequently-queried columns have indexes:
- `projects.category` - For category filtering
- `projects.featured` - For featured projects query
- `projects.sort_order` - For manual ordering
- `leads.created_at` - For recent leads query
- `leads.project_id` - For project-specific leads

### Query Optimization

**Use indexes**:
```sql
-- Good (uses idx_projects_featured)
SELECT * FROM projects WHERE featured = 1;

-- Bad (full table scan)
SELECT * FROM projects WHERE description LIKE '%keyword%';
```

**Limit results**:
```sql
-- Always use LIMIT for pagination
SELECT * FROM leads ORDER BY created_at DESC LIMIT 50 OFFSET 0;
```

**Avoid N+1 queries**:
```sql
-- Bad (N+1 query)
SELECT * FROM projects; -- Then query leads for each project

-- Good (JOIN)
SELECT p.*, COUNT(l.id) as lead_count
FROM projects p
LEFT JOIN leads l ON l.project_id = p.id
GROUP BY p.id;
```

---

## Backup & Recovery

### Manual Backup (Local)

```bash
wrangler d1 execute chatgpt-portfolio-db --local --command=".dump" > backup-local.sql
```

### Manual Backup (Production)

```bash
wrangler d1 execute chatgpt-portfolio-db --command=".dump" > backup-prod-$(date +%Y%m%d).sql
```

### Restore from Backup

```bash
wrangler d1 execute chatgpt-portfolio-db --file=backup-prod-20251117.sql
```

### Automated Backups

Consider setting up automated backups:
- Daily cron job to export D1 to R2
- Keep last 30 days of backups
- Use Cloudflare Workers Cron Triggers

---

## Security Considerations

### SQL Injection Prevention

Always use parameterized queries with Drizzle ORM:

```typescript
// Safe (parameterized)
await db.select().from(projectsTable).where(eq(projectsTable.id, userInput));

// Unsafe (string concatenation - NEVER do this)
await db.execute(`SELECT * FROM projects WHERE id = '${userInput}'`);
```

### Data Validation

Validate all input before inserting:

```typescript
// Use Zod schemas
const validatedData = contactFormSchema.parse(formData);

// Drizzle also validates against schema
await db.insert(leadsTable).values(validatedData);
```

### PII Protection

- Email, phone, organisation are PII
- Don't log leads table data
- Consider encryption for phone numbers in future
- GDPR compliance: Allow lead deletion on request

---

## Future Enhancements

### Admin Panel Tables

If adding admin panel later:

```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT DEFAULT 'admin',
  created_at INTEGER NOT NULL
);

CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### Analytics Tables

If adding analytics later:

```sql
CREATE TABLE widget_views (
  id TEXT PRIMARY KEY,
  project_id TEXT,
  viewed_at INTEGER NOT NULL,
  session_id TEXT,
  FOREIGN KEY (project_id) REFERENCES projects(id)
);

CREATE INDEX idx_widget_views_project_id ON widget_views(project_id);
CREATE INDEX idx_widget_views_viewed_at ON widget_views(viewed_at);
```

### Tags/Categories Refinement

If projects need multiple tags:

```sql
CREATE TABLE tags (
  id TEXT PRIMARY KEY,
  name TEXT UNIQUE NOT NULL
);

CREATE TABLE project_tags (
  project_id TEXT NOT NULL,
  tag_id TEXT NOT NULL,
  PRIMARY KEY (project_id, tag_id),
  FOREIGN KEY (project_id) REFERENCES projects(id),
  FOREIGN KEY (tag_id) REFERENCES tags(id)
);
```

---

**Last Updated**: November 2025
