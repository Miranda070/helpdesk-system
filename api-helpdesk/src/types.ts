export const ROLES = ['admin', 'agent', 'requester'] as const;
export const STATUSES = ['open', 'in_progress', 'waiting', 'resolved', 'closed'] as const;
export const PRIORITIES = ['low', 'medium', 'high', 'urgent'] as const;
export const CATEGORIES = ['hardware', 'software', 'network', 'access', 'other'] as const;
/** Valores aceitos no filtro de status da listagem ("active" = open + in_progress + waiting). */
export const STATUS_FILTRO = [...STATUSES, 'active'] as const;

export type Role = (typeof ROLES)[number];
export type Status = (typeof STATUSES)[number];
export type Priority = (typeof PRIORITIES)[number];
export type Category = (typeof CATEGORIES)[number];

/** Usuário que fez a requisição (preenchido pelo middleware `autenticar`). */
export interface UsuarioAutenticado {
  id: number;
  name: string;
  email: string;
  role: Role;
}
