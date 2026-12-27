import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { consultar, executar } from '../db/pool';
import { HttpError } from '../lib/errors';
import { calcularPrazo } from '../lib/sla';
import { idParam, msg, vazioComoUndefined } from '../lib/validacao';
import { autenticar, usuarioAtual } from '../middleware/auth';
import { buscarLinhaChamado, carregarComentarios, montarChamadoCompleto } from '../services/chamados';
import { SELECT_CHAMADO, paraChamado, type LinhaChamado } from '../services/mappers';
import { CATEGORIES, PRIORITIES, STATUSES, STATUS_FILTRO } from '../types';

const router = Router();
router.use(autenticar);

/* ---------- GET /api/tickets : lista com filtros, busca e paginação ---------- */

const filtrosSchema = z.object({
  search: z.preprocess(vazioComoUndefined, z.string().trim().max(100).optional()),
  status: z.preprocess(vazioComoUndefined, z.enum(STATUS_FILTRO, msg('Status inválido.')).optional()),
  priority: z.preprocess(vazioComoUndefined, z.enum(PRIORITIES, msg('Prioridade inválida.')).optional()),
  category: z.preprocess(vazioComoUndefined, z.enum(CATEGORIES, msg('Categoria inválida.')).optional()),
  assigneeId: z.preprocess(vazioComoUndefined, z.coerce.number().int().positive().optional()),
  sort: z.preprocess(vazioComoUndefined, z.enum(['recent', 'due'], msg('Ordenação inválida.')).default('recent')),
  page: z.preprocess(vazioComoUndefined, z.coerce.number().int().min(1).default(1)),
  pageSize: z.preprocess(vazioComoUndefined, z.coerce.number().int().min(1).max(100).default(10)),
});

async function listarChamados(req: Request, res: Response) {
  const usuario = usuarioAtual(req);
  const f = filtrosSchema.parse(req.query);

  const condicoes: string[] = [];
  const params: unknown[] = [];

  if (usuario.role === 'requester') {
    condicoes.push('t.requester_id = ?');
    params.push(usuario.id);
  }
  if (f.status === 'active') {
    condicoes.push("t.status IN ('open', 'in_progress', 'waiting')");
  } else if (f.status) {
    condicoes.push('t.status = ?');
    params.push(f.status);
  }
  if (f.priority) {
    condicoes.push('t.priority = ?');
    params.push(f.priority);
  }
  if (f.category) {
    condicoes.push('t.category = ?');
    params.push(f.category);
  }
  if (f.assigneeId !== undefined) {
    condicoes.push('t.assignee_id = ?');
    params.push(f.assigneeId);
  }
  if (f.search) {
    const termo = `%${f.search.replace(/^#/, '').replace(/[\\%_]/g, '\\$&')}%`;
    condicoes.push("(t.title LIKE ? OR t.description LIKE ? OR r.name LIKE ? OR LPAD(t.id, 4, '0') LIKE ?)");
    params.push(termo, termo, termo, termo);
  }

  const where = condicoes.length ? `WHERE ${condicoes.join(' AND ')}` : '';
  const ordem = f.sort === 'due' ? 't.due_at ASC, t.id ASC' : 't.updated_at DESC, t.id DESC';

  const [contagem] = await consultar<{ total: number }>(
    `SELECT COUNT(*) AS total FROM tickets t JOIN users r ON r.id = t.requester_id ${where}`,
    params,
  );

  const linhas = await consultar<LinhaChamado>(
    `${SELECT_CHAMADO} ${where} ORDER BY ${ordem} LIMIT ? OFFSET ?`,
    [...params, f.pageSize, (f.page - 1) * f.pageSize],
  );

  res.json({ data: linhas.map(paraChamado), total: Number(contagem.total), page: f.page, pageSize: f.pageSize });
}

/* ---------- GET /api/tickets/:id : um chamado com os comentários ---------- */

async function buscarChamado(req: Request, res: Response) {
  const { id } = idParam.parse(req.params);
  res.json(await montarChamadoCompleto(id, usuarioAtual(req)));
}

/* ---------- POST /api/tickets : abrir chamado ---------- */

const criarSchema = z.object({
  title: z
    .string({ required_error: 'Informe o título.' })
    .trim()
    .min(5, 'O título precisa ter pelo menos 5 caracteres.')
    .max(120, 'O título pode ter no máximo 120 caracteres.'),
  description: z
    .string({ required_error: 'Informe a descrição.' })
    .trim()
    .min(20, 'A descrição precisa ter pelo menos 20 caracteres.')
    .max(5000, 'A descrição pode ter no máximo 5000 caracteres.'),
  priority: z.enum(PRIORITIES, msg('Prioridade inválida.')).default('medium'),
  category: z.enum(CATEGORIES, msg('Categoria inválida.')).default('other'),
});

