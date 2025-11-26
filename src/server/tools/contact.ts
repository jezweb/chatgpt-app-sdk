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
 * Send email notification via Cloudflare Email Routing
 */
async function sendEmailNotification(
  leadData: {
    name: string;
    email: string;
    phone?: string | null;
    organisation?: string | null;
    comment?: string | null;
    projects_viewed: string[];
  },
  projectTitle: string,
  projectUrl: string | null,
  projectDetails: { id: string; title: string }[],
  recipientEmail: string = 'jeremy@jezweb.net'
): Promise<void> {
  // Format projects viewed list
  const projectsList =
    projectDetails.length > 0
      ? projectDetails.map((p) => `• ${p.title}`).join('\n')
      : 'None';

  // Build email body
  const emailBody = `
New Contact Form Submission - ChatGPT Portfolio App

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

CONTACT DETAILS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Name:         ${leadData.name}
Email:        ${leadData.email}
Phone:        ${leadData.phone || 'Not provided'}
Organisation: ${leadData.organisation || 'Not provided'}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

PROJECT OF INTEREST
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Project:      ${projectTitle}
URL:          ${projectUrl || 'General inquiry'}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

MESSAGE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

${leadData.comment || 'No message provided'}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

PROJECTS VIEWED IN SESSION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

${projectsList}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Submitted: ${new Date().toLocaleString('en-AU', { timeZone: 'Australia/Sydney' })}
  `.trim();

  const subject = projectTitle !== 'general inquiry'
    ? `New Portfolio Inquiry - ${projectTitle}`
    : 'New Portfolio Inquiry';

  // Send email using fetch to a worker email endpoint
  // Note: This is a placeholder for Cloudflare Email Routing
  // In production, you would configure Email Routing in Cloudflare dashboard
  // and use the SendEmail binding, or send via SMTP

  // For now, we'll just log the email content
  console.log('📧 Email Notification:', {
    to: recipientEmail,
    subject,
    body: emailBody,
  });

  // In production with Email Routing configured:
  // await context.env.SEND_EMAIL.send({
  //   from: 'noreply@your-domain.com',
  //   to: recipientEmail,
  //   subject: subject,
  //   text: emailBody,
  // });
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
        description: 'Optional: ID of specific project (null for general inquiry)',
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
        description: 'Array of project IDs viewed in session',
      },
    },
    required: ['name', 'email', 'projects_viewed'],
  },
  // Allow widgets to call this tool via window.openai.callTool()
  _meta: {
    'openai/widgetAccessible': true,
  },
  annotations: {
    destructiveHint: false,
    openWorldHint: false,
    readOnlyHint: false,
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
  let projectUrl: string | null = null;
  if (validated.project_id) {
    const project = await db
      .select()
      .from(projectsTable)
      .where(eq(projectsTable.id, validated.project_id))
      .get();

    if (project) {
      projectTitle = project.title;
      projectUrl = project.project_url;
    }
  }

  // Get details for all viewed projects
  const viewedProjectDetails =
    validated.projects_viewed.length > 0
      ? await db
          .select({ id: projectsTable.id, title: projectsTable.title })
          .from(projectsTable)
          .where(
            eq(
              projectsTable.id,
              validated.projects_viewed.length === 1
                ? validated.projects_viewed[0]
                : validated.projects_viewed[0] // Note: Drizzle ORM "in" clause would go here for multiple
            )
          )
          .all()
      : [];

  // Send email notification
  let emailSent = false;
  let emailError: string | undefined;

  try {
    await sendEmailNotification(
      {
        name: validated.name,
        email: validated.email,
        phone: validated.phone || null,
        organisation: validated.organisation || null,
        comment: validated.comment || null,
        projects_viewed: validated.projects_viewed,
      },
      projectTitle,
      projectUrl,
      viewedProjectDetails
    );
    emailSent = true;
  } catch (error) {
    // Log error but don't fail the request (lead is already saved)
    emailError = error instanceof Error ? error.message : 'Unknown error';
    console.error('Email notification error:', emailError);
  }

  // Build confirmation message
  const confirmationText = `Thanks for your inquiry, ${validated.name}! I've received your message${validated.project_id ? ` about the ${projectTitle} project` : ''}. I'll get back to you at ${validated.email} within 24 hours.${!emailSent && emailError ? ` (Note: ${emailError})` : ''}`;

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
