import { toolHandlers } from '../tools';
import { getTemplate } from './templates';
import { summarizeDiagnosis, summarizeCampaign, summarizeAnomaly } from './summarizer';
import * as internalService from '../services/internalService';
import { getOne } from '../models/db';
import { TaskStatus, TaskType } from '../types';

const MAX_RETRIES = 3;
const RETRY_BASE_DELAY = 500;

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function invokeToolWithRetry(toolName: string, params: Record<string, unknown>, maxRetries: number = MAX_RETRIES): Promise<{ result: any; retries: number }> {
  let lastError: Error | null = null;
  let retries = 0;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const handler = toolHandlers[toolName];
      if (!handler) {
        throw new Error(`Tool handler not found: ${toolName}`);
      }
      const result = await handler.execute(params);
      return { result, retries };
    } catch (err: any) {
      lastError = err;
      retries = attempt;
      if (attempt < maxRetries) {
        const delayMs = RETRY_BASE_DELAY * Math.pow(2, attempt);
        await delay(delayMs);
      }
    }
  }

  throw lastError || new Error('Unknown error');
}

export async function executeTask(taskId: number): Promise<void> {
  try {
    const task: any = await getOne('SELECT * FROM task WHERE id = ?', [taskId]);
    if (!task) {
      throw new Error(`Task not found: ${taskId}`);
    }

    await internalService.updateTaskStatus(taskId, TaskStatus.INVOKING_TOOLS);

    const template = getTemplate(task.task_type);
    if (!template) {
      throw new Error(`No orchestration template for task type: ${task.task_type}`);
    }

    const inputPayload = typeof task.input_payload === 'string' ? JSON.parse(task.input_payload) : task.input_payload;
    const toolResults: Record<string, any> = {};

    for (let i = 0; i < template.steps.length; i++) {
      const step = template.steps[i];
      const stepNo = i + 1;
      const startTime = Date.now();

      try {
        let toolParams: Record<string, unknown> = {};

        if (task.task_type === TaskType.PRODUCT_DIAGNOSIS) {
          toolParams = { productId: inputPayload.productId };
          if (step.toolName === 'OrderStatsTool') {
            toolParams = { productId: inputPayload.productId, dateRange: inputPayload.dateRange || '30d' };
          } else if (step.toolName === 'ReviewInsightTool') {
            toolParams = { productId: inputPayload.productId, dateRange: inputPayload.dateRange || '30d' };
          } else if (step.toolName === 'CompetitorTool') {
            toolParams = {
              categoryName: toolResults.ProductInfoTool?.categoryName || '',
              productName: toolResults.ProductInfoTool?.productName || ''
            };
          }
        } else if (task.task_type === TaskType.CAMPAIGN_REVIEW) {
          toolParams = { productId: inputPayload.productId, dateRange: inputPayload.dateRange || '30d' };
        } else if (task.task_type === TaskType.ANOMALY_ALERT) {
          toolParams = { productId: inputPayload.productId };
          if (step.toolName === 'NotifyTool') {
            toolParams = {
              channel: inputPayload.channel || 'feishu',
              receiver: inputPayload.receiver || 'system',
              message: '',
              taskId: taskId
            };
          }
        }

        const { result, retries } = await invokeToolWithRetry(step.toolName, toolParams);
        toolResults[step.toolName] = result;

        const durationMs = Date.now() - startTime;
        await internalService.writeStepLog(taskId, {
          stepNo,
          stepName: step.stepName,
          toolName: step.toolName,
          status: 'success',
          durationMs,
          inputPayload: toolParams,
          outputPayload: result,
          retryCount: retries
        });
      } catch (err: any) {
        const durationMs = Date.now() - startTime;
        await internalService.writeStepLog(taskId, {
          stepNo,
          stepName: step.stepName,
          toolName: step.toolName,
          status: 'failed',
          durationMs,
          inputPayload: {},
          errorMessage: err.message,
          retryCount: MAX_RETRIES
        });
        throw new Error(`Step ${step.stepName} failed: ${err.message}`);
      }
    }

    await internalService.updateTaskStatus(taskId, TaskStatus.GENERATING_RESULT);

    let summaryResult: { summary: string; structuredResult: any; reportMarkdown: string };

    if (task.task_type === TaskType.PRODUCT_DIAGNOSIS) {
      summaryResult = summarizeDiagnosis(
        toolResults.ProductInfoTool,
        toolResults.OrderStatsTool,
        toolResults.ReviewInsightTool,
        toolResults.InventoryTool,
        toolResults.CompetitorTool
      );
    } else if (task.task_type === TaskType.CAMPAIGN_REVIEW) {
      summaryResult = summarizeCampaign(
        toolResults.OrderStatsTool,
        toolResults.ReviewInsightTool,
        inputPayload
      );
    } else if (task.task_type === TaskType.ANOMALY_ALERT) {
      if (toolResults.NotifyTool && toolResults.InventoryTool) {
        const notifyParams = {
          channel: inputPayload.channel || 'feishu',
          receiver: inputPayload.receiver || 'system',
          message: `商品库存告急（${toolResults.InventoryTool.stock}件），请及时补货`,
          taskId
        };
        toolResults.NotifyTool = await toolHandlers.NotifyTool.execute(notifyParams);
      }
      summaryResult = summarizeAnomaly(
        toolResults.InventoryTool,
        toolResults.ReviewInsightTool,
        inputPayload
      );
    } else {
      throw new Error(`Unknown task type: ${task.task_type}`);
    }

    await internalService.saveTaskResult(taskId, {
      summary: summaryResult.summary,
      structuredResult: summaryResult.structuredResult,
      reportMarkdown: summaryResult.reportMarkdown
    });

    await internalService.updateTaskStatus(taskId, TaskStatus.SUCCESS);
  } catch (err: any) {
    await internalService.updateTaskStatus(taskId, TaskStatus.FAILED, err.message);
  }
}
