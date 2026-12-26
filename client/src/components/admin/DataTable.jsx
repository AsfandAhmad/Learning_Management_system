/**
 * `columns`: [{ label, render(row), hideLabel? }]. The first column names the row. Below the `lg` breakpoint
 * each row becomes a block with that name on top and labelled values under it. The explicit roles keep the
 * table semantics, which `display: block` would remove. Place it on a Card.
 */
export default function DataTable({ caption, columns, rows, rowKey }) {
  return (
    <table role="table" className="block w-full text-left text-sm lg:table">
      <caption className="sr-only">{caption}</caption>
      <thead role="rowgroup" className="hidden lg:table-header-group">
        <tr role="row" className="border-b border-border-strong">
          {columns.map(({ label, hideLabel }) => (
            <th
              key={label}
              role="columnheader"
              scope="col"
              className="whitespace-nowrap px-3 pb-3 font-semibold text-text-muted first:pl-0 last:pr-0"
            >
              <span className={hideLabel ? 'sr-only' : ''}>{label}</span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup" className="block divide-y divide-border lg:table-row-group">
        {rows.map((row) => (
          <tr key={row[rowKey]} role="row" className="block py-5 first:pt-0 last:pb-0 sm:grid sm:grid-cols-2 sm:gap-x-12 lg:table-row">
            {columns.map(({ label, hideLabel, render }, index) => {
              const isUnlabelled = hideLabel || index === 0;
              return (
                <td
                  key={label}
                  role="cell"
                  className={`flex items-start justify-between gap-4 py-1.5 lg:table-cell lg:px-3 lg:py-4 lg:align-middle lg:first:pl-0 lg:last:pr-0 ${
                    isUnlabelled ? 'sm:col-span-2' : ''
                  } ${hideLabel ? 'pt-3' : ''
                  }`}
                >
                  {!isUnlabelled && (
                    <span className="shrink-0 text-text-muted lg:hidden" aria-hidden="true">
                      {label}
                    </span>
                  )}
                  <div
                    className={`min-w-0 break-words text-text-dark ${isUnlabelled ? 'w-full' : 'text-right'} ${hideLabel ? 'lg:text-right' : 'lg:text-left'}`}
                  >
                    {render(row)}
                  </div>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
