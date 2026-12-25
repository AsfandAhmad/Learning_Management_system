/** `items`: [[label, value]]. Items without a value are left out. */
export default function DetailList({ items }) {
  return (
    <dl className="space-y-3">
      {items
        .filter(([, value]) => value !== null && value !== undefined && value !== '')
        .map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-text-muted">{label}</dt>
            <dd className="whitespace-pre-line break-words text-text-dark">{value}</dd>
          </div>
        ))}
    </dl>
  );
}
