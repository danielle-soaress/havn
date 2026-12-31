import { describe, expect, it } from 'vitest'
import { rules } from '@/domain/rules'

const migrations = import.meta.glob<string>('../../../supabase/migrations/*.sql', {
  query: '?raw',
  import: 'default',
  eager: true,
})
const [config] = Object.values(
  import.meta.glob<string>('../../../supabase/config.jsonc', { query: '?raw', import: 'default', eager: true }),
)
const [confirmationEmail] = Object.values(
  import.meta.glob<string>('../../../supabase/templates/confirmation.html', {
    query: '?raw',
    import: 'default',
    eager: true,
  }),
)

const database = Object.keys(migrations)
  .toSorted()
  .map((file) => migrations[file])
  .join('\n')

function lastNumbers(source: string, pattern: RegExp): number[] {
  const last = [...source.matchAll(new RegExp(pattern, 'g'))].at(-1)
  if (!last) throw new Error(`${pattern} was not found: update this test together with the rule`)
  return last.slice(1).map(Number)
}

const columnOf = (limit: string) => limit.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`)

describe('rules', () => {
  it.each(Object.entries(rules.alertLimits))('has the same %s as the database', (limit, { initial, min, max }) => {
    const column = columnOf(limit)
    expect(lastNumbers(database, new RegExp(`\\b${column}\\b[^,;]*default (\\d+)`))).toEqual([initial])
    expect(lastNumbers(database, new RegExp(`\\b${column} between (\\d+) and (\\d+)`))).toEqual([min, max])
  })

  it.each([
    ['credential.validHours', rules.credential.validHours, /expires_at\b[^,;]*interval '(\d+) hours'/],
    ['pin.length', rules.pin.length, /pin !~ '\^\[0-9\]\{(\d+)\}\$'/],
    ['pin.maxErrors', rules.pin.maxErrors, /max_attempts constant int := (\d+)/],
    ['pin.lockMinutes', rules.pin.lockMinutes, /then now\(\) \+ interval '(\d+) minutes'/],
    ['signUp.maxNameLength (organization)', rules.signUp.maxNameLength, /char_length\(name\) <= (\d+)/],
    ['signUp.maxNameLength (person)', rules.signUp.maxNameLength, /char_length\(full_name\) <= (\d+)/],
    ['snapshots.answerSeconds', rules.snapshots.answerSeconds, /answer_time constant interval := interval '(\d+) seconds'/],
    ['snapshots.requestValidSeconds', rules.snapshots.requestValidSeconds / 60, /request_lifetime constant interval := interval '(\d+) minutes?'/],
  ])('has the same %s as the database', (_rule, value, pattern) => {
    expect(lastNumbers(database, pattern)).toEqual([value])
  })

  it('has the same sign-up rules as Supabase Auth', () => {
    expect(lastNumbers(config, /"minimum_password_length": (\d+)/)).toEqual([rules.signUp.minPasswordLength])
    expect(lastNumbers(config, /"otp_expiry": (\d+)/)).toEqual([rules.signUp.linkValidHours * 3600])
  })

  it('says in the confirmation email how long the link lasts', () => {
    expect(lastNumbers(confirmationEmail, /vale por (\d+) horas?/)).toEqual([rules.signUp.linkValidHours])
  })
})
