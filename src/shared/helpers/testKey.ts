/** Collision-free lowercase selector suffix for an opaque, public domain ID. */
export function testKey(id: string): string {
  return id
    .split('')
    .map((unit) => unit.charCodeAt(0).toString(16).padStart(4, '0'))
    .join('')
}
