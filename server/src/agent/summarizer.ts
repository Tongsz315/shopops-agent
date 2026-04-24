import { TaskStatus, TaskType } from '../types';
import { DiagnosisStructuredResult, CampaignStructuredResult, AnomalyStructuredResult } from '../types';

export function summarizeDiagnosis(
  productInfo: any,
  orderStats: any,
  reviewInsight: any,
  inventory: any,
  competitor: any
): { summary: string; structuredResult: DiagnosisStructuredResult; reportMarkdown: string } {
  const issues: string[] = [];
  const suggestions: string[] = [];

  if (inventory.riskLevel === 'high') {
    issues.push(`库存严重不足（当前${inventory.stock}件，安全阈值${inventory.safeThreshold}件）`);
    suggestions.push('紧急补充安全库存');
  } else if (inventory.riskLevel === 'medium') {
    issues.push(`库存偏低（当前${inventory.stock}件）`);
    suggestions.push('关注库存变化，及时补货');
  }

  if (reviewInsight.negativeRate > 0.3) {
    issues.push(`差评率较高(${(reviewInsight.negativeRate * 100).toFixed(0)}%)`);
    suggestions.push('针对差评问题优化产品和服务');
  }

  if (reviewInsight.topIssues && reviewInsight.topIssues.length > 0) {
    issues.push(`差评中${reviewInsight.topIssues[0]}问题突出`);
  }

  if (inventory.shippingDelayRate > 0.1) {
    issues.push(`发货延迟率${(inventory.shippingDelayRate * 100).toFixed(0)}%偏高`);
    suggestions.push('优化物流配送时效');
  }

  if (competitor.priceRank === 'higher_than_average') {
    issues.push('定价高于竞品均价');
    suggestions.push('优化商品标题和卖点表达');
  }

  if (orderStats.conversionRate < 0.03) {
    issues.push(`转化率${(orderStats.conversionRate * 100).toFixed(2)}%偏低`);
    suggestions.push('优化商品详情页和价格策略');
  }

  if (suggestions.length === 0) {
    suggestions.push('持续关注商品表现，保持当前运营策略');
  }

  let riskLevel: 'low' | 'medium' | 'high' = 'low';
  if (inventory.riskLevel === 'high' || reviewInsight.negativeRate > 0.4) {
    riskLevel = 'high';
  } else if (inventory.riskLevel === 'medium' || reviewInsight.negativeRate > 0.3 || orderStats.conversionRate < 0.03) {
    riskLevel = 'medium';
  }

  const summary = `该商品近30天转化率${(orderStats.conversionRate * 100).toFixed(2)}%，${riskLevel === 'high' ? '风险较高' : riskLevel === 'medium' ? '存在一定风险' : '整体表现稳定'}，主要受${issues.length > 0 ? issues[0].replace(/（.*?）/g, '') : '无明显问题'}影响。`;

  const structuredResult: DiagnosisStructuredResult = { riskLevel, issues, suggestions };

  const reportMarkdown = `## 商品诊断报告

### 商品基础信息
- 商品名称：${productInfo.productName}
- 类目：${productInfo.categoryName}
- 价格：¥${productInfo.price}
- 当前库存：${productInfo.stock}件
- 评分：${productInfo.rating}

### 转化率分析
- 曝光量：${orderStats.exposure}
- 点击量：${orderStats.clickCount}
- 加购数：${orderStats.addToCartCount}
- 下单数：${orderStats.orderCount}
- 支付数：${orderStats.payCount}
- GMV：¥${orderStats.gmv}
- 转化率：${(orderStats.conversionRate * 100).toFixed(2)}%

### 评论分析
- 好评率：${(reviewInsight.positiveRate * 100).toFixed(0)}%
- 差评率：${(reviewInsight.negativeRate * 100).toFixed(0)}%
- 主要问题：${reviewInsight.topIssues.join('、')}
- 评论摘要：${reviewInsight.summary}

### 库存风险
- 当前库存：${inventory.stock}件
- 安全阈值：${inventory.safeThreshold}件
- 风险等级：${inventory.riskLevel}
- 发货延迟率：${(inventory.shippingDelayRate * 100).toFixed(0)}%

### 竞品对比
- 竞品均价：¥${competitor.avgPrice}
- 定价对比：${competitor.priceRank === 'higher_than_average' ? '高于均价' : '低于均价'}
- 竞品卖点：${competitor.competitorSellingPoints.join('、')}
- 对比摘要：${competitor.summary}

### 风险等级：${riskLevel.toUpperCase()}

### 发现问题
${issues.map((issue, i) => `${i + 1}. ${issue}`).join('\n')}

### 优化建议
${suggestions.map((s, i) => `${i + 1}. ${s}`).join('\n')}
`;

  return { summary, structuredResult, reportMarkdown };
}

