import type { TicketPriority, TicketStatus } from '../types';

export const STATUS_COLOR: Record<TicketStatus, string> = {
  open: 'var(--c-open)',
  in_progress: 'var(--c-prog)',
  waiting: 'var(--c-wait)',
  resolved: 'var(--c-done)',
  closed: 'var(--c-closed)',
};

export const PRIORITY_COLOR: Record<TicketPriority, string> = {
  low: 'var(--c-closed)',
  medium: 'var(--c-open)',
  high: 'var(--c-prog)',
  urgent: 'var(--red)',
};
