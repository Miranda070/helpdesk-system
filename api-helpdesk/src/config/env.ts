import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
  PORT: z.coerce.number().int().positive().default(3333),
  DB_HOST: z.string().min(1).default('localhost'),
  DB_PORT: z.coerce.number().int().positive().default(3306),
  DB_USER: z.string().min(1).default('root'),
  DB_PASSWORD: z.string().default(''),
  DB_NAME: z
    .string()
    .regex(/^[A-Za-z0-9_]+$/, 'DB_NAME só pode ter letras, números e _')
    .default('helpdesk'),
  DB_SSL: z.enum(['true', 'false']).default('false'),
  DB_POOL_SIZE: z.coerce.number().int().min(1).max(20).default(5),
  JWT_SECRET: z.string().min(16, 'JWT_SECRET precisa ter pelo menos 16 caracteres'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  FUSO_HORARIO_MINUTOS: z.coerce.number().int().default(-180),
});

const resultado = schema.safeParse(process.env);

if (!resultado.success) {
  console.error('\n✖ Configuração inválida no arquivo .env:\n');
  for (const erro of resultado.error.issues) {
    console.error(`  - ${erro.path.join('.')}: ${erro.message}`);
  }
  console.error('\nCopie o .env.example para .env e preencha os valores.\n');
  process.exit(1);
}

export const env = {
  ...resultado.data,
  DB_SSL: resultado.data.DB_SSL === 'true',
  CORS_ORIGINS: resultado.data.CORS_ORIGIN.split(',').map((origem) => origem.trim()),
};
