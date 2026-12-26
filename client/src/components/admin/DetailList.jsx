/** `items`: [{ label, value, wide? }]. Items without a value are left out; `wide` is for longer text. */
export default function DetailList({ items }) {
  return (
    <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
      {items
        .filter(({ value }) => value !== null && value !== undefined && value !== '')
        .map(({ label, value, wide }) => (
          <div key={label} className={wide ? 'sm:col-span-2' : ''}>
            <dt className="text-sm text-text-muted">{label}</dt>
            <dd className="mt-0.5 whitespace-pre-line break-words font-medium text-text-dark">{value}</dd>
          </div>
        ))}
    </dl>
  );
}
