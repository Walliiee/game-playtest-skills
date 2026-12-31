/** Shortest signed turn between two headings in degrees, in [-180, 180). */
export function yawDeltaDegrees(before, after) {
  if (!Number.isFinite(before) || !Number.isFinite(after)) {
    throw new TypeError('Supply finite angles in degrees')
  }
  // Wrap the headings first to avoid overflow on subtraction.
  const delta = (after % 360 - before % 360) % 360
  if (delta >= 180) return delta - 360
  if (delta < -180) return delta + 360
  return delta || 0
}

/**
 * Map one WebGL clip-space point into a pane in CSS viewport pixels.
 * Use the final camera matrix, before the perspective divide. A point on
 * a frustum boundary counts as inside even if it falls at a pixel edge.
 */
export function projectToPane({ x, y, z, w }, { left, top, width, height }) {
  if (![x, y, z, w, left, top, width, height].every(Number.isFinite)) {
    throw new TypeError('Supply finite clip coordinates and pane bounds')
  }
  if (width <= 0 || height <= 0) throw new RangeError('Pane dimensions must be positive')
  if (w <= 0) return { x: null, y: null, inFrustum: false }
  return {
    x: left + (1 + x / w) * width / 2,
    y: top + (1 - y / w) * height / 2,
    inFrustum: Math.abs(x) <= w && Math.abs(y) <= w && Math.abs(z) <= w
  }
}
