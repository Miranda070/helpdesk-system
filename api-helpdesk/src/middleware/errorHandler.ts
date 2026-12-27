import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { HttpError } from '../lib/errors';

export function rotaNaoEncontrada(_req: Request, res: Response) {
  res.status(404).json({ message: 'Rota não encontrada.' });
}

/** Último middleware: transforma qualquer erro em JSON { message }. */
export function tratarErros(erro: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (erro instanceof ZodError) {
    res.status(400).json({
      message: erro.issues[0]?.message ?? 'Dados inválidos.',
      details: erro.issues.map((i) => ({ field: i.path.join('.'), message: i.message })),
    });
    return;
  }

  if (erro instanceof HttpError) {
    res.status(erro.status).json({ message: erro.message });
    return;
  }

  if (erro instanceof SyntaxError && 'body' in erro) {
    res.status(400).json({ message: 'JSON inválido na requisição.' });
    return;
  }

  console.error(erro);
  res.status(500).json({ message: 'Erro interno do servidor.' });
}
