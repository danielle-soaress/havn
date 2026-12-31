const story = [
  { moment: 'calm', lastsMs: 2400 },
  { moment: 'signalArrives', lastsMs: 1200 },
  { moment: 'centerWarns', lastsMs: 1000 },
  { moment: 'operatorReaches', lastsMs: 1400 },
  { moment: 'operatorOpens', lastsMs: 200 },
  { moment: 'operatorAttends', lastsMs: 800 },
  { moment: 'helpOnTheWay', lastsMs: 5000 },
] as const

export type StoryMoment = (typeof story)[number]['moment']

const positionOf = (moment: StoryMoment) => story.findIndex((scene) => scene.moment === moment)

export function durationOf(moment: StoryMoment) {
  return story[positionOf(moment)].lastsMs
}

export function nextMoment(moment: StoryMoment): StoryMoment {
  return story[(positionOf(moment) + 1) % story.length].moment
}

export function hasReached(current: StoryMoment, moment: StoryMoment) {
  return positionOf(current) >= positionOf(moment)
}
