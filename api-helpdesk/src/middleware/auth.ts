import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { consultar } from '../db/pool';
import { HttpError } from '../lib/errors';
import type { UsuarioAutenticado } from '../types';

/** Confere o token (o "crachá") e descobre quem está fazendo a requisição. */
export async function autenticar(req: Request, _res: Response, next: NextFunction) {
  const cabecalho = req.headers.authorization;
  if (!cabecalho?.startsWith('Bearer ')) {
    throw new HttpError(401, 'Faça login para continuar.');
  }

  let usuarioId: number;
  try {
    const payload = jwt.verify(cabecalho.slice(7), env.JWT_SECRET);
    usuarioId = Number(typeof payload === 'string' ? payload : payload.sub);
  } catch {
    throw new HttpError(401, 'Sessão expirada. Entre novamente.');
  }

  const [usuario] = await consultar<UsuarioAutenticado>(
    'SELECT id, name, email, role FROM users WHERE id = ?',
    [usuarioId],
  );
  if (!usuario) throw new HttpError(401, 'Sessão inválida. Entre novamente.');

  req.user = usuario;
  next();
}

/** Bloqueia o solicitante: só admin e atendente passam. */
export function apenasEquipe(req: Request, _res: Response, next: NextFunction) {
  if (req.user?.role === 'requester') {
    throw new HttpError(403, 'Você não tem permissão para acessar este recurso.');
  }
  next();
}

/** Devolve o usuário logado (ou erro 401). Usado dentro das rotas protegidas. */
export function usuarioAtual(req: Request): UsuarioAutenticado {
  if (!req.user) throw new HttpError(401, 'Faça login para continuar.');
  return req.user;
}
