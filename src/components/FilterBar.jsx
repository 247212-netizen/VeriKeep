"use client";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";

/**
 * URL-driven filters so results are shareable and rendered on the server.
 * fields: [{ name, type: "search"|"select"|"date", label, options: [{value,label}] }]
 */
export default function FilterBar({ fields }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  function apply(form) {
    const sp = new URLSearchParams();
    for (const [k, v] of new FormData(form)) if (v) sp.set(k, v);
    router.push(`${pathname}${sp.toString() ? `?${sp}` : ""}`);
  }
  const hasFilters = fields.some((f) => params.get(f.name));

  return (
    <form
      key={params.toString()}
      onSubmit={(e) => {
        e.preventDefault();
        apply(e.currentTarget);
      }}
      className="card mb-5 flex flex-col gap-3 p-4 md:flex-row md:flex-wrap md:items-end"
    >
      {fields.map((f) => (
        <div key={f.name} className={f.type === "search" ? "min-w-[220px] flex-1" : "md:w-48"}>
          <label htmlFor={`f-${f.name}`} className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gold-700">
            {f.label}
          </label>
          {f.type === "select" ? (
            <select
              id={`f-${f.name}`}
              name={f.name}
              defaultValue={params.get(f.name) ?? ""}
              className="input"
              onChange={(e) => apply(e.currentTarget.form)}
            >
              <option value="">All</option>
              {f.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          ) : f.type === "date" ? (
            <input id={`f-${f.name}`} type="date" name={f.name} defaultValue={params.get(f.name) ?? ""} className="input" />
          ) : (
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-500" />
              <input id={`f-${f.name}`} name={f.name} defaultValue={params.get(f.name) ?? ""} placeholder={f.placeholder ?? "Search…"} className="input pl-9" />
            </div>
          )}
        </div>
      ))}
      <div className="flex gap-2">
        <button type="submit" className="btn-gold">Apply</button>
        {hasFilters && (
          <button type="button" className="btn-ghost" onClick={() => router.push(pathname)}>
            <X className="h-4 w-4" /> Clear
          </button>
        )}
      </div>
    </form>
  );
}
