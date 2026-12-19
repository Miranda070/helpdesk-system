import type { TooltipProps } from 'recharts';

export function ChartTooltip({ active, payload, label }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;

  return (
    <div className="chart-tip">
      {label !== undefined && label !== '' && <strong>{label}</strong>}
      {payload.map((item) => {
        const color = (item.payload as { color?: string } | undefined)?.color ?? item.color;
        return (
          <div key={String(item.dataKey) + item.name} className="chart-tip__row">
            <i style={{ background: color }} />
            {item.name}
            <b>{item.value}</b>
          </div>
        );
      })}
    </div>
  );
}
