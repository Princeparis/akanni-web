import type { IbadanForm } from '@/data/ibadan'

type Triplet = [number, number, number]
type Sight = { label: string; at: Triplet; from: Triplet }
type Room = {
  name: string
  light: string
  fog: string
  land: string
  clay: string
  accent: string
  sights: [Sight, Sight, Sight]
}
const shot = (label: string, at: Triplet, from: Triplet): Sight => ({ label, at, from })
export const rooms: Record<IbadanForm, Room> = {
  landscape: {
    name: 'Ridges of memory',
    light: '#ffc388',
    fog: '#20172a',
    land: '#695552',
    clay: '#ac7259',
    accent: '#f6a774',
    sights: [
      shot('Read the ridges', [0, 0.8, 0], [12, 11, 20]),
      shot('Look into the settlement', [-3, 1, -2], [3, 3, 8]),
      shot('Follow the valley', [4, 0.5, -4], [10, 6, -15]),
    ],
  },
  arrival: {
    name: 'The arrival ground',
    light: '#ffd098',
    fog: '#251c2b',
    land: '#715446',
    clay: '#b87855',
    accent: '#ffa76c',
    sights: [
      shot('Read the settlement', [0, 0.7, 0], [12, 10, 19]),
      shot('Enter a household', [-3, 1.1, -2], [2, 3, 7]),
      shot('Follow the paths', [4, 0.6, -4], [11, 5, -15]),
    ],
  },
  compound: {
    name: 'Inside the compound',
    light: '#ffb493',
    fog: '#24182b',
    land: '#694b59',
    clay: '#b77365',
    accent: '#f4a47c',
    sights: [
      shot('The courtyard', [0, 0.8, 0], [13, 10, 18]),
      shot('The threshold', [-3, 1.2, -2], [3, 2.8, 8]),
      shot('The roads out', [4, 0.5, -4], [12, 7, -13]),
    ],
  },
  regional: {
    name: 'A regional crossing',
    light: '#ffb484',
    fog: '#251829',
    land: '#725343',
    clay: '#b47150',
    accent: '#ffd47e',
    sights: [
      shot('Survey the crossing', [0, 0.8, 0], [14, 14, 20]),
      shot('Approach the encampment', [-3, 1, -2], [2, 3, 8]),
      shot('Trace the route', [4, 0.55, -4], [11, 7, -15]),
    ],
  },
  school: {
    name: 'A place to learn',
    light: '#e8ce99',
    fog: '#152122',
    land: '#56665e',
    clay: '#b59066',
    accent: '#edc980',
    sights: [
      shot('Read the grounds', [0, 0.8, 0], [12, 9, 18]),
      shot('Find the classroom', [-3, 1.2, -2], [2, 3, 7]),
      shot('Beyond the school', [4, 0.5, -4], [9, 6, -15]),
    ],
  },
  market: {
    name: 'The market ledger',
    light: '#ffb88b',
    fog: '#2a1b29',
    land: '#79554e',
    clay: '#b16a57',
    accent: '#ffc673',
    sights: [
      shot('Above the market', [0, 0.8, 0], [12, 11, 18]),
      shot('Between the stalls', [-3, 1, -2], [1, 2.5, 7]),
      shot('The wider exchange', [4, 0.6, -4], [11, 5, -15]),
    ],
  },
  treaty: {
    name: 'Under a new agreement',
    light: '#ffd1ad',
    fog: '#22212f',
    land: '#64646b',
    clay: '#a17d76',
    accent: '#efc28b',
    sights: [
      shot('The meeting ground', [0, 0.8, 0], [11, 9, 17]),
      shot('At the table', [-3, 1.1, -2], [2, 3, 8]),
      shot('The approaches', [4, 0.6, -4], [10, 6, -14]),
    ],
  },
  rail: {
    name: 'The iron corridor',
    light: '#e1c2aa',
    fog: '#17252e',
    land: '#5a6665',
    clay: '#936f62',
    accent: '#e99e70',
    sights: [
      shot('Over the line', [0, 1, 0], [12, 9, 18]),
      shot('At the platform', [-3, 1, -2], [2, 3, 8]),
      shot('Follow the track', [4, 0.7, -4], [11, 5, -13]),
    ],
  },
  mapo: {
    name: 'The hill and the hall',
    light: '#ffcb94',
    fog: '#251d32',
    land: '#6d5559',
    clay: '#ac765d',
    accent: '#ffc682',
    sights: [
      shot('Look from above', [0, 2.3, 0], [13, 13, 20]),
      shot('Look out from the hall', [0, 0.55, 7], [0, 4.6, -0.1]),
      shot('Read the streets below', [5, 0.65, 4], [12, 7, 17]),
    ],
  },
  university: {
    name: 'A public campus',
    light: '#dfddb0',
    fog: '#172b29',
    land: '#5e7760',
    clay: '#ac916d',
    accent: '#dce8a0',
    sights: [
      shot('The campus plan', [0, 0.8, 0], [12, 11, 19]),
      shot('At the reading room', [-3, 1.1, -2], [2, 3, 8]),
      shot('Beyond its walls', [4, 0.55, -4], [11, 5, -15]),
    ],
  },
  broadcast: {
    name: 'A signal leaves the city',
    light: '#ffca93',
    fog: '#182331',
    land: '#586877',
    clay: '#996c64',
    accent: '#f2bf82',
    sights: [
      shot('Find the station', [0, 1.2, 0], [12, 11, 19]),
      shot('On the studio floor', [-3, 1.2, -2], [2, 3, 8]),
      shot('Follow the signal', [4, 0.65, -4], [11, 5, -14]),
    ],
  },
  mbari: {
    name: 'A room for making',
    light: '#ffb997',
    fog: '#22213a',
    land: '#5d5974',
    clay: '#a97167',
    accent: '#f7a994',
    sights: [
      shot('The stage', [0, 0.8, 0], [12, 10, 18]),
      shot('At the working table', [-3, 1.1, -2], [2, 3, 8]),
      shot('From the audience', [4, 0.65, -4], [11, 5, -14]),
    ],
  },
  unrest: {
    name: 'Streets under pressure',
    light: '#ffc0a2',
    fog: '#27212f',
    land: '#72605e',
    clay: '#a97668',
    accent: '#f5b38d',
    sights: [
      shot('The street plan', [0, 0.8, 0], [12, 11, 18]),
      shot('At street level', [-3, 1.1, -2], [2, 3, 8]),
      shot('Read the approaches', [4, 0.55, -4], [11, 5, -14]),
    ],
  },
  tower: {
    name: 'A tower in the skyline',
    light: '#ffd8a2',
    fog: '#192933',
    land: '#5d6b68',
    clay: '#9d806f',
    accent: '#eec889',
    sights: [
      shot('The skyline', [0, 3, 0], [12, 12, 20]),
      shot('At the base', [-3, 1.2, -2], [2, 3, 8]),
      shot('Follow the city blocks', [4, 0.6, -4], [11, 6, -14]),
    ],
  },
  city: {
    name: 'The city keeps moving',
    light: '#c7e2cb',
    fog: '#15282c',
    land: '#506a6a',
    clay: '#9c8980',
    accent: '#a9e2bb',
    sights: [
      shot('Survey the blocks', [0, 1, 0], [13, 12, 20]),
      shot('Read a neighbourhood', [-3, 1.2, -2], [2, 3, 8]),
      shot('Follow the connection', [4, 0.6, -4], [11, 6, -14]),
    ],
  },
  water: {
    name: 'A city seen through water',
    light: '#cde1ce',
    fog: '#132633',
    land: '#516868',
    clay: '#ad8b73',
    accent: '#9addcf',
    sights: [
      shot('Above the channel', [0, 0.8, 0], [13, 11, 20]),
      shot('At the waterline', [-3, 1.1, -2], [2, 3, 8]),
      shot('Follow the watershed', [4, 0.4, -4], [11, 6, -14]),
    ],
  },
}
export const archiveRooms = Object.fromEntries(
  Object.entries(rooms).map(([key, room]) => [
    key,
    { name: room.name, sights: room.sights.map((sight) => sight.label) },
  ]),
) as Record<IbadanForm, { name: string; sights: string[] }>
