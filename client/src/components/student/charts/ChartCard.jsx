import Card, { CardTitle } from '../../ui/Card';
import Icon from '../../ui/Icon';

/**
 * A chart with its words: `summary` says what it shows, and the numbers are also there as a table.
 * Pass `emptyText` instead of a chart when there is nothing to draw. `columns` are the table headings
 * and `rows` its cells, one array per row.
 */
export default function ChartCard({ title, summary, emptyText, columns, rows, legend = [], className = '', children }) {
  return (
    <Card className={`min-w-0 ${className}`}>
      <CardTitle as="h3">{title}</CardTitle>
      {emptyText ? (
        <div className="flex min-h-56 flex-col items-center justify-center text-center">
          <span className="mb-4 rounded-full bg-primary-light p-3 text-primary">
            <Icon name="chart" className="h-7 w-7" />
          </span>
          <p className="max-w-xs text-text-muted">{emptyText}</p>
        </div>
      ) : (
        <>
          <p className="mt-1 text-sm text-text-muted">{summary}</p>
          {legend.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-text-muted">
              {legend.map(({ label, color }) => (
                <li key={label} className="flex items-center gap-2">
                  <span aria-hidden="true" className="h-3 w-3 rounded-sm" style={{ backgroundColor: color }} />
                  {label}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4">{children}</div>
          <details className="mt-4 border-t border-border pt-3 text-sm">
            <summary className="w-fit cursor-pointer rounded font-medium text-link">Show the numbers</summary>
            {/* Scrolls by keyboard too, so it has to take focus. */}
            <div tabIndex={0} role="region" aria-label={`${title}, numbers`} className="mt-3 max-h-64 overflow-auto rounded">
              <table className="w-full text-left">
                <thead>
                  <tr>
                    {columns.map((column) => (
                      <th key={column} scope="col" className="py-2 pr-4 font-semibold text-text-dark">
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((cells, index) => (
                    <tr key={index} className="border-t border-border text-text-muted">
                      {cells.map((cell, position) => (
                        <td key={columns[position]} className="py-2 pr-4 tabular-nums">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </>
      )}
    </Card>
  );
}
