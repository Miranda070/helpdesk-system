import type { Priority } from '../types';

/** Prazo de atendimento (SLA) em horas, por prioridade. */
export const HORAS_POR_PRIORIDADE: Record<Priority, number> = {
  urgent: 4,
  high: 8,
  medium: 24,
  low: 72,
};

const HORA_EM_MS = 3_600_000;

/** Prazo = momento da criação + horas da prioridade. */
export function calcularPrazo(criadoEm: Date, prioridade: Priority): Date {
  return new Date(criadoEm.getTime() + HORAS_POR_PRIORIDADE[prioridade] * HORA_EM_MS);
}
