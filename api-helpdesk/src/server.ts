import app from './app';
import { env } from './config/env';
import { pool } from './db/pool';

async function iniciar() {
  try {
    await pool.query('SELECT 1');
    console.log(`✔ Banco "${env.DB_NAME}" conectado.`);
  } catch (erro) {
    console.error('✖ Não foi possível conectar ao banco:', (erro as Error).message);
    console.error('  Confira DB_HOST, DB_USER, DB_PASSWORD e DB_NAME no arquivo .env e se o MySQL está ligado.');
    process.exit(1);
  }

  app.listen(env.PORT, () => {
    console.log(`✔ API rodando em http://localhost:${env.PORT}/api`);
  });
}

// Na Vercel quem inicia o servidor é a própria plataforma.
if (!process.env.VERCEL) {
  void iniciar();
}

export default app;