export function summarizeCampaign(
  orderStats: any,
  reviewInsight: any,
  inputPayload: Record<string, unknown>
): { summary: string; structuredResult: CampaignStructuredResult; reportMarkdown: string } {
  const topSkus: string[] = [];
  const bottomSkus: string[] = [];
  const suggestions: string[] = [];

  if (orderStats.conversionRate > 0.05) {
    suggestions.push('活动转化率表现优秀，可复制该活动策略');
  } else if (orderStats.conversionRate < 0.02) {
    suggestions.push('活动转化率偏低，建议优化活动力度和商品选择');
    bottomSkus.push('整体活动商品');
  } else {
    suggestions.push('活动转化率中规中矩，可尝试调整优惠力度');
  }

  if (reviewInsight.negativeRate > 0.2) {
    suggestions.push('关注活动期间差评反馈，优化用户体验');
  }

  suggestions.push('分析高转化SKU特征，下期活动优先选择类似商品');

  const funnelComparison = {
    exposure: orderStats.exposure,
    clickCount: orderStats.clickCount,
    addToCartCount: orderStats.addToCartCount,
    orderCount: orderStats.orderCount,
    payCount: orderStats.payCount,
    gmv: orderStats.gmv,
    conversionRate: orderStats.conversionRate
  };

  const campaignName = inputPayload.campaignName || '未命名活动';
  const summary = `活动"${campaignName}"期间，GMV达¥${orderStats.gmv}，转化率${(orderStats.conversionRate * 100).toFixed(2)}%，${orderStats.conversionRate > 0.03 ? '整体表现良好' : '仍有优化空间'}。`;

  const structuredResult: CampaignStructuredResult = {
    funnelComparison,
    topSkus,
    bottomSkus,
    suggestions
  };

  const reportMarkdown = `## 活动复盘报告

### 活动概览
- 活动名称：${campaignName}

### 核心漏斗数据
- 曝光量：${orderStats.exposure}
- 点击量：${orderStats.clickCount}
- 加购数：${orderStats.addToCartCount}
- 下单数：${orderStats.orderCount}
- 支付数：${orderStats.payCount}
- GMV：¥${orderStats.gmv}
- 转化率：${(orderStats.conversionRate * 100).toFixed(2)}%

### 用户反馈
- 好评率：${(reviewInsight.positiveRate * 100).toFixed(0)}%
- 差评率：${(reviewInsight.negativeRate * 100).toFixed(0)}%
- 主要问题：${reviewInsight.topIssues.join('、')}

### 下轮运营建议
${suggestions.map((s, i) => `${i + 1}. ${s}`).join('\n')}
`;

  return { summary, structuredResult, reportMarkdown };
}

export function summarizeAnomaly(
  inventory: any,
  reviewInsight: any,
  inputPayload: Record<string, unknown>
): { summary: string; structuredResult: AnomalyStructuredResult; reportMarkdown: string } {
  const suggestions: string[] = [];
  let anomalyLevel: 'low' | 'medium' | 'high' = 'low';
  const rootCauses: string[] = [];

  if (inventory.riskLevel === 'high') {
    anomalyLevel = 'high';
    rootCauses.push(`库存严重不足（${inventory.stock}件，低于安全阈值${inventory.safeThreshold}件）`);
    suggestions.push('紧急补货，避免断货风险');
  } else if (inventory.riskLevel === 'medium') {
    anomalyLevel = anomalyLevel === 'low' ? 'medium' : anomalyLevel;
    rootCauses.push(`库存偏低（${inventory.stock}件）`);
    suggestions.push('安排补货计划');
  }

  if (reviewInsight.negativeRate > 0.3) {
    if (anomalyLevel === 'low') anomalyLevel = 'medium';
    if (reviewInsight.negativeRate > 0.4) anomalyLevel = 'high';
    rootCauses.push(`差评率异常升高(${(reviewInsight.negativeRate * 100).toFixed(0)}%)`);
    suggestions.push('排查差评原因并针对性改进');
  }

  if (inventory.shippingDelayRate > 0.1) {
    if (anomalyLevel === 'low') anomalyLevel = 'medium';
    rootCauses.push(`发货延迟率${(inventory.shippingDelayRate * 100).toFixed(0)}%偏高`);
    suggestions.push('优化物流渠道和发货流程');
  }

  if (suggestions.length === 0) {
    suggestions.push('持续监控各项指标变化');
  }

  const rootCause = rootCauses.length > 0 ? rootCauses.join('；') : '暂未发现明显异常根因';
  const monitorScope = inputPayload.monitorScope || '全店';
  const summary = `监控范围"${monitorScope}"发现${anomalyLevel === 'high' ? '严重' : anomalyLevel === 'medium' ? '中等' : '轻微'}异常，${rootCause}。`;

  const structuredResult: AnomalyStructuredResult = {
    anomalyLevel,
    rootCause,
    suggestions
  };

  const reportMarkdown = `## 异常预警报告

### 预警概览
- 监控范围：${monitorScope}
- 异常等级：${anomalyLevel.toUpperCase()}

### 根因分析
${rootCauses.length > 0 ? rootCauses.map((c, i) => `${i + 1}. ${c}`).join('\n') : '暂未发现明显异常'}

### 库存状态
- 当前库存：${inventory.stock}件
- 安全阈值：${inventory.safeThreshold}件
- 风险等级：${inventory.riskLevel}

### 评论状态
- 好评率：${(reviewInsight.positiveRate * 100).toFixed(0)}%
- 差评率：${(reviewInsight.negativeRate * 100).toFixed(0)}%
- 主要问题：${reviewInsight.topIssues.join('、')}

### 处理建议
${suggestions.map((s, i) => `${i + 1}. ${s}`).join('\n')}
`;

  return { summary, structuredResult, reportMarkdown };
}
