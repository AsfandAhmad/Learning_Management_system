/** Recharts passes `active` and `payload`. `describe(row)` returns { title, lines }. */
export default function ChartTooltip({ active, payload, describe }) {
  if (!active || !payload?.length) return null;
  const { title, lines } = describe(payload[0].payload);

  return (
    <div className="neon-border max-w-60 rounded-lg bg-surface-card px-3 py-2 text-sm">
      <p className="break-words font-semibold text-text-dark">{title}</p>
      {lines.map((line) => (
        <p key={line} className="break-words text-text-muted">
          {line}
        </p>
      ))}
    </div>
  );
}
