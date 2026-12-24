export function wantsSampleArrival(search: string): boolean {
  return new URLSearchParams(search).has('chegada')
}
