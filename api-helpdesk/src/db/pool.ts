import mysql, { type ResultSetHeader } from 'mysql2/promise';
import { env } from '../config/env';

export const sslConfig = env.DB_SSL ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined;

export const pool = mysql.createPool({
  host: env.DB_HOST,
  port: env.DB_PORT,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,
  ssl: sslConfig,
  waitForConnections: true,
  connectionLimit: env.DB_POOL_SIZE,
  timezone: 'Z', // datas sempre em UTC
  decimalNumbers: true,
});

/** SELECT: devolve a lista de linhas. Os "?" são trocados pelos valores de `params` com segurança. */
export async function consultar<T>(sql: string, params: unknown[] = []): Promise<T[]> {
  const [linhas] = await pool.query(sql, params);
  return linhas as T[];
}

/** INSERT / UPDATE / DELETE: devolve `insertId`, `affectedRows` etc. */
export async function executar(sql: string, params: unknown[] = []): Promise<ResultSetHeader> {
  const [resultado] = await pool.query<ResultSetHeader>(sql, params);
  return resultado;
}
