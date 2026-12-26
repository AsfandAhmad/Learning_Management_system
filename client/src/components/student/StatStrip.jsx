import Icon from '../ui/Icon';

// Dividers are the gaps of the grid showing the border colour through.
const COLUMNS = { 4: 'lg:grid-cols-4', 6: 'md:grid-cols-3' };

/** 4 or 6 headline numbers in one panel. `items`: [{ label, value, icon }] */
export default function StatStrip({ items }) {
  return (
    <dl className={`neon-border grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-border ${COLUMNS[items.length]}`}>
      {items.map(({ label, value, icon }) => (
        <div key={label} className="flex flex-col gap-1 bg-surface-card p-4 sm:p-5">
          <dt className="flex items-start gap-2 text-sm text-text-muted">
            <Icon name={icon} className="h-5 w-5 shrink-0 text-primary" />
            {label}
          </dt>
          <dd className="mt-auto break-words text-2xl font-bold text-text-dark sm:text-3xl">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