async function criarChamado(req: Request, res: Response) {
  const usuario = usuarioAtual(req);
  const dados = criarSchema.parse(req.body ?? {});

  const agora = new Date();
  const prazo = calcularPrazo(agora, dados.priority);

  const resultado = await executar(
    `INSERT INTO tickets
       (title, description, status, priority, category, requester_id, assignee_id, created_at, updated_at, due_at, resolved_at)
     VALUES (?, ?, 'open', ?, ?, ?, NULL, ?, ?, ?, NULL)`,
    [dados.title, dados.description, dados.priority, dados.category, usuario.id, agora, agora, prazo],
  );

  res.status(201).json(await montarChamadoCompleto(resultado.insertId, usuario));
}

/* ---------- PATCH /api/tickets/:id : status, prioridade e responsável ---------- */

const atualizarSchema = z.object({
  status: z.enum(STATUSES, msg('Status inválido.')).optional(),
  priority: z.enum(PRIORITIES, msg('Prioridade inválida.')).optional(),
  assigneeId: z.number({ invalid_type_error: 'Responsável inválido.' }).int().positive().nullable().optional(),
});

async function atualizarChamado(req: Request, res: Response) {
  const { id } = idParam.parse(req.params);
  const usuario = usuarioAtual(req);
  const dados = atualizarSchema.parse(req.body ?? {});
  const atual = await buscarLinhaChamado(id, usuario);

  // Solicitante só pode reabrir um chamado que já foi resolvido.
  if (usuario.role === 'requester') {
    const soReabrir =
      dados.status === 'open' &&
      dados.priority === undefined &&
      dados.assigneeId === undefined &&
      atual.status === 'resolved';
    if (!soReabrir) throw new HttpError(403, 'Você só pode reabrir chamados resolvidos.');
  }

  const agora = new Date();
  const mudancas: Record<string, unknown> = { updated_at: agora };

  // Mudou a prioridade: recalcula o prazo a partir da data de criação.
  if (dados.priority && dados.priority !== atual.priority) {
    mudancas.priority = dados.priority;
    mudancas.due_at = calcularPrazo(atual.created_at, dados.priority);
  }

  // Mudou o responsável: precisa ser alguém da equipe (ou null para remover).
  if (dados.assigneeId !== undefined) {
    if (dados.assigneeId !== null) {
      const equipe = await consultar<{ id: number }>("SELECT id FROM users WHERE id = ? AND role <> 'requester'", [
        dados.assigneeId,
      ]);
      if (equipe.length === 0) throw new HttpError(400, 'Responsável inválido.');
    }
    mudancas.assignee_id = dados.assigneeId;
  }

  // Atribuir um responsável a um chamado aberto já o coloca em andamento.
  let novoStatus = dados.status;
  if (novoStatus === undefined && dados.assigneeId && atual.status === 'open') novoStatus = 'in_progress';

  if (novoStatus && novoStatus !== atual.status) {
    mudancas.status = novoStatus;
    const concluido = novoStatus === 'resolved' || novoStatus === 'closed';
    mudancas.resolved_at = concluido ? (atual.resolved_at ?? agora) : null;
  }

  const colunas = Object.keys(mudancas).map((coluna) => `${coluna} = ?`);
  await executar(`UPDATE tickets SET ${colunas.join(', ')} WHERE id = ?`, [...Object.values(mudancas), id]);

  res.json(await montarChamadoCompleto(id, usuario));
}

/* ---------- POST /api/tickets/:id/comments : responder ou nota interna ---------- */

const comentarioSchema = z.object({
  body: z
    .string({ required_error: 'Escreva uma mensagem.' })
    .trim()
    .min(1, 'Escreva uma mensagem.')
    .max(5000, 'A mensagem pode ter no máximo 5000 caracteres.'),
  internal: z.boolean().default(false),
});

async function adicionarComentario(req: Request, res: Response) {
  const { id } = idParam.parse(req.params);
  const usuario = usuarioAtual(req);
  const dados = comentarioSchema.parse(req.body ?? {});
  const chamado = await buscarLinhaChamado(id, usuario);

  if (chamado.status === 'closed') {
    throw new HttpError(400, 'Este chamado está fechado e não aceita novas mensagens.');
  }

  // Solicitante nunca cria nota interna.
  const interno = usuario.role !== 'requester' && dados.internal;
  const agora = new Date();

  const resultado = await executar(
    'INSERT INTO comments (ticket_id, author_id, body, internal, created_at) VALUES (?, ?, ?, ?, ?)',
    [id, usuario.id, dados.body, interno, agora],
  );
  await executar('UPDATE tickets SET updated_at = ? WHERE id = ?', [agora, id]);

  const comentarios = await carregarComentarios(id, usuario);
  const criado = comentarios.find((c) => c.id === resultado.insertId);
  if (!criado) throw new HttpError(500, 'Não foi possível salvar a mensagem.');
  res.status(201).json(criado);
}

router.get('/', listarChamados);
router.post('/', criarChamado);
router.get('/:id', buscarChamado);
router.patch('/:id', atualizarChamado);
router.post('/:id/comments', adicionarComentario);

export default router;
