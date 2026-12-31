// Synthetic demonstration. It never imports a game or connects to a service.
import { existsSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

const cases = [
  { title: 'one sale', stock: [1, 0], owners: [0], coins: [4, 2] },
  { title: 'enough stock', stock: [2, 0], owners: [0, 0], coins: [8, 2] },
  { title: 'independent owners', stock: [1, 1], owners: [0, 1], coins: [4, 6] },
  { title: 'last shell', stock: [1, 0], owners: [0, 0], coins: [4, 2] },
];

export function* scenarios() {
  for (const spec of cases) {
    for (const first of spec.owners.keys()) {
      for (const delivery of ['normal', 'request lost', 'reply lost']) {
        yield { ...structuredClone(spec), first, delivery };
      }
    }
  }
}

export function simulate({ stock, owners, coins, first, delivery }, fault = false) {
  const service = { stock: [...stock], coins: [0, 2] };
  const clients = [structuredClone(service), structuredClone(service)];
  const accepted = new Set();
  // Both devices act before either can see the other's decision.
  const intents = owners.map((owner, device) => {
    clients[device].stock[owner]--;
    clients[device].coins[owner] += 4;
    return { owner, id: 'sale-' + device };
  });
  const events = [];
  function commit({ id, owner }) {
    if (accepted.has(id)) {
      if (fault) service.coins[owner] += 4;
      events.push(id + ' replayed');
    } else if (service.stock[owner] > 0) {
      service.stock[owner]--;
      service.coins[owner] += 4;
      accepted.add(id);
      events.push(id + ' committed');
    } else events.push(id + ' declined');
  }
  if (delivery !== 'request lost') commit(intents[first]);
  if (delivery !== 'normal') events.push(delivery);
  const other = intents[1 - first];
  if (other) commit(other);
  if (delivery !== 'normal') commit(intents[first]);

  // This toy service resolves a refresh by replacing provisional local balances.
  for (const device of clients.keys()) clients[device] = structuredClone(service);
  const reads = { service, a: clients[0], b: clients[1], fresh: structuredClone(service) };
  const expected = { stock: [0, 0], coins: [...coins] };
  const mismatches = Object.keys(reads).filter(key => !isDeepStrictEqual(reads[key], expected));
  return { events, reads, expected, mismatches };
}

const entry = process.argv[1];
if (entry && entry !== '-' && existsSync(entry) && realpathSync(entry) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length > 1 || (args.length && args[0] !== '--fault')) throw new Error('Usage: node sale-replay.mjs [--fault]');
  let checked = 0, failed = 0;
  for (const spec of scenarios()) {
    const result = simulate(spec, args.includes('--fault'));
    checked++;
    if (result.mismatches.length) {
      failed++;
      console.log(JSON.stringify({ spec, ...result }));
    }
  }
  console.log(JSON.stringify({ synthetic: true, checked, failed }));
  if (failed) process.exitCode = 1;
}
