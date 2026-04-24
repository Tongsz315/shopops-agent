import { getOne } from '../models/db';
import { ToolHandler } from './types';

export const InventoryTool: ToolHandler = {
  name: 'InventoryTool',
  async execute(params: Record<string, unknown>) {
    const productId = Number(params.productId);
    const row = await getOne(
      'SELECT stock, shipping_delay_rate FROM product_mock_data WHERE product_id = ?',
      [productId]
    );
    if (!row) {
      throw new Error(`Product not found: ${productId}`);
    }
    const stock = row.stock;
    const safeThreshold = 30;
    let riskLevel: string;
    if (stock < 20) {
      riskLevel = 'high';
    } else if (stock < 50) {
      riskLevel = 'medium';
    } else {
      riskLevel = 'low';
    }
    return {
      stock,
      safeThreshold,
      riskLevel,
      shippingDelayRate: Number(row.shipping_delay_rate)
    };
  }
};
