import { describe, expect, it } from 'vitest'
import { durationOf, hasReached, nextMoment, type StoryMoment } from '@/pages/landing/home/lib/alertStory'

describe('alertStory', () => {
  it('goes from calm to help on the way and starts over', () => {
    const told: StoryMoment[] = ['calm']
    while (nextMoment(told[told.length - 1]) !== 'calm') told.push(nextMoment(told[told.length - 1]))
    expect(told).toEqual([
      'calm',
      'signalArrives',
      'centerWarns',
      'operatorReaches',
      'operatorOpens',
      'operatorAttends',
      'helpOnTheWay',
    ])
  })

  it('gives every moment some time on the screen', () => {
    expect(durationOf('operatorOpens')).toBeGreaterThan(0)
    expect(durationOf('helpOnTheWay')).toBeGreaterThan(durationOf('calm'))
  })

  it('knows what has already happened', () => {
    expect(hasReached('calm', 'signalArrives')).toBe(false)
    expect(hasReached('signalArrives', 'signalArrives')).toBe(true)
    expect(hasReached('helpOnTheWay', 'operatorAttends')).toBe(true)
  })
})
