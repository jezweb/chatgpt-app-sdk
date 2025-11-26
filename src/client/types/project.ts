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
  screenshot_url?: string; // Full-height screenshot from content
  project_url?: string;
  technologies: string[]; // Parsed from JSON
  featured: boolean;
  created_at: number;
}

/**
 * Window.openai types for ChatGPT widget integration
 * ChatGPT passes structuredContent directly as toolOutput (not nested)
 */
declare global {
  interface Window {
    openai?: {
      toolOutput?: {
        // Direct path (ChatGPT flattens structuredContent into toolOutput)
        projects?: Project[];
        // Legacy nested path (fallback)
        structuredContent?: {
          projects?: Project[];
        };
      };
      // Layout constraints from ChatGPT
      maxHeight?: number;
      displayMode?: 'inline' | 'pip' | 'fullscreen';
      // API methods
      callTool: (name: string, params: unknown) => Promise<unknown>;
      requestDisplayMode?: (opts: { mode: 'inline' | 'pip' | 'fullscreen' }) => Promise<string>;
    };
  }
}

export {};
