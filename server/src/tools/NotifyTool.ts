import { execute } from '../models/db';
import { ToolHandler } from './types';

export const NotifyTool: ToolHandler = {
  name: 'NotifyTool',
  async execute(params: Record<string, unknown>) {
    const channel = String(params.channel || 'feishu');
    const receiver = String(params.receiver || 'system');
    const message = String(params.message || '');
    const taskId = Number(params.taskId || 0);
    const now = new Date();
    const sendTime = now.toISOString().replace('T', ' ').substring(0, 19);
    await execute(
      'INSERT INTO notify_record (task_id, channel, receiver, message, send_status, response_payload) VALUES (?, ?, ?, ?, ?, ?)',
      [taskId, channel, receiver, message, 'success', JSON.stringify({ delivered: true, timestamp: sendTime })]
    );
    return {
      sendStatus: 'success',
      sendTime
    };
  }
};
