import { supabase } from '@/shared/lib/supabase.ts'
import type { DemoLimits } from './demo.ts'

const TIMEOUT_MS = 5_000

export async function loadDemoLimits(): Promise<DemoLimits> {
  const { data } = await supabase()
    .from('demo_limits')
    .select('points, units, operators, alerts_per_day, lifetime_days')
    .abortSignal(AbortSignal.timeout(TIMEOUT_MS))
    .single()
    .throwOnError()

  return {
    points: data.points,
    units: data.units,
    operators: data.operators,
    alertsPerDay: data.alerts_per_day,
    days: data.lifetime_days,
  }
}
