export default function InfoList({ items }) {
  return (
    <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt className="text-xs font-semibold uppercase tracking-wide text-gold-700">{label}</dt>
          <dd className="mt-0.5 break-words text-sm text-ink">{value || "—"}</dd>
        </div>
      ))}
    </dl>
  );
}
