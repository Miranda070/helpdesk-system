import type { Category, Priority, Role, Status } from '../types';

/* Transforma as linhas do banco (snake_case) no formato que o front espera (camelCase). */

export interface LinhaUsuario {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface LinhaChamado {
  id: number;
  title: string;
  description: string;
  status: Status;
  priority: Priority;
  category: Category;
  requester_id: number;
  assignee_id: number | null;
  created_at: Date;
  updated_at: Date;
  due_at: Date;
  resolved_at: Date | null;
  requester_name: string;
  requester_email: string;
  requester_role: Role;
  assignee_name: string | null;
  assignee_email: string | null;
  assignee_role: Role | null;
}

export interface LinhaComentario {
  id: number;
  ticket_id: number;
  body: string;
  internal: number;
  created_at: Date;
  author_id: number;
  author_name: string;
  author_email: string;
  author_role: Role;
}

/** Chamado + nome de quem pediu + nome de quem atende. */
export const SELECT_CHAMADO = `
  SELECT t.*,
         r.name  AS requester_name, r.email AS requester_email, r.role AS requester_role,
         a.name  AS assignee_name,  a.email AS assignee_email,  a.role AS assignee_role
  FROM tickets t
  JOIN users r ON r.id = t.requester_id
  LEFT JOIN users a ON a.id = t.assignee_id`;

export const paraUsuario = (u: LinhaUsuario) => ({ id: u.id, name: u.name, email: u.email, role: u.role });

export function paraChamado(l: LinhaChamado) {
  return {
    id: l.id,
    title: l.title,
    description: l.description,
    status: l.status,
    priority: l.priority,
    category: l.category,
    requester: { id: l.requester_id, name: l.requester_name, email: l.requester_email, role: l.requester_role },
    assignee:
      l.assignee_id && l.assignee_name && l.assignee_email && l.assignee_role
        ? { id: l.assignee_id, name: l.assignee_name, email: l.assignee_email, role: l.assignee_role }
        : null,
    createdAt: l.created_at.toISOString(),
    updatedAt: l.updated_at.toISOString(),
    dueAt: l.due_at.toISOString(),
    resolvedAt: l.resolved_at ? l.resolved_at.toISOString() : null,
  };
}

export function paraComentario(l: LinhaComentario) {
  return {
    id: l.id,
    ticketId: l.ticket_id,
    author: { id: l.author_id, name: l.author_name, email: l.author_email, role: l.author_role },
    body: l.body,
    internal: Boolean(l.internal),
    createdAt: l.created_at.toISOString(),
  };
}
