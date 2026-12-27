import { Router } from 'express';
import { env } from '../config/env';
import { consultar } from '../db/pool';
import { usuarioAtual, autenticar } from '../middleware/auth';
import { CATEGORIES, PRIORITIES, STATUSES, type Category, type Priority, type Status } from '../types';

const router = Router();

const DIA_EM_MS = 86_400_000;
const MINUTO_EM_MS = 60_000;

/** Início (00:00) do dia no fuso configurado, devolvido como data UTC. */
function inicioDoDia(data: Date): Date {
  const deslocado = new Date(data.getTime() + env.FUSO_HORARIO_MINUTOS * MINUTO_EM_MS);
  deslocado.setUTCHours(0, 0, 0, 0);
  return new Date(deslocado.getTime() - env.FUSO_HORARIO_MINUTOS * MINUTO_EM_MS);
}

/** "2026-12-25" do dia no fuso configurado. */
const chaveDoDia = (inicio: Date) =>
  new Date(inicio.getTime() + env.FUSO_HORARIO_MINUTOS * MINUTO_EM_MS).toISOString().slice(0, 10);

const ATIVO = "t.status IN ('open', 'in_progress', 'waiting')";

// GET /api/stats  ->  números e gráficos do painel (solicitante vê só os dele)
router.get('/', autenticar, async (req, res) => {
  const usuario = usuarioAtual(req);
  const escopoSql = usuario.role === 'requester' ? 'AND t.requester_id = ?' : '';
  const escopoParams = usuario.role === 'requester' ? [usuario.id] : [];

  const agora = new Date();
  const hoje = inicioDoDia(agora);

  const porStatus = await consultar<{ status: Status; n: number }>(
    `SELECT t.status, COUNT(*) AS n FROM tickets t WHERE 1 = 1 ${escopoSql} GROUP BY t.status`,
    escopoParams,
  );
  const porPrioridade = await consultar<{ priority: Priority; n: number }>(
    `SELECT t.priority, COUNT(*) AS n FROM tickets t WHERE ${ATIVO} ${escopoSql} GROUP BY t.priority`,
    escopoParams,
  );
  const porCategoria = await consultar<{ category: Category; n: number }>(
    `SELECT t.category, COUNT(*) AS n FROM tickets t WHERE ${ATIVO} ${escopoSql} GROUP BY t.category`,
    escopoParams,
  );
  const [atrasados] = await consultar<{ n: number }>(
    `SELECT COUNT(*) AS n FROM tickets t WHERE ${ATIVO} AND t.due_at < ? ${escopoSql}`,
    [agora, ...escopoParams],
  );
  const [resolvidosHoje] = await consultar<{ n: number }>(
    `SELECT COUNT(*) AS n FROM tickets t WHERE t.resolved_at >= ? ${escopoSql}`,
    [hoje, ...escopoParams],
  );

  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0])) as Record<Status, number>;
  porStatus.forEach((l) => (byStatus[l.status] = Number(l.n)));

  const byPriority = Object.fromEntries(PRIORITIES.map((p) => [p, 0])) as Record<Priority, number>;
  porPrioridade.forEach((l) => (byPriority[l.priority] = Number(l.n)));

  const byCategory = Object.fromEntries(CATEGORIES.map((c) => [c, 0])) as Record<Category, number>;
  porCategoria.forEach((l) => (byCategory[l.category] = Number(l.n)));

  // Últimos 7 dias, do mais antigo ao mais recente.
  const last7Days = await Promise.all(
    Array.from({ length: 7 }, async (_, i) => {
      const inicio = new Date(hoje.getTime() - (6 - i) * DIA_EM_MS);
      const fim = new Date(inicio.getTime() + DIA_EM_MS);
      const [linha] = await consultar<{ opened: number; resolved: number }>(
        `SELECT COALESCE(SUM(t.created_at >= ? AND t.created_at < ?), 0) AS opened,
                COALESCE(SUM(t.resolved_at >= ? AND t.resolved_at < ?), 0) AS resolved
         FROM tickets t WHERE 1 = 1 ${escopoSql}`,
        [inicio, fim, inicio, fim, ...escopoParams],
      );
      return { date: chaveDoDia(inicio), opened: Number(linha.opened), resolved: Number(linha.resolved) };
    }),
  );

  res.json({
    open: byStatus.open,
    inProgress: byStatus.in_progress,
    overdue: Number(atrasados.n),
    resolvedToday: Number(resolvidosHoje.n),
    byStatus,
    byPriority,
    byCategory,
    last7Days,
  });
});

export default router;
