/** The numbers behind a chart, for anyone who would rather read them. */
export default function DataTable({ caption, head, rows }) {
  return (
    <details className="mt-3 text-[0.9rem]">
      <summary className="inline-block cursor-pointer py-2 text-soft underline decoration-rule decoration-2 underline-offset-4 hover:text-ink">
        Show the numbers
      </summary>
      <div className="mt-2 max-h-72 overflow-auto" tabIndex={0} role="region" aria-label={caption}>
        <table className="w-full max-w-xl text-left">
          <caption className="sr-only">{caption}</caption>
          <thead className="sticky top-0 bg-page">
            <tr>{head.map((h, i) => <th key={h} scope="col" className={`py-2 pr-4 font-semibold ${i ? 'text-right' : ''}`}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row[0]} className="border-t border-rule">
                {row.map((cell, i) => <td key={i} className={`py-1.5 pr-4 ${i ? 'text-right' : ''}`}>{cell}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  )
}
