import { pool } from '../config/database';

export async function query(sql: string, params?: any[]): Promise<any[]> {
  const [rows] = await pool.query(sql, params);
  return rows as any[];
}

export async function execute(sql: string, params?: any[]) {
  const [result] = await pool.execute(sql, params);
  return result;
}

export async function getOne(sql: string, params?: any[]): Promise<any | null> {
  const rows = await query(sql, params);
  if (Array.isArray(rows) && rows.length > 0) {
    return rows[0];
  }
  return null;
}
