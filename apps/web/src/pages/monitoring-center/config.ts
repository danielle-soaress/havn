export function sampleDemo(search: string): boolean {
  return new URLSearchParams(search).get('conta') === 'demonstracao'
}
