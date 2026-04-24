import { query } from '../models/db';
import { ToolHandler } from './types';

export const OrderStatsTool: ToolHandler = {
  name: 'OrderStatsTool',
  async execute(params: Record<string, unknown>) {
    const productId = Number(params.productId);
    const rows = await query(
      'SELECT exposure, click_count, add_to_cart_count, order_count, pay_count, gmv FROM campaign_mock_data WHERE product_id = ?',
      [productId]
    );
    if (!rows || rows.length === 0) {
      throw new Error(`No order stats found for product: ${productId}`);
    }
    const totals = rows.reduce(
      (acc: any, row: any) => ({
        exposure: acc.exposure + (row.exposure || 0),
        clickCount: acc.clickCount + (row.click_count || 0),
        addToCartCount: acc.addToCartCount + (row.add_to_cart_count || 0),
        orderCount: acc.orderCount + (row.order_count || 0),
        payCount: acc.payCount + (row.pay_count || 0),
        gmv: acc.gmv + Number(row.gmv || 0)
      }),
      { exposure: 0, clickCount: 0, addToCartCount: 0, orderCount: 0, payCount: 0, gmv: 0 }
    );
    const conversionRate = totals.exposure > 0 ? totals.payCount / totals.exposure : 0;
    return {
      exposure: totals.exposure,
      clickCount: totals.clickCount,
      addToCartCount: totals.addToCartCount,
      orderCount: totals.orderCount,
      payCount: totals.payCount,
      gmv: Number(totals.gmv.toFixed(2)),
      conversionRate: Number(conversionRate.toFixed(4))
    };
  }
};
