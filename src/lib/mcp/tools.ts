/**
 * MCP Tool Registry
 * Centralized registry of all available MCP tools
 */

import type { ToolImplementation } from './types';
import { showPortfolioTool } from '@/server/tools/portfolio';
import { contactAboutProjectTool } from '@/server/tools/contact';

/**
 * Tool registry - all available MCP tools
 */
const toolRegistry: ToolImplementation[] = [
  showPortfolioTool,
  contactAboutProjectTool,
];

/**
 * Get all registered tools
 */
export function getToolRegistry(): ToolImplementation[] {
  return toolRegistry;
}

/**
 * Get tool by name
 */
export function getTool(name: string): ToolImplementation | undefined {
  return toolRegistry.find((tool) => tool.name === name);
}
