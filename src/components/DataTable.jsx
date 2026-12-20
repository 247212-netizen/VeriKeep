import { cn } from "@/lib/utils";

/**
 * Responsive table: a normal table on md+ screens, stacked cards on mobile.
 * columns: [{ key, label, render(row), className, hideOnMobile }]
 */
export default function DataTable({ columns, rows, rowKey = (r) => r._id, empty = "No records found." }) {
  if (!rows.length) return <div className="card px-6 py-10 text-center text-sm text-muted">{empty}</div>;
  return (
    <>
      <div className="card hidden overflow-hidden md:block">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gold-100 text-sm">
            <thead className="table-head">
              <tr>
                {columns.map((c) => (
                  <th key={c.key} scope="col" className={cn("px-4 py-3", c.className)}>
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gold-100/70">
              {rows.map((row) => (
                <tr key={rowKey(row)} className="hover:bg-gold-50/40">
                  {columns.map((c) => (
                    <td key={c.key} className={cn("px-4 py-3 align-middle", c.className)}>
                      {c.render ? c.render(row) : row[c.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <ul className="space-y-3 md:hidden">
        {rows.map((row) => (
          <li key={rowKey(row)} className="card space-y-2 p-4">
            {columns
              .filter((c) => !c.hideOnMobile)
              .map((c) => (
                <div key={c.key} className="flex items-start justify-between gap-3 text-sm">
                  <span className="text-xs font-semibold uppercase tracking-wide text-gold-700">{c.label}</span>
                  <span className="text-right">{c.render ? c.render(row) : row[c.key]}</span>
                </div>
              ))}
          </li>
        ))}
      </ul>
    </>
  );
}
