function OptionCard({
  name,
  title,
  text,
  checked,
  onSelect,
}: {
  name: string
  title: string
  text: string
  checked: boolean
  onSelect: () => void
}) {
  return (
    <label className="group flex cursor-pointer items-start gap-3 rounded-lg bg-muted p-4 hover:bg-[color-mix(in_oklch,var(--muted),var(--foreground)_6%)] has-checked:bg-brand-deep has-focus-visible:ring-2 has-focus-visible:ring-ring">
      <input type="radio" name={name} checked={checked} onChange={onSelect} className="peer sr-only" />
      <span
        aria-hidden
        className="mt-0.5 size-4.5 shrink-0 rounded-full border-[1.5px] border-muted-foreground peer-checked:border-5 peer-checked:border-foreground"
      />
      <span className="min-w-0">
        <span className="block text-sm leading-normal font-semibold">{title}</span>
        <span className="mt-0.5 block text-xs leading-[1.4] text-muted-foreground group-has-checked:text-brand-light">
          {text}
        </span>
      </span>
    </label>
  )
}

export default OptionCard
