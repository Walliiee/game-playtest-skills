// Convert a short local capture to a single offline HTML file on standard output.
import { lstatSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const file = process.argv[2]
if (!file || process.argv.length !== 3) throw new Error('Usage: node review.mjs capture.json > review.html')
const { size, frames } = JSON.parse(readFileSync(file, 'utf8'))
const positive = n => Number.isSafeInteger(n) && n > 0
const tuple = (a, n) => Array.isArray(a) && a.length === n && a.every(Number.isFinite)
const isMap = v => v !== null && typeof v === 'object' && !Array.isArray(v)
const escape = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
if (!tuple(size, 2) || !size.every(positive)) throw new Error('Expected size [width, height] in pixels')
if (!Array.isArray(frames) || !frames.length) throw new Error('Expected at least one frame')
const [width, height] = size

function png(name) {
  if (typeof name !== 'string' || !/^[\w-]+\.png$/i.test(name)) throw new Error('Use a simple local PNG filename')
  const path = join(dirname(file), name)
  if (!lstatSync(path).isFile()) throw new Error(`Expected a regular file for ${name}`)
  const bytes = readFileSync(path)
  if (bytes.length < 24 || bytes.toString('hex', 0, 8) !== '89504e470d0a1a0a' ||
      bytes.readUInt32BE(16) !== width || bytes.readUInt32BE(20) !== height) {
    throw new Error(`Expected a ${width} × ${height} PNG for ${name}`)
  }
  return 'data:image/png;base64,' + bytes.toString('base64')
}

function figure({ label, ms, image, points = {}, hud = {} }, index) {
  if (!Number.isFinite(ms) || typeof label !== 'string' || !label.trim()) {
    throw new Error(`Frame ${index + 1} needs a label and numeric ms`)
  }
  if (!isMap(points) || !isMap(hud)) throw new Error('Expected named point and HUD maps')
  if (image === undefined && !Object.keys(points).length) throw new Error('Expected an image or points')
  const title = `${index + 1} / ${frames.length} · ${escape(label)} · ${ms} ms`
  const marks = [], legend = [], warnings = []
  const boxes = Object.entries(hud)
  for (const [id, rect] of boxes) {
    if (!tuple(rect, 4) || rect[2] <= 0 || rect[3] <= 0) throw new Error(`Invalid HUD rectangle for ${id}`)
    const [x, y, w, h] = rect
    marks.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`)
  }
  const radius = width / 56
  for (const [id, xy] of Object.entries(points)) {
    const name = escape(id)
    const n = legend.length + 1
    if (xy === null) {
      legend.push(`${n} ${name} (unplotted)`)
      continue
    }
    if (!tuple(xy, 2)) throw new Error(`Invalid pixel pair for ${id}`)
    const [x, y] = xy
    if (x < 0 || y < 0 || x > width || y > height) throw new Error(`Point outside capture for ${id}`)
    legend.push(`${n} ${name} (${x.toFixed(1)}, ${y.toFixed(1)})`)
    marks.push(`<circle cx="${x}" cy="${y}" r="${radius}"/><text x="${x}" y="${y}">${n}</text>`)
    for (const [key, [left, top, w, h]] of boxes) {
      if (x >= left && x <= left + w && y >= top && y <= top + h) warnings.push(`${name} in ${escape(key)}`)
    }
  }
  const picture = image === undefined ? '' : `<image href="${png(image)}" width="${width}" height="${height}"/>`
  return `<figure hidden><figcaption>${title}${picture ? '' : ' · Points only'}</figcaption>
  <svg viewBox="0 0 ${width} ${height}" font-size="${radius * 1.35}" aria-label="${title}">
  ${picture}<g class="${picture ? 'overlay' : ''}">${marks.join('')}</g></svg>
  <p>${legend.join(' · ')}</p><strong>${warnings.length ? 'Inspect ' + warnings.join(', ') : ''}</strong></figure>`
}

const figures = frames.map(figure).join('\n')
process.stdout.write(`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>Frame review</title>
<style>
body{max-width:1280px;margin:2rem auto;padding:0 1rem;font:16px/1.5 system-ui;color:#e5edf7;background:#0d1626}
button{color:inherit;background:#203956;border:1px solid #536e94;padding:.4em .8em;border-radius:.4em;font:inherit;cursor:pointer}
main{display:flex;gap:1em;flex-wrap:wrap}section{flex:1 1 340px;min-width:0}figure{margin:0;overflow-wrap:anywhere}
svg{display:block;width:100%;margin:.5em 0;background:#19273d}rect{fill:#ff946844;stroke:#ff9468}
circle{fill:#81efda;stroke:#121d33}text{text-anchor:middle;dominant-baseline:central;font-weight:bold}
strong{color:#ffb597}body.hide .overlay{display:none}
</style><body class="hide">
<button id="back">← Previous</button> <button id="forward">Next →</button>
<button id="pin">Pin reference</button> <label><input id="marks" type="checkbox"> Overlay points on images</label>
<p>Inspect the picture first. A projected point can be hidden behind scenery or a control.</p>
<main><section id="reference" hidden></section><section id="take" aria-live="polite">${figures}</section></main>
<script>
const frames = document.querySelectorAll('#take figure')
const ref = document.querySelector('#reference')
let i = 0
function show(index) {
  frames[i].hidden = true
  i = (index + frames.length) % frames.length
  frames[i].hidden = false
}
document.querySelector('#back').onclick = () => show(i-1)
document.querySelector('#forward').onclick = () => show(i+1)
document.querySelector('#pin').onclick = event => {
  ref.hidden = !ref.hidden
  ref.replaceChildren(frames[i].cloneNode(true))
  event.target.textContent = ref.hidden ? 'Pin reference' : 'Clear reference'
}
document.querySelector('#marks').onchange = e => document.body.classList.toggle('hide', !e.target.checked)
addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
  if (e.key === 'ArrowLeft') show(i-1)
  if (e.key === 'ArrowRight') show(i+1)
})
show(0)
</script></body></html>\n`)
