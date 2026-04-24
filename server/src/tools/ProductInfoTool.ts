import { getOne } from '../models/db';
import { ToolHandler } from './types';

export const ProductInfoTool: ToolHandler = {
  name: 'ProductInfoTool',
  async execute(params: Record<string, unknown>) {
    const productId = Number(params.productId);
    const row = await getOne(
      'SELECT product_id, product_name, category_name, price, stock, rating FROM product_mock_data WHERE product_id = ?',
      [productId]
    );
    if (!row) {
      throw new Error(`Product not found: ${productId}`);
    }
    return {
      productId: row.product_id,
      productName: row.product_name,
      categoryName: row.category_name,
      price: Number(row.price),
      stock: row.stock,
      rating: Number(row.rating)
    };
  }
};
