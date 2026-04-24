import { query, execute, getOne } from '../models/db';
import { TaskStatus } from '../types';

export async function executeTask(taskId: number) {
  const task = await getOne('SELECT * FROM task WHERE id = ?', [taskId]);
  if (!task) {
    throw new Error(`Task not found: ${taskId}`);
  }
  await execute(
    "UPDATE task SET status = ?, start_time = NOW() WHERE id = ?",
    [TaskStatus.INVOKING_TOOLS, taskId]
  );
  return task;
}

export async function updateTaskStatus(taskId: number, status: string, errorMessage?: string) {
  const isFinal = status === TaskStatus.SUCCESS || status === TaskStatus.FAILED;
  if (isFinal) {
    await execute(
      'UPDATE task SET status = ?, finish_time = NOW(), error_message = ? WHERE id = ?',
      [status, errorMessage || null, taskId]
    );
  } else {
    await execute(
      'UPDATE task SET status = ?, error_message = ? WHERE id = ?',
      [status, errorMessage || null, taskId]
    );
  }
  return { success: true };
}

export async function writeStepLog(taskId: number, data: {
  stepNo: number;
  stepName: string;
  toolName?: string;
  status: string;
  durationMs: number;
  inputPayload?: Record<string, unknown>;
  outputPayload?: Record<string, unknown>;
  retryCount?: number;
  errorMessage?: string;
}) {
  await execute(
    'INSERT INTO task_step_log (task_id, step_no, step_name, tool_name, input_payload, output_payload, status, duration_ms, retry_count, error_message) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      taskId,
      data.stepNo,
      data.stepName,
      data.toolName || null,
      data.inputPayload ? JSON.stringify(data.inputPayload) : null,
      data.outputPayload ? JSON.stringify(data.outputPayload) : null,
      data.status,
      data.durationMs,
      data.retryCount || 0,
      data.errorMessage || null
    ]
  );
  return { success: true };
}

export async function saveTaskResult(taskId: number, data: {
  summary: string;
  structuredResult: Record<string, unknown>;
  reportMarkdown: string;
}) {
  await execute(
    'INSERT INTO task_result (task_id, summary, structured_result, report_markdown) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE summary = ?, structured_result = ?, report_markdown = ?',
    [
      taskId,
      data.summary,
      JSON.stringify(data.structuredResult),
      data.reportMarkdown,
      data.summary,
      JSON.stringify(data.structuredResult),
      data.reportMarkdown
    ]
  );
  return { success: true };
}
