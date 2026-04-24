import { query, getOne } from '../models/db';
import { ToolRegistry } from '../types';

export async function getToolConfig(toolName: string): Promise<ToolRegistry | null> {
  return getOne('SELECT * FROM tool_registry WHERE tool_name = ?', [toolName]);
}

export async function getAllTools(): Promise<ToolRegistry[]> {
  const rows = await query('SELECT * FROM tool_registry ORDER BY id');
  return rows as ToolRegistry[];
}

export async function isToolEnabled(toolName: string): Promise<boolean> {
  const tool = await getToolConfig(toolName);
  return tool !== null && tool.enabled === 1;
}
