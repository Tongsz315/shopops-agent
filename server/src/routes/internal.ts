import { Router, Request, Response } from 'express';
import * as internalService from '../services/internalService';
import { executeTask } from '../agent/executor';

const router = Router();

router.get('/health', (req: Request, res: Response) => {
  res.success({ status: 'ok', service: 'shopops-internal', timestamp: new Date().toISOString() });
});

router.post('/agent/execute', async (req: Request, res: Response) => {
  try {
    const { taskId } = req.body;
    if (!taskId) {
      return res.error('Missing required field: taskId', 400);
    }
    res.success({ message: 'Task execution started', taskId });
    executeTask(Number(taskId)).catch((err) => {
      console.error(`[Agent] Task ${taskId} execution failed:`, err.message);
    });
  } catch (err: any) {
    res.error(err.message);
  }
});

router.post('/tasks/:taskId/status', async (req: Request, res: Response) => {
  try {
    const taskId = parseInt(req.params.taskId);
    const { status, errorMessage } = req.body;
    if (!status) {
      return res.error('Missing required field: status', 400);
    }
    const result = await internalService.updateTaskStatus(taskId, status, errorMessage);
    res.success(result);
  } catch (err: any) {
    res.error(err.message);
  }
});

router.post('/tasks/:taskId/steps', async (req: Request, res: Response) => {
  try {
    const taskId = parseInt(req.params.taskId);
    const { stepNo, stepName, toolName, status, durationMs, inputPayload, outputPayload, retryCount, errorMessage } = req.body;
    if (stepNo === undefined || !stepName || !status || durationMs === undefined) {
      return res.error('Missing required fields: stepNo, stepName, status, durationMs', 400);
    }
    const result = await internalService.writeStepLog(taskId, {
      stepNo, stepName, toolName, status, durationMs, inputPayload, outputPayload, retryCount, errorMessage
    });
    res.success(result);
  } catch (err: any) {
    res.error(err.message);
  }
});

router.post('/tasks/:taskId/result', async (req: Request, res: Response) => {
  try {
    const taskId = parseInt(req.params.taskId);
    const { summary, structuredResult, reportMarkdown } = req.body;
    if (!summary || !structuredResult || !reportMarkdown) {
      return res.error('Missing required fields: summary, structuredResult, reportMarkdown', 400);
    }
    const result = await internalService.saveTaskResult(taskId, { summary, structuredResult, reportMarkdown });
    res.success(result);
  } catch (err: any) {
    res.error(err.message);
  }
});

export default router;
