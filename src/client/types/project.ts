/**
 * Project types for ChatGPT Portfolio Widget
 */

export interface Project {
  id: string;
  title: string;
  description: string;
  long_description?: string;
  category: string;
  image_url?: string;
  project_url?: string;
  technologies: string[]; // Parsed from JSON
  featured: boolean;
  created_at: number;
}

/**
 * Window.openai types for ChatGPT widget integration
 */
declare global {
  interface Window {
    openai?: {
      toolOutput?: {
        structuredContent?: {
          projects?: Project[];
        };
      };
      callTool: (name: string, params: unknown) => Promise<unknown>;
    };
  }
}

export {};
