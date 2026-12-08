/** Two-column label/value list used on dashboard and admin detail pages. */
export function DetailList({ items }: { items: { label: string; value: React.ReactNode }[] }) {
  return (
    <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
      {items.map((i) => (
        <div key={i.label}>
          <dt className="text-[13px] font-extrabold tracking-[0.08em] text-brand-muted uppercase">{i.label}</dt>
          <dd className="mt-1 text-[16px] font-semibold break-words text-brand-ink">{i.value}</dd>
        </div>
      ))}
    </dl>
  );
}
