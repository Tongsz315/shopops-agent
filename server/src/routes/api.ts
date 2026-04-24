import { Router, Request, Response } from 'express';
import * as taskService from '../services/taskService';
import { executeTask } from '../agent/executor';

const router = Router();

router.get('/health', (req: Request, res: Response) => {
  res.success({ status: 'ok', timestamp: new Date().toISOString() });
});

router.post('/tasks', async (req: Request, res: Response) => {
  try {
    const { taskType, taskName, inputPayload } = req.body;
    if (!taskType || !taskName || !inputPayload) {
      return res.error('Missing required fields: taskType, taskName, inputPayload', 400);
    }
    const result = await taskService.createTask({ taskType, taskName, inputPayload });
    executeTask(result.taskId).catch((err) => {
      console.error(`[Agent] Auto-execute task ${result.taskId} failed:`, err.message);
    });
    res.success(result);
  } catch (err: any) {
    res.error(err.message);
  }
});

router.get('/tasks', async (req: Request, res: Response) => {
  try {
    const pageNum = parseInt(req.query.pageNum as string) || 1;
    const pageSize = parseInt(req.query.pageSize as string) || 10;
    const taskType = req.query.taskType as string | undefined;
    const status = req.query.status as string | undefined;
    const result = await taskService.getTaskList({ pageNum, pageSize, taskType, status });
    res.success(result);
  } catch (err: any) {
    res.error(err.message);
  }
});

router.get('/tasks/:taskId', async (req: Request, res: Response) => {
  try {
    const taskId = parseInt(req.params.taskId);
    const result = await taskService.getTaskById(taskId);
    if (!result) {
      return res.error('Task not found', 404);
    }
    res.success(result);
  } catch (err: any) {
    res.error(err.message);
  }
});

router.get('/tasks/:taskId/steps', async (req: Request, res: Response) => {
  try {
    const taskId = parseInt(req.params.taskId);
    const result = await taskService.getTaskSteps(taskId);
    res.success(result);
  } catch (err: any) {
    res.error(err.message);
  }
});

router.get('/tasks/:taskId/result', async (req: Request, res: Response) => {
  try {
    const taskId = parseInt(req.params.taskId);
    const result = await taskService.getTaskResult(taskId);
    if (!result) {
      return res.error('Task result not found', 404);
    }
    res.success(result);
  } catch (err: any) {
    res.error(err.message);
  }
});

router.post('/tasks/:taskId/feedback', async (req: Request, res: Response) => {
  try {
    const taskId = parseInt(req.params.taskId);
    const { adopted, feedbackScore, feedbackComment } = req.body;
    if (adopted === undefined || feedbackScore === undefined) {
      return res.error('Missing required fields: adopted, feedbackScore', 400);
    }
    const result = await taskService.submitFeedback(taskId, { adopted, feedbackScore, feedbackComment });
    res.success(result);
  } catch (err: any) {
    res.error(err.message);
  }
});

router.post('/tasks/:taskId/export', async (req: Request, res: Response) => {
  try {
    const taskId = parseInt(req.params.taskId);
    const { format } = req.body;
    if (!format || !['md', 'json'].includes(format)) {
      return res.error('Invalid format, must be md or json', 400);
    }
    const result = await taskService.exportReport(taskId, format);
    if (!result) {
      return res.error('Task result not found', 404);
    }
    res.success(result);
  } catch (err: any) {
    res.error(err.message);
  }
});

router.get('/tools', async (req: Request, res: Response) => {
  try {
    const result = await taskService.getTools();
    res.success(result);
  } catch (err: any) {
    res.error(err.message);
  }
});

export default router;
