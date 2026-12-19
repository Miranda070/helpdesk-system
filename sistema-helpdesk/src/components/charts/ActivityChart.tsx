import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { DashboardStats } from '../../types';
import { ChartTooltip } from './ChartTooltip';

const tick = { fill: 'var(--muted)', fontSize: 12 };

function weekday(date: string): string {
  const text = new Date(`${date}T12:00:00`).toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function ActivityChart({ data }: { data: DashboardStats['last7Days'] }) {
  const rows = data.map((day) => ({ label: weekday(day.date), opened: day.opened, resolved: day.resolved }));

  return (
    <div className="chart" role="img" aria-label="Gráfico de chamados abertos e resolvidos nos últimos 7 dias">
      <ResponsiveContainer width="100%" height={250}>
        <AreaChart data={rows} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="fillOpened" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.35} />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="fillResolved" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--c-done)" stopOpacity={0.3} />
              <stop offset="100%" stopColor="var(--c-done)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--line)" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={tick} />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={tick} width={40} />
          <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'var(--line-strong)' }} />
          <Area type="monotone" dataKey="opened" name="Abertos" stroke="var(--accent)" strokeWidth={2.5} fill="url(#fillOpened)" dot={false} activeDot={{ r: 4 }} />
          <Area type="monotone" dataKey="resolved" name="Resolvidos" stroke="var(--c-done)" strokeWidth={2.5} fill="url(#fillResolved)" dot={false} activeDot={{ r: 4 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
