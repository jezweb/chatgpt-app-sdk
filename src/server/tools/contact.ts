/**
 * MCP Tool: contact_about_project
 * Submit a contact inquiry about a specific project or general inquiry
 */

import { drizzle } from 'drizzle-orm/d1';
import { eq } from 'drizzle-orm';
import { leadsTable, projectsTable, contactFormSchema } from '@/lib/db/schema';
import type { ToolImplementation, ToolCallResult, ToolContext } from '@/lib/mcp/types';

/**
 * Generate UUID v4
 */
function generateUuid(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Tool metadata for tools/list
 */
const metadata = {
  name: 'contact_about_project',
  description:
    'Submit a contact inquiry about a specific project or general inquiry. Captures name, email, phone, organization, and message.',
  inputSchema: {
    type: 'object' as const,
    properties: {
      project_id: {
        type: 'string',
        description: 'Optional: UUID of specific project (null for general inquiry)',
      },
      name: {
        type: 'string',
        description: 'Contact name (required, 2-100 characters)',
      },
      email: {
        type: 'string',
        description: 'Contact email (required, valid format)',
      },
      phone: {
        type: 'string',
        description: 'Contact phone (optional, international format accepted)',
      },
      organisation: {
        type: 'string',
        description: 'Organization name (optional)',
      },
      comment: {
        type: 'string',
        description: 'Message (optional, max 1000 characters)',
      },
      projects_viewed: {
        type: 'array',
        items: { type: 'string' },
        description: 'Array of project UUIDs viewed in session',
      },
    },
    required: ['name', 'email', 'projects_viewed'],
  },
};

/**
 * Tool execution logic
 */
async function execute(
  args: Record<string, unknown>,
  context: ToolContext
): Promise<ToolCallResult> {
  // Validate input with Zod schema
  const validated = contactFormSchema.parse(args);

  // Initialize Drizzle ORM
  const db = drizzle(context.db);

  // Generate lead ID
  const leadId = `lead-${generateUuid()}`;
  const createdAt = Date.now();

  // Prepare lead data
  const leadData = {
    id: leadId,
    project_id: validated.project_id || null,
    name: validated.name,
    email: validated.email,
    phone: validated.phone || null,
    organisation: validated.organisation || null,
    comment: validated.comment || null,
    projects_viewed: JSON.stringify(validated.projects_viewed),
    created_at: new Date(createdAt),
  };

  // Insert lead to database
  try {
    await db.insert(leadsTable).values(leadData);
  } catch (error) {
    console.error('Database insert error:', error);
    throw new Error(
      `Failed to save lead to database: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }

  // Get project details if project_id provided
  let projectTitle = 'general inquiry';
  if (validated.project_id) {
    const project = await db
      .select()
      .from(projectsTable)
      .where(eq(projectsTable.id, validated.project_id))
      .get();

    if (project) {
      projectTitle = project.title;
    }
  }

  // Send email notification (Phase 6 - Email Routing)
  // For now, just log it and mark as not sent
  let emailSent = false;
  let emailError: string | undefined;

  try {
    // TODO: Phase 6 - Implement Cloudflare Email Routing
    // await sendEmailNotification(validated, projectTitle, context.env);
    // emailSent = true;
    console.log('Email notification (not implemented yet):', {
      to: 'jeremy@jezweb.net',
      name: validated.name,
      email: validated.email,
      project: projectTitle,
    });
    emailError = 'Email routing not configured (will be added in Phase 6)';
  } catch (error) {
    emailError = error instanceof Error ? error.message : 'Unknown error';
  }

  // Build confirmation message
  const confirmationText = `Thanks for your inquiry, ${validated.name}! I've received your message${validated.project_id ? ` about the ${projectTitle} project` : ''}. I'll get back to you at ${validated.email} within 24 hours.${!emailSent ? ' (Note: Email notification is pending Phase 6 implementation, but your inquiry was saved)' : ''}`;

  return {
    content: [
      {
        type: 'text',
        text: confirmationText,
      },
    ],
    structuredContent: {
      success: true,
      lead_id: leadId,
      created_at: createdAt,
      email_sent: emailSent,
      ...(emailError && { email_error: emailError }),
    },
  };
}

/**
 * Export tool implementation
 */
export const contactAboutProjectTool: ToolImplementation = {
  name: 'contact_about_project',
  metadata,
  execute,
};
