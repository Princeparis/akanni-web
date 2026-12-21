// The collision envelope is derived from the existing Mapo prototype geometry.
// +Z is downhill. The columns and rail are actual obstacles, not invisible portals.
export const eyeHeight = 1.67
export type Ground = { x: number; z: number }
export const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n))
const columns = [-11.2, -7.55, -3.75, 3.75, 7.55, 11.2]

export function height(z: number) {
  if (z >= 25.505) return -0.205
  if (z <= 10.38) return 6.375
  return ((Math.floor((25.505 - z) / 0.472) + 1) * 6.25) / 32
}
export function walkable(x: number, z: number) {
  if (z < 3.05 || z > 39.45) return false
  if (z >= 26.28) return Math.abs(x) < 15.5
  if (z >= 10.32) return Math.abs(x) < 2.68
  if (Math.abs(x) > 16.1) return false
  if (Math.abs(z - 8.88) < 0.83 && columns.some((c) => Math.abs(x - c) < 0.83)) return false
  if (Math.hypot(x + 8.94, z - 5.72) < 0.82) return false
  return true
}
export function move(p: Ground, dx: number, dz: number) {
  const to = { x: p.x, z: p.z }
  if (walkable(p.x + dx, p.z)) to.x += dx
  if (walkable(to.x, p.z + dz)) to.z += dz
  return to
}
