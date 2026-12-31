import { Hint } from "@/components/ui/hint";

interface DataTableProps {
  title: string;
  hint?: string;
  columns: string[];
  rows: string[][];
}

export function DataTable({ title, hint, columns, rows }: DataTableProps) {
  return (
    <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-6">
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-2xl font-medium tracking-tight">{title}</h2>
          {hint && <Hint about={title.toLowerCase()}>{hint}</Hint>}
        </div>
      </div>
      <div role="region" aria-label={title} tabIndex={0} className="overflow-x-auto rounded-xl bg-surface px-5 py-2">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="text-muted">
            <tr>
              {columns.map((c) => (
                <th key={c} scope="col" className="py-3 pr-4 font-normal">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([name, ...cells]) => (
              <tr key={name} className="border-t border-line">
                <th scope="row" className="py-3 pr-4 font-medium">
                  {name}
                </th>
                {cells.map((c, i) => (
                  <td key={i} className="py-3 pr-4 tabular-nums">
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
