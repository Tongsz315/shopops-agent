import { query, getOne } from '../models/db';
import { ToolHandler } from './types';

export const CompetitorTool: ToolHandler = {
  name: 'CompetitorTool',
  async execute(params: Record<string, unknown>) {
    const categoryName = String(params.categoryName);
    const productName = String(params.productName);
    const productRow = await getOne(
      'SELECT price FROM product_mock_data WHERE product_name = ?',
      [productName]
    );
    const competitors = await query(
      'SELECT competitor_name, price, selling_points FROM competitor_mock_data WHERE category_name = ?',
      [categoryName]
    );
    if (!competitors || competitors.length === 0) {
      throw new Error(`No competitor data found for category: ${categoryName}`);
    }
    const prices = competitors.map((c: any) => Number(c.price)).filter(p => p > 0);
    const avgPrice = prices.length > 0 ? Number((prices.reduce((a: number, b: number) => a + b, 0) / prices.length).toFixed(2)) : 0;
    const productPrice = productRow ? Number(productRow.price) : 0;
    const priceRank = productPrice > avgPrice ? 'higher_than_average' : 'lower_than_average';
    const competitorSellingPoints: string[] = [];
    for (const comp of competitors) {
      const sp = (comp as any).selling_points;
      if (sp) {
        competitorSellingPoints.push(...sp.split(',').map((s: string) => s.trim()));
      }
    }
    const uniqueSellingPoints = [...new Set(competitorSellingPoints)].slice(0, 5);
    const summary = productPrice > avgPrice
      ? `当前商品定价(${productPrice})略高于竞品均价(${avgPrice})，核心卖点表达弱于竞品。`
      : `当前商品定价(${productPrice})低于竞品均价(${avgPrice})，具备价格优势。`;
    return {
      avgPrice,
      priceRank,
      competitorSellingPoints: uniqueSellingPoints,
      summary
    };
  }
};
