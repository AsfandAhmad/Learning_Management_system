/**
 * `columns`: [{ label, render(row), hideLabel? }]. Below the `md` breakpoint each row becomes a card with
 * labelled values. The explicit roles keep the table semantics, which `display: block` would remove.
 */
export default function DataTable({ caption, columns, rows, rowKey }) {
  return (
    <table role="table" className="block w-full text-left text-sm md:table md:overflow-hidden md:rounded-xl md:bg-surface-card md:shadow-sm">
      <caption className="sr-only">{caption}</caption>
      <thead role="rowgroup" className="hidden md:table-header-group">
        <tr role="row" className="border-b border-border-strong">
          {columns.map(({ label, hideLabel }) => (
            <th key={label} role="columnheader" scope="col" className="px-4 py-3 font-semibold text-text-muted">
              <span className={hideLabel ? 'sr-only' : ''}>{label}</span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup" className="block space-y-4 md:table-row-group">
        {rows.map((row) => (
          <tr
            key={row[rowKey]}
            role="row"
            className="block rounded-xl border border-border bg-surface-card p-4 shadow-sm md:table-row md:rounded-none md:border-0 md:border-b md:shadow-none md:last:border-b-0"
          >
            {columns.map(({ label, hideLabel, render }) => (
              <td
                key={label}
                role="cell"
                className="flex items-start justify-between gap-4 py-1.5 md:table-cell md:px-4 md:py-3 md:align-middle"
              >
                {!hideLabel && (
                  <span className="shrink-0 text-text-muted md:hidden" aria-hidden="true">
                    {label}
                  </span>
                )}
                <div className={`min-w-0 break-words text-text-dark ${hideLabel ? 'w-full' : 'text-right md:text-left'}`}>
                  {render(row)}
                </div>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
