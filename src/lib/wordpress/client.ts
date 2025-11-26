/**
 * WordPress REST API Client
 * Fetches portfolio projects from jezweb.com.au
 */

import type { Project } from '@/lib/mcp/types';

// WordPress REST API response types
interface WordPressPost {
  id: number;
  date: string;
  modified: string;
  slug: string;
  title: { rendered: string };
  excerpt: { rendered: string };
  content: { rendered: string };
  link: string;
  featured_media: number;
  _embedded?: {
    'wp:featuredmedia'?: Array<{
      source_url: string;
      media_details?: {
        sizes?: {
          medium_large?: { source_url: string };
          large?: { source_url: string };
        };
      };
    }>;
    'wp:term'?: Array<Array<{ id: number; name: string; slug: string }>>;
  };
}

interface FetchOptions {
  category?: string;
  limit?: number;
}

interface WordPressEnv {
  WP_API_URL: string;
}

/**
 * Fetch portfolio projects from WordPress REST API
 * Note: Portfolio endpoint is public, no authentication required
 */
export async function fetchPortfolioProjects(
  env: WordPressEnv,
  options?: FetchOptions
): Promise<Project[]> {
  const { WP_API_URL } = env;

  // Build URL with query parameters
  const url = new URL(`${WP_API_URL}/portfolio`);
  url.searchParams.set('_embed', ''); // Include featured images and terms
  url.searchParams.set('per_page', String(options?.limit || 12));
  url.searchParams.set('orderby', 'date');
  url.searchParams.set('order', 'desc');

  // Add category filter if specified (by slug)
  if (options?.category) {
    // WordPress REST API supports filtering by taxonomy slug with portfolio_category_slug
    // But we need to use the taxonomy query param
    url.searchParams.set('portfolio_category', options.category);
  }

  try {
    const response = await fetch(url.toString());

    if (!response.ok) {
      console.error(
        `[WordPress] API error: ${response.status} ${response.statusText}`
      );
      throw new Error(`WordPress API error: ${response.status}`);
    }

    const posts: WordPressPost[] = await response.json();
    return posts.map(transformToProject);
  } catch (error) {
    console.error('[WordPress] Fetch error:', error);
    throw error;
  }
}

/**
 * Transform WordPress post to Project interface
 */
function transformToProject(wp: WordPressPost): Project {
  // Get featured image URL (prefer medium_large or large size for performance)
  const featuredMedia = wp._embedded?.['wp:featuredmedia']?.[0];
  const imageUrl =
    featuredMedia?.media_details?.sizes?.medium_large?.source_url ||
    featuredMedia?.media_details?.sizes?.large?.source_url ||
    featuredMedia?.source_url ||
    null;

  // Get categories from embedded terms (first array is usually categories/taxonomies)
  const terms = wp._embedded?.['wp:term']?.[0] || [];
  const categoryNames = terms.map((t) => t.name);
  const primaryCategory = terms[0]?.slug || 'uncategorized';

  // Parse dates
  const createdAt = new Date(wp.date).getTime();
  const updatedAt = new Date(wp.modified).getTime();

  // Handle null/missing fields gracefully
  const title = wp.title?.rendered ? decodeHtmlEntities(wp.title.rendered) : 'Untitled';
  const excerpt = wp.excerpt?.rendered ? stripHtml(wp.excerpt.rendered) : '';
  const content = wp.content?.rendered || '';

  // Extract full-height screenshot from content (fallback to featured image)
  const screenshotUrl = extractFirstImage(content) || imageUrl;

  return {
    id: String(wp.id),
    title,
    description: excerpt || title, // Fallback to title if no excerpt
    long_description: stripHtml(content) || excerpt, // Strip HTML from content, fallback to excerpt
    category: primaryCategory,
    image_url: imageUrl,
    screenshot_url: screenshotUrl,
    project_url: wp.link,
    technologies: categoryNames,
    featured: true,
    sort_order: 0,
    created_at: createdAt,
    updated_at: updatedAt,
  };
}

/**
 * Strip HTML tags from string
 */
function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, '') // Remove HTML tags
    .replace(/&nbsp;/g, ' ') // Replace nbsp
    .replace(/\s+/g, ' ') // Normalize whitespace
    .trim();
}

/**
 * Extract first image URL from HTML content
 * Used to get full-height screenshot from WordPress content
 */
function extractFirstImage(html: string): string | null {
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  return match ? match[1] : null;
}

/**
 * Decode common HTML entities
 */
function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&#8217;/g, "'")
    .replace(/&#8211;/g, '–')
    .replace(/&#8212;/g, '—');
}
