import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Compare one exact output path against one entry. Dynamic links are examined
// only after checking every static route, even when a dynamic route is shorter.
export function trace(manifest, entry, asset) {
  const edges = new Map();
  const files = new Set();
  const name = value => typeof value === 'string' && value.trim().length > 0;
  if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest) || !name(entry) || !name(asset))
    throw new Error();
  for (const [key, chunk] of Object.entries(manifest)) {
    if (!name(key) || !name(chunk?.file)) throw new Error();
    for (const field of ['css', 'imports', 'dynamicImports']) {
      const values = chunk[field];
      if (values !== undefined && (!Array.isArray(values) || !values.every(name))) throw new Error();
    }
    const outputs = [chunk.file, ...(chunk.css ?? [])];
    for (const path of outputs) files.add(path);
    edges.set(key, { outputs, direct: chunk.imports ?? [], lazy: chunk.dynamicImports ?? [] });
  }
  if (!edges.has(entry) || manifest[entry].isEntry !== true || !files.has(asset)) throw new Error();
  for (const { direct, lazy } of edges.values()) {
    if ([...direct, ...lazy].some(key => !edges.has(key))) throw new Error();
  }

  for (const dynamic of [false, true]) {
    const queue = [entry];
    const parent = new Map([[entry, null]]);
    for (const key of queue) {
      const node = edges.get(key);
      if (node.outputs.includes(asset)) {
        const path = [];
        for (let k = key; k !== null; k = parent.get(k)) path.push(k);
        return { result: dynamic ? 'DYNAMIC ROUTE' : 'STATIC ROUTE', path: path.reverse() };
      }
      for (const child of dynamic ? [...node.direct, ...node.lazy] : node.direct) {
        if (parent.has(child)) continue;
        parent.set(child, key);
        queue.push(child);
      }
    }
  }
  return { result: 'UNREACHABLE', path: [] };
}

function main() {
  try {
    if (process.argv.length !== 5) throw new Error();
    const [, , file, entry, asset] = process.argv;
    const output = trace(JSON.parse(readFileSync(file, 'utf8')), entry, asset);
    console.log(JSON.stringify(output));
    process.exitCode = { 'STATIC ROUTE': 1, 'DYNAMIC ROUTE': 0, UNREACHABLE: 2 }[output.result];
  } catch {
    console.error('Supply a Vite manifest, an entry key and an exact emitted JS or CSS path from this build.');
    process.exitCode = 2;
  }
}

const script = process.argv[1];
if (script && script !== '-' && existsSync(script) && realpathSync(script) === realpathSync(fileURLToPath(import.meta.url))) main();
