import { readFileSync } from 'node:fs';
import path from 'node:path';
import mysql from 'mysql2/promise';
import { env } from '../config/env';
import { sslConfig } from './pool';

async function migrar() {
  const conexao = await mysql.createConnection({
    host: env.DB_HOST,
    port: env.DB_PORT,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    ssl: sslConfig,
    multipleStatements: true,
  });

  try {
    try {
      await conexao.query(
        `CREATE DATABASE IF NOT EXISTS \`${env.DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
      );
    } catch {
      console.log('! Não foi possível criar o banco automaticamente; usando o que já existe.');
    }
    await conexao.query(`USE \`${env.DB_NAME}\``);

    const sql = readFileSync(path.resolve(process.cwd(), 'sql/schema.sql'), 'utf8');
    await conexao.query(sql);
    console.log(`✔ Tabelas criadas no banco "${env.DB_NAME}".`);
  } finally {
    await conexao.end();
  }
}

migrar().catch((erro) => {
  console.error('✖ Falha ao criar as tabelas:', erro.message);
  process.exit(1);
});
