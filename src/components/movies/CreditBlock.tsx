export interface Credit {
  label: string
  names: string[]
}

/** Film credits set like the billing block at the foot of a cinema poster. */
export function CreditBlock({ credits }: { credits: Credit[] }) {
  const filled = credits.filter((credit) => credit.names.length > 0)
  if (filled.length === 0) return null

  return (
    <dl className="flex flex-wrap gap-x-7 gap-y-4 type-credit">
      {filled.map(({ label, names }) => (
        <div key={label}>
          <dt className="text-sm text-subtle">{label}</dt>
          <dd className="mt-1 text-2xl text-ink">{names.join(', ')}</dd>
        </div>
      ))}
    </dl>
  )
}
