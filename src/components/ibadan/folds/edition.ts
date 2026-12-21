import edition from './edition.json'

export type Chapter = (typeof edition.chapters)[number]
export type Pose = { chapter: string; index: number }
export const { chapters, acts, models } = edition
export const histories = edition.sources.filter((source) => source.id.startsWith('H'))
export const historicalSource = new Map(histories.map((source) => [source.id, source]))
export const chapterFor = (id?: string) => chapters.find((chapter) => chapter.id === id)
export const hrefFor = (id?: string, reading = false) =>
  '/ibadan' + (id ? '?chapter=' + id + (reading ? '&view=read' : '') : reading ? '?view=read' : '')
