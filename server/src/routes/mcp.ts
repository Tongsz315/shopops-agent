import { Router, Request, Response } from 'express';
import { toolHandlers } from '../tools';
import { getToolConfig, getAllTools } from '../tools/registry';

const router = Router();

router.post('/tools/:toolName/invoke', async (req: Request, res: Response) => {
  const { toolName } = req.params;
  const { traceId, taskId, params } = req.body;

  try {
    const toolConfig = await getToolConfig(toolName);
    if (!toolConfig) {
      return res.error(`Tool not found: ${toolName}`, 404);
    }
    if (toolConfig.enabled !== 1) {
      return res.json({
        success: false,
        message: `Tool is disabled: ${toolName}`,
        errorCode: 'TOOL_DISABLED',
        data: null
      });
    }

    const handler = toolHandlers[toolName];
    if (!handler) {
      return res.error(`Tool handler not implemented: ${toolName}`, 501);
    }

    const timeoutMs = toolConfig.timeout_ms || 5000;
    const result = await Promise.race([
      handler.execute(params || {}),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('TOOL_TIMEOUT')), timeoutMs)
      )
    ]);

    return res.json({
      success: true,
      message: 'ok',
      data: result
    });
  } catch (err: any) {
    const errorCode = err.message === 'TOOL_TIMEOUT' ? 'TOOL_TIMEOUT' : 'TOOL_ERROR';
    return res.json({
      success: false,
      message: err.message,
      errorCode,
      data: null
    });
  }
});

router.get('/tools', async (req: Request, res: Response) => {
  try {
    const tools = await getAllTools();
    res.success(tools);
  } catch (err: any) {
    res.error(err.message);
  }
});

export default router;
