import { ToolHandler } from './types';
import { ProductInfoTool } from './ProductInfoTool';
import { OrderStatsTool } from './OrderStatsTool';
import { ReviewInsightTool } from './ReviewInsightTool';
import { InventoryTool } from './InventoryTool';
import { CompetitorTool } from './CompetitorTool';
import { NotifyTool } from './NotifyTool';

export const toolHandlers: Record<string, ToolHandler> = {
  ProductInfoTool,
  OrderStatsTool,
  ReviewInsightTool,
  InventoryTool,
  CompetitorTool,
  NotifyTool
};

export { ToolHandler } from './types';
