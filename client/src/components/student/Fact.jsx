/** One label and value of a `<dl>`, as a small tile. */
export default function Fact({ label, value }) {
  return (
    <div className="rounded-lg border border-border bg-surface-raised px-4 py-3">
      <dt className="text-sm text-text-muted">{label}</dt>
      <dd className="mt-0.5 break-words font-semibold text-text-dark">{value}</dd>
    </div>
  );
}
