import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { STATUS_COLOR } from '../../lib/chartColors';
import { STATUS_LABEL, STATUS_ORDER } from '../../lib/constants';
import type { TicketStatus } from '../../types';
import { ChartTooltip } from './ChartTooltip';

export function StatusDonut({ byStatus }: { byStatus: Record<TicketStatus, number> }) {
  const rows = STATUS_ORDER.map((status) => ({
    status,
    name: STATUS_LABEL[status],
    value: byStatus[status],
    color: STATUS_COLOR[status],
  }));
  const total = rows.reduce((sum, row) => sum + row.value, 0);
  const visible = rows.filter((row) => row.value > 0);
  const data = visible.length ? visible : [{ status: 'closed' as TicketStatus, name: 'Sem dados', value: 1, color: 'var(--line)' }];

  return (
    <div>
      <div className="donut" role="img" aria-label="Gráfico de chamados por status">
        <ResponsiveContainer width="100%" height={190}>
          <PieChart>
            <Tooltip content={<ChartTooltip />} />
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={58}
              outerRadius={84}
              paddingAngle={visible.length > 1 ? 3 : 0}
              cornerRadius={4}
              stroke="none"
            >
              {data.map((row) => (
                <Cell key={row.status} fill={row.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="donut__center">
          <strong>{total}</strong>
          <span>chamados</span>
        </div>
      </div>

      <ul className="legend">
        {rows.map((row) => (
          <li key={row.status}>
            <span className={`dot dot--${row.status}`} /> {row.name}
            <b>{row.value}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}
