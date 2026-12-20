export const IBADAN_ROUTE = '/ibadan'
export const PLAYGROUND_PREFIX = '/playground/'

export const isStandaloneExperience = (pathname: string) =>
  pathname === IBADAN_ROUTE || pathname.startsWith(PLAYGROUND_PREFIX)
