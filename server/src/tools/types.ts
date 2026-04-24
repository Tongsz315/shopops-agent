export interface ToolHandler {
  name: string;
  execute(params: Record<string, unknown>): Promise<unknown>;
}
