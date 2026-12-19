import type { Ticket } from '../types';

const dateTime = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
});
const dateOnly = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });

export const formatDateTime = (iso: string) => dateTime.format(new Date(iso)).replace(/\./g, '');
export const formatDate = (iso: string) => dateOnly.format(new Date(iso)).replace(/\./g, '');
export const ticketCode = (id: number) => `#${String(id).padStart(4, '0')}`;

export function timeAgo(iso: string): string {
  const seconds = (Date.now() - new Date(iso).getTime()) / 1000;
  if (seconds < 60) return 'agora';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `há ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `há ${hours} h`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `há ${days} d`;
  return formatDate(iso);
}

export function formatDuration(ms: number): string {
  const minutes = Math.max(1, Math.round(Math.abs(ms) / 60000));
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 48) {
    const rest = minutes % 60;
    return rest ? `${hours} h ${rest} min` : `${hours} h`;
  }
  return `${Math.floor(hours / 24)} d`;
}

export type SlaState = 'ok' | 'warn' | 'late' | 'done';

export interface Sla {
  state: SlaState;
  label: string;
  /** Percentual do prazo já consumido (0–100). */
  pct: number;
}

export function getSla(ticket: Ticket): Sla {
  if (ticket.status === 'resolved' || ticket.status === 'closed') {
    return { state: 'done', label: 'Concluído', pct: 100 };
  }
  const created = new Date(ticket.createdAt).getTime();
  const due = new Date(ticket.dueAt).getTime();
  const now = Date.now();
  const pct = Math.min(100, Math.max(0, ((now - created) / (due - created)) * 100));
  if (now > due) return { state: 'late', label: `Atrasado há ${formatDuration(now - due)}`, pct: 100 };
  if (pct >= 75) return { state: 'warn', label: `Vence em ${formatDuration(due - now)}`, pct };
  return { state: 'ok', label: `Faltam ${formatDuration(due - now)}`, pct };
}

export const pluralize = (n: number, one: string, many: string) => (n === 1 ? one : many);
