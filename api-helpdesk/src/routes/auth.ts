import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { z } from 'zod';
import { env } from '../config/env';
import { consultar } from '../db/pool';
import { HttpError } from '../lib/errors';
import { autenticar, usuarioAtual } from '../middleware/auth';

const router = Router();

const loginSchema = z.object({
  email: z.string({ required_error: 'Informe o e-mail.' }).trim().toLowerCase().email('E-mail inválido.'),
  password: z.string({ required_error: 'Informe a senha.' }).min(1, 'Informe a senha.'),
});

interface LinhaLogin {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'agent' | 'requester';
  password_hash: string;
}

// POST /api/auth/login  ->  { token, user }
router.post('/login', async (req, res) => {
  const { email, password } = loginSchema.parse(req.body ?? {});

  const [usuario] = await consultar<LinhaLogin>(
    'SELECT id, name, email, role, password_hash FROM users WHERE email = ?',
    [email],
  );

  // A mesma mensagem para e-mail errado e senha errada (não revela se o e-mail existe).
  const senhaConfere = usuario ? await bcrypt.compare(password, usuario.password_hash) : false;
  if (!usuario || !senhaConfere) throw new HttpError(401, 'E-mail ou senha incorretos.');

  const token = jwt.sign({}, env.JWT_SECRET, {
    subject: String(usuario.id),
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  });

  res.json({
    token,
    user: { id: usuario.id, name: usuario.name, email: usuario.email, role: usuario.role },
  });
});

// GET /api/auth/me  ->  usuário logado
router.get('/me', autenticar, (req, res) => {
  res.json(usuarioAtual(req));
});

export default router;
