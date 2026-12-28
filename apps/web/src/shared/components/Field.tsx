import { CaretDownIcon } from '@phosphor-icons/react'
import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react'
import { cn } from '@/shared/lib/utils.ts'

const control =
  'h-11 w-full min-w-0 rounded-control bg-foreground/8 px-3.5 text-sm text-foreground outline-none placeholder:text-muted-foreground/70 focus:ring-2 focus:ring-ring disabled:opacity-50 aria-invalid:bg-destructive/15'

type FieldProps = { label: string; hint?: string; error?: string }

function FieldShell({ id, label, hint, error, inline, children }: FieldProps & { id: string; inline?: boolean; children: ReactNode }) {
  const message = error ?? hint
  return (
    <div className={cn('flex min-w-0', inline ? 'max-w-full items-center gap-3' : 'flex-col gap-1.5')}>
      <label htmlFor={id} className="shrink-0 text-sm font-semibold">
        {label}
      </label>
      {children}
      {message && (
        <p
          id={`${id}-message`}
          role={error ? 'alert' : undefined}
          className={cn('text-xs leading-[1.4]', error ? 'text-destructive' : 'text-muted-foreground')}
        >
          {message}
        </p>
      )}
    </div>
  )
}

export function TextField({ label, hint, error, ...props }: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId()
  return (
    <FieldShell id={id} label={label} hint={hint} error={error}>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? `${id}-message` : undefined}
        className={control}
        {...props}
      />
    </FieldShell>
  )
}

export function NumberField({
  label,
  description,
  unit,
  error,
  value,
  onChange,
}: {
  label: string
  description: string
  unit: string
  error?: string
  value: string
  onChange: (value: string) => void
}) {
  const id = useId()
  return (
    <div className="grid gap-x-6 gap-y-2 md:grid-cols-[minmax(0,1fr)_9rem] md:items-center lg:grid-cols-[16.75rem_9rem_minmax(0,1fr)]">
      <div className="min-w-0">
        <label htmlFor={id} className="text-sm leading-snug font-semibold">
          {label}
        </label>
        <p id={`${id}-description`} className="mt-0.5 text-xs leading-[1.4] text-muted-foreground">
          {description}
        </p>
      </div>
      <div className="relative">
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          maxLength={3}
          value={value}
          onChange={(event) => onChange(event.target.value.replace(/\D/g, ''))}
          aria-invalid={error ? true : undefined}
          aria-describedby={cn(`${id}-unit ${id}-description`, error && `${id}-error`)}
          className={cn(control, 'pr-20')}
        />
        <span
          id={`${id}-unit`}
          className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-xs text-muted-foreground"
        >
          {unit}
        </span>
      </div>
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-xs leading-[1.4] text-destructive md:col-span-full lg:col-span-1 lg:-ml-2"
        >
          {error}
        </p>
      )}
    </div>
  )
}

export function SelectField({
  label,
  hint,
  error,
  inline,
  ...props
}: FieldProps & { inline?: boolean } & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId()
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} inline={inline}>
      <div className="relative min-w-0">
        <select
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? `${id}-message` : undefined}
          className={cn(control, 'cursor-pointer appearance-none truncate pr-10 [&>option]:bg-popover')}
          {...props}
        />
        <CaretDownIcon
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-3.5 size-icon-sm -translate-y-1/2 text-muted-foreground"
        />
      </div>
    </FieldShell>
  )
}
