import cron from 'node-cron';
import { query } from '../models/db';
import { executeTask } from './executor';
import { generateTaskNo } from '../utils/taskNo';
import { execute as dbExecute } from '../models/db';
import { TaskType, TaskStatus } from '../types';

const STOCK_THRESHOLD = 20;
const NEGATIVE_RATE_THRESHOLD = 0.3;
const CONVERSION_DROP_THRESHOLD = 0.02;

async function checkAnomalies() {
  console.log(`[Scheduler] Checking anomalies at ${new Date().toISOString()}`);

  try {
    const lowStockProducts = await query(
      `SELECT product_id, product_name, stock FROM product_mock_data WHERE stock < ?`,
      [STOCK_THRESHOLD]
    );

    for (const product of lowStockProducts) {
      await createAnomalyTask(
        `库存预警：${(product as any).product_name}库存仅剩${(product as any).stock}件`,
        { productId: (product as any).product_id, monitorScope: (product as any).product_name, reason: 'low_stock' }
      );
    }

    const allProducts = await query('SELECT product_id FROM product_mock_data');
    for (const product of allProducts) {
      const productId = (product as any).product_id;
      const reviews: any = await query(
        `SELECT COUNT(*) as total, SUM(CASE WHEN sentiment = 'negative' THEN 1 ELSE 0 END) as negative FROM review_mock_data WHERE product_id = ?`,
        [productId]
      );
      if (reviews && reviews.length > 0) {
        const total = reviews[0].total || 0;
        const negative = reviews[0].negative || 0;
        const negativeRate = total > 0 ? negative / total : 0;
        if (negativeRate > NEGATIVE_RATE_THRESHOLD && total >= 5) {
          await createAnomalyTask(
            `差评预警：商品${productId}差评率达${(negativeRate * 100).toFixed(0)}%`,
            { productId, monitorScope: `商品${productId}`, reason: 'high_negative_rate', negativeRate }
          );
        }
      }
    }

    const lowConversionProducts = await query(
      `SELECT product_id, product_name, conversion_rate_30d FROM product_mock_data WHERE conversion_rate_30d < ?`,
      [CONVERSION_DROP_THRESHOLD]
    );

    for (const product of lowConversionProducts) {
      await createAnomalyTask(
        `转化率预警：${(product as any).product_name}转化率仅${((product as any).conversion_rate_30d * 100).toFixed(2)}%`,
        { productId: (product as any).product_id, monitorScope: (product as any).product_name, reason: 'low_conversion' }
      );
    }

    console.log(`[Scheduler] Anomaly check completed`);
  } catch (err: any) {
    console.error(`[Scheduler] Anomaly check failed:`, err.message);
  }
}

async function createAnomalyTask(taskName: string, inputPayload: Record<string, unknown>) {
  const existing = await query(
    `SELECT id FROM task WHERE task_type = ? AND status IN (?, ?) AND JSON_EXTRACT(input_payload, '$.productId') = ? AND created_at > DATE_SUB(NOW(), INTERVAL 1 HOUR)`,
    [TaskType.ANOMALY_ALERT, TaskStatus.PENDING, TaskStatus.INVOKING_TOOLS, inputPayload.productId]
  );

  if (existing && existing.length > 0) {
    return;
  }

  const taskNo = generateTaskNo();
  const result: any = await dbExecute(
    'INSERT INTO task (task_no, task_type, task_name, input_payload, status, triggered_by) VALUES (?, ?, ?, ?, ?, ?)',
    [taskNo, TaskType.ANOMALY_ALERT, taskName, JSON.stringify(inputPayload), TaskStatus.PENDING, 'scheduled']
  );

  const taskId = result.insertId;
  console.log(`[Scheduler] Created anomaly task: ${taskNo} (ID: ${taskId}) - ${taskName}`);

  executeTask(taskId).catch((err) => {
    console.error(`[Scheduler] Execute anomaly task ${taskId} failed:`, err.message);
  });
}

export function startScheduler() {
  cron.schedule('*/5 * * * *', () => {
    checkAnomalies();
  });
  console.log('[Scheduler] Anomaly detection scheduler started (every 5 minutes)');
}
