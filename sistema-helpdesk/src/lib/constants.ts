import type { Role, TicketCategory, TicketPriority, TicketStatus } from '../types';

export const STATUS_LABEL: Record<TicketStatus, string> = {
  open: 'Aberto',
  in_progress: 'Em andamento',
  waiting: 'Aguardando',
  resolved: 'Resolvido',
  closed: 'Fechado',
};
export const STATUS_ORDER: TicketStatus[] = ['open', 'in_progress', 'waiting', 'resolved', 'closed'];
export const ACTIVE_STATUSES: TicketStatus[] = ['open', 'in_progress', 'waiting'];

export const PRIORITY_LABEL: Record<TicketPriority, string> = {
  low: 'Baixa',
  medium: 'Média',
  high: 'Alta',
  urgent: 'Urgente',
};
export const PRIORITY_ORDER: TicketPriority[] = ['low', 'medium', 'high', 'urgent'];
export const PRIORITY_LEVEL: Record<TicketPriority, number> = { low: 1, medium: 2, high: 3, urgent: 4 };
/** Prazo de atendimento por prioridade, em horas. */
export const SLA_HOURS: Record<TicketPriority, number> = { urgent: 4, high: 8, medium: 24, low: 72 };

export const CATEGORY_LABEL: Record<TicketCategory, string> = {
  hardware: 'Hardware',
  software: 'Software',
  network: 'Rede',
  access: 'Acessos',
  other: 'Outros',
};
export const CATEGORY_ORDER: TicketCategory[] = ['hardware', 'software', 'network', 'access', 'other'];

export const ROLE_LABEL: Record<Role, string> = {
  admin: 'Administrador',
  agent: 'Atendente',
  requester: 'Solicitante',
};
