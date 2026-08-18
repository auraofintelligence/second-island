// Building the island: one function everything else in this repository calls.
//
// The instruments, the page and the gate all have to run the same world, or they are measuring
// different things and their agreement means nothing. So there is exactly one place where a World
// is constructed, packs are loaded and systems are registered, and it is here.
//
// Stage 0 registers two systems, solar and tide, because an instrument cannot be validated against
// nothing and those two are physics rather than invention. Adding a system is a line in
// `registerSystems` below, and the world's own ordering rule means adding one cannot move another
// one's numbers.

import { World, DEFAULT_EPOCH } from '../kernel/world.js';
import { loadPacks, loadSourceIds, validatePacks } from './data.js';
import { registerSolar, SITE_DUNWICH } from '../systems/solar.js';
import { registerTide } from '../systems/tide.js';

/** The packs stage 0 needs. Short on purpose: real data arrives at stage 2 and arrives real. */
export const STAGE_0_PACKS = ['tide'];

/**
 * The island reference site, read out of the tide pack's standard port record.
 *
 * The coordinate lives in a pack rather than in code so that it carries its provenance, and
 * src/systems/solar.js also holds it as a constant so that the system runs standalone. Two copies
 * of a number is a bug waiting to happen, so they are compared here and a disagreement stops the
 * build rather than quietly lighting the island from the wrong place.
 */
export function siteFrom(packs) {
  const port = packs && packs.tide && packs.tide.port;
  if (!port) return { ...SITE_DUNWICH };
  const site = {
    name: port.name,
    lat: port.lat,
    lon: port.lon,
    utcOffsetMinutes: port.utcOffsetMinutes,
    source: port.source,
    locator: port.locator
  };
  const drift = Math.max(Math.abs(site.lat - SITE_DUNWICH.lat), Math.abs(site.lon - SITE_DUNWICH.lon));
  if (!(drift <= 0)) {
    throw new Error(
      'the island site in data/tide.json and the constant in src/systems/solar.js disagree: '
      + `pack ${site.lat}, ${site.lon} against code ${SITE_DUNWICH.lat}, ${SITE_DUNWICH.lon}. `
      + 'Fix the code constant to match the pack, because the pack is the one with provenance.'
    );
  }
  return site;
}

/**
 * Register stage 0's systems on a world that already exists. Separated from buildIsland so a tool
 * can build a world by hand, shuffle the registration order and still get the same island.
 */
export function registerSystems(world, packs, opts = {}) {
  const order = opts.shuffle ? ['tide', 'solar'] : ['solar', 'tide'];
  const site = siteFrom(packs);
  for (const name of order) {
    if (name === 'solar') registerSolar(world, { site });
    if (name === 'tide') registerTide(world, { pack: packs.tide });
  }
  return world;
}

/**
 * Build the island from packs already in hand. Synchronous, which is what the determinism and
 * headless instruments want: no await inside a measured loop.
 *
 * @param {Object<string, object>} packs
 * @param {object} [opts] seed, epoch, strict, now, capacity, shuffle, boot
 * @returns {World} booted unless opts.boot is false
 */
export function buildIslandWith(packs, opts = {}) {
  const world = new World({
    seed: opts.seed ?? 19770614,
    epoch: opts.epoch ?? DEFAULT_EPOCH,
    strict: opts.strict ?? false,
    now: opts.now ?? null,
    capacity: opts.capacity ?? 1024
  });
  world.packs = packs;
  registerSystems(world, packs, opts);
  if (opts.boot !== false) world.boot();
  return world;
}

/**
 * Load the packs and build the island. Async because a browser reads its packs over fetch.
 *
 * @param {object} [opts] everything buildIslandWith takes, plus:
 *   packs: pack names to load, default STAGE_0_PACKS
 *   validate: check every record against the record type before booting, default true. A pack that
 *     fails is not loaded past this point: a record without provenance is not a small problem to be
 *     logged, it is the one thing this repository exists to refuse.
 * @returns {Promise<World>}
 */
export async function buildIsland(opts = {}) {
  const names = opts.packs || STAGE_0_PACKS;
  const packs = await loadPacks(names);
  if (opts.validate !== false) {
    const sourceIds = await loadSourceIds();
    const problems = validatePacks(packs, sourceIds);
    if (problems.length) {
      throw new Error('the packs did not pass the record check:\n  ' + problems.join('\n  '));
    }
  }
  return buildIslandWith(packs, opts);
}

export { DEFAULT_EPOCH };
