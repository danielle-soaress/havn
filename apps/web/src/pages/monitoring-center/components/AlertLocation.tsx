import type { GpsPosition } from '@/domain/alerts/alerts.ts'

function AlertLocation({ place, address, gps }: { place: string; address?: string; gps: GpsPosition | null }) {
  const rows = [
    { label: 'Local', value: place },
    address && { label: 'Endereço', value: address },
    gps && {
      label: 'GPS',
      value: `${gps.latitude.toFixed(5)}, ${gps.longitude.toFixed(5)} (±${Math.round(gps.accuracyMeters)} m)`,
    },
  ].filter((row) => !!row)

  return (
    <dl className="flex flex-col gap-2.5">
      {rows.map(({ label, value }) => (
        <div key={label}>
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className="mt-0.5 font-semibold select-text">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

export default AlertLocation
