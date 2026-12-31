// Column-major 4x4 matrices acting on column vectors. Supply parents innermost first.
function vector(value, length) {
  if (!Array.isArray(value) || value.length !== length || !Array.from(value).every(Number.isFinite)) {
    throw new TypeError(`Expected an array of ${length} finite numbers`)
  }
  return value
}

function transform([x, y, z, w], matrix) {
  const m = vector(matrix, 16)
  return vector([0, 1, 2, 3].map(i => m[i]*x + m[i+4]*y + m[i+8]*z + m[i+12]*w), 4)
}

export function projectPoint({ point, toWorld = [], clipFromWorld, viewport, depth = 'minus-one-to-one' }) {
  const [left, top, width, height] = vector(viewport, 4)
  if (width <= 0 || height <= 0) throw new RangeError('Expected a positive viewport size')
  if (!['minus-one-to-one', 'zero-to-one'].includes(depth)) throw new RangeError('Unknown depth range')

  const position = toWorld.reduce(transform, [...vector(point, 3), 1])
  if (position[3] !== 1) throw new RangeError('Use affine transforms for toWorld')
  const world = position.slice(0, 3)
  const [x, y, z, w] = transform(position, clipFromWorld)
  if (w <= 0) return { world, pixel: null, inFrame: false }
  const inFrame = Math.abs(x) <= w && Math.abs(y) <= w &&
    z <= w && z >= (depth === 'zero-to-one' ? 0 : -w)
  const pixel = vector([left + (1 + x/w)*width/2, top + (1 - y/w)*height/2], 2)
  return { world, pixel, inFrame }
}
