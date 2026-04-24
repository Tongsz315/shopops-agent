import { query, execute, getOne } from '../models/db';
import { generateTaskNo } from '../utils/taskNo';
import { TaskStatus, TaskType } from '../types';

export async function createTask(data: {
  taskType: string;
  taskName: string;
  inputPayload: Record<string, unknown>;
  createdBy?: number;
}) {
  const taskNo = generateTaskNo();
  const result: any = await execute(
    'INSERT INTO task (task_no, task_type, task_name, input_payload, status, triggered_by, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [taskNo, data.taskType, data.taskName, JSON.stringify(data.inputPayload), TaskStatus.PENDING, 'manual', data.createdBy || null]
  );
  return {
    taskId: result.insertId,
    taskNo,
    status: TaskStatus.PENDING
  };
}

export async function getTaskList(params: {
  pageNum: number;
  pageSize: number;
  taskType?: string;
  status?: string;
}) {
  const { pageNum, pageSize, taskType, status } = params;
  const offset = (pageNum - 1) * pageSize;
  let whereClause = '1=1';
  const queryParams: any[] = [];

  if (taskType) {
    whereClause += ' AND task_type = ?';
    queryParams.push(taskType);
  }
  if (status) {
    whereClause += ' AND status = ?';
    queryParams.push(status);
  }

  const totalResult: any = await query(
    `SELECT COUNT(*) as total FROM task WHERE ${whereClause}`,
    queryParams
  );
  const total = totalResult[0]?.total || 0;

  const list = await query(
    `SELECT id, task_no, task_type, task_name, status, created_at FROM task WHERE ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
    [...queryParams, pageSize, offset]
  );

  return {
    list: list.map((row: any) => ({
      taskId: row.id,
      taskNo: row.task_no,
      taskType: row.task_type,
      taskName: row.task_name,
      status: row.status,
      createdAt: row.created_at
    })),
    total
  };
}

export async function getTaskById(taskId: number) {
  const row = await getOne('SELECT * FROM task WHERE id = ?', [taskId]);
  if (!row) return null;
  return {
    taskId: (row as any).id,
    taskNo: (row as any).task_no,
    taskType: (row as any).task_type,
    taskName: (row as any).task_name,
    status: (row as any).status,
    inputPayload: typeof (row as any).input_payload === 'string' ? JSON.parse((row as any).input_payload) : (row as any).input_payload,
    priority: (row as any).priority,
    triggeredBy: (row as any).triggered_by,
    createdBy: (row as any).created_by,
    startTime: (row as any).start_time,
    finishTime: (row as any).finish_time,
    errorMessage: (row as any).error_message,
    createdAt: (row as any).created_at,
    updatedAt: (row as any).updated_at
  };
}

export async function getTaskSteps(taskId: number) {
  const rows = await query(
    'SELECT step_no, step_name, tool_name, status, duration_ms FROM task_step_log WHERE task_id = ? ORDER BY step_no',
    [taskId]
  );
  return rows.map((row: any) => ({
    stepNo: row.step_no,
    stepName: row.step_name,
    toolName: row.tool_name,
    status: row.status,
    durationMs: row.duration_ms
  }));
}

export async function getTaskResult(taskId: number) {
  const row = await getOne('SELECT * FROM task_result WHERE task_id = ?', [taskId]);
  if (!row) return null;
  return {
    summary: (row as any).summary,
    structuredResult: typeof (row as any).structured_result === 'string' ? JSON.parse((row as any).structured_result) : (row as any).structured_result,
    reportMarkdown: (row as any).report_markdown
  };
}

export async function submitFeedback(taskId: number, data: {
  adopted: number;
  feedbackScore: number;
  feedbackComment?: string;
}) {
  await execute(
    'UPDATE task_result SET adopted = ?, feedback_score = ?, feedback_comment = ? WHERE task_id = ?',
    [data.adopted, data.feedbackScore, data.feedbackComment || null, taskId]
  );
  return { success: true };
}

export async function exportReport(taskId: number, format: 'md' | 'json') {
  const row = await getOne('SELECT * FROM task_result WHERE task_id = ?', [taskId]);
  if (!row) return null;
  const downloadUrl = `/exports/task_${taskId}_report.${format}`;
  return { downloadUrl };
}

export async function getTools() {
  const rows = await query('SELECT tool_name, tool_type, enabled FROM tool_registry ORDER BY id');
  return rows.map((row: any) => ({
    toolName: row.tool_name,
    toolType: row.tool_type,
    enabled: row.enabled
  }));
}
