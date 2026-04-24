import { TaskType } from '../types';

export interface OrchestrationStep {
  toolName: string;
  stepName: string;
}

export interface OrchestrationTemplate {
  taskType: TaskType;
  steps: OrchestrationStep[];
}

export const orchestrationTemplates: Record<string, OrchestrationTemplate> = {
  [TaskType.PRODUCT_DIAGNOSIS]: {
    taskType: TaskType.PRODUCT_DIAGNOSIS,
    steps: [
      { toolName: 'ProductInfoTool', stepName: 'query_product_info' },
      { toolName: 'OrderStatsTool', stepName: 'query_order_stats' },
      { toolName: 'ReviewInsightTool', stepName: 'query_review_insight' },
      { toolName: 'InventoryTool', stepName: 'query_inventory' },
      { toolName: 'CompetitorTool', stepName: 'query_competitor' }
    ]
  },
  [TaskType.CAMPAIGN_REVIEW]: {
    taskType: TaskType.CAMPAIGN_REVIEW,
    steps: [
      { toolName: 'OrderStatsTool', stepName: 'query_campaign_stats' },
      { toolName: 'ReviewInsightTool', stepName: 'query_review_insight' }
    ]
  },
  [TaskType.ANOMALY_ALERT]: {
    taskType: TaskType.ANOMALY_ALERT,
    steps: [
      { toolName: 'InventoryTool', stepName: 'check_inventory' },
      { toolName: 'ReviewInsightTool', stepName: 'check_reviews' },
      { toolName: 'NotifyTool', stepName: 'send_notification' }
    ]
  }
};

export function getTemplate(taskType: string): OrchestrationTemplate | null {
  return orchestrationTemplates[taskType] || null;
}
