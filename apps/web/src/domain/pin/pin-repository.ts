import { supabase } from '@/shared/lib/supabase.ts'

export async function hasPin(): Promise<boolean> {
  const { data } = await supabase().rpc('has_pin').throwOnError()
  return data
}

export async function createPin(pin: string): Promise<void> {
  await supabase().rpc('create_pin', { pin }).throwOnError()
}
