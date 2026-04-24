import fs from 'fs';
import path from 'path';
import { pool } from '../config/database';
import { execute } from '../models/db';

async function initDb() {
  const schemaPath = path.resolve(__dirname, '../../../schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf-8');

  const statements = schemaSql
    .split(';')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  for (const stmt of statements) {
    await execute(stmt);
  }
  console.log('Schema tables created.');

  const indexes = [
    'CREATE INDEX idx_task_type ON task (task_type)',
    'CREATE INDEX idx_status ON task (status)',
    'CREATE INDEX idx_created_by ON task (created_by)',
  ];

  for (const idx of indexes) {
    try {
      await execute(idx);
    } catch (err: any) {
      if (err.code === 'ER_DUP_KEYNAME') {
        console.log(`Index already exists, skipping: ${idx}`);
      } else {
        throw err;
      }
    }
  }
  console.log('Additional indexes created.');

  const tools = [
    ['ProductInfoTool', '查询商品基础画像', 'query', '/mcp/tools/ProductInfoTool/invoke'],
    ['OrderStatsTool', '查询订单漏斗统计', 'query', '/mcp/tools/OrderStatsTool/invoke'],
    ['ReviewInsightTool', '分析评论情感与问题', 'query', '/mcp/tools/ReviewInsightTool/invoke'],
    ['InventoryTool', '查询库存风险', 'query', '/mcp/tools/InventoryTool/invoke'],
    ['CompetitorTool', '竞品对比分析', 'query', '/mcp/tools/CompetitorTool/invoke'],
    ['NotifyTool', '发送通知推送', 'action', '/mcp/tools/NotifyTool/invoke'],
  ];

  for (const [name, desc, type, endpoint] of tools) {
    await execute(
      `INSERT INTO tool_registry (tool_name, tool_desc, tool_type, endpoint) VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE tool_desc = VALUES(tool_desc), tool_type = VALUES(tool_type), endpoint = VALUES(endpoint)`,
      [name, desc, type, endpoint]
    );
  }
  console.log('Tool registry seeded.');

  await execute(
    `INSERT INTO user (username, email, role, status) VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE username = VALUES(username)`,
    ['test_operator', 'test@shopops.com', 'operator', 1]
  );
  console.log('Default test user seeded.');

  await pool.end();
  console.log('Database initialization complete.');
}

initDb().catch((err) => {
  console.error('Init DB failed:', err);
  process.exit(1);
});
