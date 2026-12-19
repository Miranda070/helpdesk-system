import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ChartTooltip } from './ChartTooltip';

interface Row {
  name: string;
  value: number;
  color: string;
}

export function HorizontalBars({ data, label }: { data: Row[]; label: string }) {
  return (
    <div className="chart" role="img" aria-label={label}>
      <ResponsiveContainer width="100%" height={data.length * 38 + 8}>
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 28, left: 0, bottom: 0 }}>
          <XAxis type="number" hide allowDecimals={false} />
          <YAxis
            type="category"
            dataKey="name"
            width={78}
            tickLine={false}
            axisLine={false}
            tick={{ fill: 'var(--muted)', fontSize: 12.5 }}
          />
          <Tooltip content={<ChartTooltip />} cursor={{ fill: 'var(--surface-2)' }} />
          <Bar dataKey="value" name="Chamados ativos" barSize={14} radius={[0, 7, 7, 0]} background={{ fill: 'var(--surface-2)', radius: 7 }}>
            {data.map((row) => (
              <Cell key={row.name} fill={row.color} />
            ))}
            <LabelList dataKey="value" position="right" fill="var(--muted)" fontSize={12.5} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
