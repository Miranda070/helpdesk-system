import { Router } from 'express';
import { consultar } from '../db/pool';
import { apenasEquipe, autenticar } from '../middleware/auth';
import type { Role } from '../types';

const router = Router();

interface LinhaEquipe {
  id: number;
  name: string;
  email: string;
  role: Role;
  open_tickets: number;
}

// GET /api/users  ->  lista de usuários com a quantidade de chamados ativos de cada um (só equipe)
router.get('/', autenticar, apenasEquipe, async (_req, res) => {
  const linhas = await consultar<LinhaEquipe>(
    `SELECT u.id, u.name, u.email, u.role, COUNT(t.id) AS open_tickets
     FROM users u
     LEFT JOIN tickets t
       ON t.assignee_id = u.id AND t.status IN ('open', 'in_progress', 'waiting')
     GROUP BY u.id, u.name, u.email, u.role
     ORDER BY FIELD(u.role, 'admin', 'agent', 'requester'), u.name`,
  );

  res.json(
    linhas.map((u) => ({ id: u.id, name: u.name, email: u.email, role: u.role, openTickets: Number(u.open_tickets) })),
  );
});

export default router;
