import { describe, expect, it } from 'vitest'
import i18n, { DEFAULT_LANGUAGE, resources } from '@/shared/i18n/i18n'

function textsOf(value: object, path = ''): [string, string][] {
  return Object.entries(value).flatMap(([key, child]): [string, string][] =>
    typeof child === 'string' ? [[`${path}${key}`, child]] : textsOf(child, `${path}${key}.`),
  )
}

const TEXTS_WITH_OTHER_NUMBERS = [
  /^common\.timeZones\./,
  /^landing\.footer\.license$/,
  /^landing\.home\.stats\./,
  /^monitoringCenter\.createPin\.hint$/,
  /^monitoringCenter\.points\.add\.types\.vehicle\.placeholder$/,
  /^monitoringCenter\.settings\.organization\.examples\./,
  /^node\.trace\./,
]

const TYPED_NUMBER =
  /(\d|\b(dois|duas|três|quatro|cinco|seis|dez|doze|quinze|trinta)) ?(s|h|d|min|segundos?|minutos?|horas?|dias?|vezes|sinais|erros|números|caracteres|imagens)\b/i

const withoutValues = (text: string) => text.replace(/\{\{.*?\}\}/g, '').replace(/<\/?\w+ ?\/?>/g, '')

describe('i18n', () => {
  it('is ready as soon as it is imported', () => {
    expect(i18n.language).toBe(DEFAULT_LANGUAGE)
    expect(i18n.t('common.signIn')).toBe('Entrar')
  })

  it('fills in values and picks the plural', () => {
    expect(i18n.t('monitoringCenter.onlineOfTotal', { online: 11, total: 12 })).toBe('11 de 12')
    expect(i18n.t('monitoringCenter.newAlertCount', { count: 1 })).toBe('alerta novo')
    expect(i18n.t('monitoringCenter.newAlertCount', { count: 2 })).toBe('alertas novos')
  })

  it.each(Object.entries(resources))('has no empty text in %s', (_language, { translation }) => {
    expect(textsOf(translation).filter(([, text]) => text.trim() === '')).toEqual([])
  })

  it.each(Object.entries(resources))('takes the numbers of a rule from the code in %s', (_language, { translation }) => {
    const typedNumbers = textsOf(translation).filter(
      ([key, text]) =>
        TYPED_NUMBER.test(withoutValues(text)) &&
        !TEXTS_WITH_OTHER_NUMBERS.some((allowed) => allowed.test(key)),
    )
    expect(typedNumbers).toEqual([])
  })

  it('has the same keys in every language', () => {
    const keysOf = (translation: object) => textsOf(translation).map(([key]) => key)
    const expected = keysOf(resources[DEFAULT_LANGUAGE].translation)
    for (const { translation } of Object.values(resources)) expect(keysOf(translation)).toEqual(expected)
  })
})
