import { PRIORITY_LABEL, PRIORITY_LEVEL, STATUS_LABEL } from '../lib/constants';
import { getSla } from '../lib/format';
import type { Ticket, TicketPriority, TicketStatus } from '../types';

export function StatusBadge({ status }: { status: TicketStatus }) {
  return (
    <span className={`badge badge--${status}`}>
      <span className="badge__dot" aria-hidden="true" />
      {STATUS_LABEL[status]}
    </span>
  );
}

/** As barras codificam o nível: quanto mais preenchidas, mais urgente. */
export function PriorityMark({ priority }: { priority: TicketPriority }) {
  const level = PRIORITY_LEVEL[priority];
  return (
    <span className={`prio prio--${priority}`}>
      <span className="prio__bars" aria-hidden="true">
        {[1, 2, 3, 4].map((i) => (
          <i key={i} className={i <= level ? 'on' : ''} />
        ))}
      </span>
      {PRIORITY_LABEL[priority]}
    </span>
  );
}

export function SlaPill({ ticket }: { ticket: Ticket }) {
  const sla = getSla(ticket);
  return <span className={`sla sla--${sla.state}`}>{sla.label}</span>;
}

export function SlaMeter({ ticket }: { ticket: Ticket }) {
  const sla = getSla(ticket);
  return (
    <span className="meter" aria-hidden="true">
      <i className={`sla-fill--${sla.state}`} style={{ width: `${sla.pct}%` }} />
    </span>
  );
}
