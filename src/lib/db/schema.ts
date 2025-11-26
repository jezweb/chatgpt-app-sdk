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

// Leads table (no FK to projects - we use WordPress IDs which aren't in local DB)
export const leadsTable = sqliteTable('leads', {
  id: text('id').primaryKey(),
  project_id: text('project_id'), // WordPress post ID or null for general inquiry
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone'),
  organisation: text('organisation'),
  comment: text('comment'),
  projects_viewed: text('projects_viewed'), // JSON array of WordPress post IDs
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
  project_id: z.string().optional(),
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().email('Invalid email address'),
  phone: z.string().regex(/^\+?[\d\s()-]+$/, 'Invalid phone number format').optional().or(z.literal('')),
  organisation: z.string().max(100).optional().or(z.literal('')),
  comment: z.string().max(1000).optional().or(z.literal('')),
  projects_viewed: z.array(z.string())
});

// TypeScript types
export type Project = typeof projectsTable.$inferSelect;
export type NewProject = typeof projectsTable.$inferInsert;
export type Lead = typeof leadsTable.$inferSelect;
export type NewLead = typeof leadsTable.$inferInsert;
export type ContactFormData = z.infer<typeof contactFormSchema>;
