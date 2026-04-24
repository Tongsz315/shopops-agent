import { query } from '../models/db';
import { ToolHandler } from './types';

export const ReviewInsightTool: ToolHandler = {
  name: 'ReviewInsightTool',
  async execute(params: Record<string, unknown>) {
    const productId = Number(params.productId);
    const rows = await query(
      'SELECT sentiment, issue_tag FROM review_mock_data WHERE product_id = ?',
      [productId]
    );
    if (!rows || rows.length === 0) {
      throw new Error(`No reviews found for product: ${productId}`);
    }
    const total = rows.length;
    const positiveCount = rows.filter((r: any) => r.sentiment === 'positive').length;
    const negativeCount = rows.filter((r: any) => r.sentiment === 'negative').length;
    const issueMap: Record<string, number> = {};
    for (const row of rows) {
      const tag = (row as any).issue_tag;
      if (tag) {
        issueMap[tag] = (issueMap[tag] || 0) + 1;
      }
    }
    const topIssues = Object.entries(issueMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([tag]) => tag);
    const positiveRate = Number((positiveCount / total).toFixed(2));
    const negativeRate = Number((negativeCount / total).toFixed(2));
    const summary = negativeRate > 0.3
      ? `近期差评比例较高(${(negativeRate * 100).toFixed(0)}%)，主要集中在${topIssues.slice(0, 2).join('和')}问题。`
      : `整体评价较好，好评率${(positiveRate * 100).toFixed(0)}%，少量问题集中在${topIssues.slice(0, 2).join('和')}。`;
    return {
      positiveRate,
      negativeRate,
      topIssues,
      summary
    };
  }
};
