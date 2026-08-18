// Water level at the Dunwich standard port, or an honest nothing.
//
// This system is the stage 0 demonstration of the rule that generates most of the others: where a
// real value has not been obtained, the twin says so instead of producing something that looks
// right. The tide is the most tempting place on this island to break that rule. Almost every other
// system wants a number from it, a plausible curve is five lines of trigonometry, and nobody
// looking at a rising and falling line on a screen would ever ask where it came from.
//
// So: no constituents, no curve. `heightM` is null, `fed` is false, and the reason names what is
// missing. The two events are declared and never fire, which shows up in the world report as a dead
// seam, which is correct. A dead seam that is honest about why is worth more than a live one that
// is making it up.
//
// When the official harmonic table lands in data/tide.json the sum below runs unchanged: height at
// time t is the mean level plus the sum over constituents of amplitude times the cosine of the
// constituent's angular speed times the hours since the epoch, less its phase lag. The shape is
// here so that landing the data is the whole job, and so that the empty case is visibly the same
// code path rather than a placeholder somebody has to replace.

const DEG = Math.PI / 180;

/** Hours from 1970-01-01T00:00 in the port's own civil time. The argument the harmonics take. */
export function portHours(clock) {
  return clock.minuteAt() / 60;
}

/**
 * Water level from a harmonic table.
 * @param {Array<{amplitudeM:number, speedDegPerHour:number, phaseDeg:number}>} constituents
 * @param {number} meanLevelM
 * @param {number} hours
 * @returns {number|null} metres on the table's own datum, or null when the table is empty
 */
export function heightFrom(constituents, meanLevelM, hours) {
  if (!Array.isArray(constituents) || constituents.length === 0) return null;
  if (typeof meanLevelM !== 'number') return null;
  let h = meanLevelM;
  for (const c of constituents) {
    h += c.amplitudeM * Math.cos((c.speedDegPerHour * hours - c.phaseDeg) * DEG);
  }
  return h;
}

/**
 * Register the tide system.
 *
 * @param {import('../kernel/world.js').World} world
 * @param {object} [opts]
 * @param {object} [opts.pack] the parsed data/tide.json. Without it the system is unfed, which is
 *   also what it is with the pack as the pack stands today.
 */
export function registerTide(world, opts = {}) {
  const pack = opts.pack || null;
  // Only `constituents` is read. The pack's unverified_carry block is deliberately not consulted:
  // see data/tide.json for why those values exist and why nothing sums them.
  const constituents = pack && Array.isArray(pack.constituents) ? pack.constituents : [];
  const meanLevelM = pack && pack.datum && typeof pack.datum.value === 'number' ? pack.datum.value : null;
  const portName = pack && pack.port && pack.port.name ? pack.port.name : 'Dunwich, Minjerribah';

  const fed = constituents.length > 0 && meanLevelM !== null;
  const reason = fed
    ? ''
    : !pack
      ? 'no tide pack was loaded'
      : constituents.length === 0
        ? 'data/tide.json carries no harmonic constituents: the official table for this port has not been obtained'
        : 'data/tide.json carries constituents but no datum, so a height would have no zero';

  world.system({
    name: 'tide',
    order: 20,
    budgetMs: 0.5,
    emits: ['tide.high', 'tide.low'],
    state: {
      heightM: null,
      risingFalling: null,
      fed,
      reason,
      port: portName,
      constituentCount: constituents.length,
      lastTurnTick: null,
      lastTurnHeightM: null
    },

    boot(self, ctx) {
      if (!self.fed) return;
      self.heightM = heightFrom(constituents, meanLevelM, portHours(ctx.clock));
      self.risingFalling = trend(ctx);
    },

    // An unfed system does no work and reports nothing. It does not tick towards a number, it does
    // not hold a last known value, and it does not degrade into a sine. It stays null.
    tick(self, ctx) {
      if (!self.fed) return;
      const hours = portHours(ctx.clock);
      const previous = self.heightM;
      self.heightM = heightFrom(constituents, meanLevelM, hours);
      const was = self.risingFalling;
      self.risingFalling = trend(ctx);

      // A turn is the tick where the direction reverses. Reporting it on the reversal rather than
      // by searching ahead means the event is a thing that happened, at the tick it happened.
      if (was === 'rising' && self.risingFalling === 'falling') {
        self.lastTurnTick = ctx.tick;
        self.lastTurnHeightM = previous;
        ctx.emit('tide.high', { tick: ctx.tick, islandTime: ctx.clock.iso(), heightM: previous, port: portName });
      } else if (was === 'falling' && self.risingFalling === 'rising') {
        self.lastTurnTick = ctx.tick;
        self.lastTurnHeightM = previous;
        ctx.emit('tide.low', { tick: ctx.tick, islandTime: ctx.clock.iso(), heightM: previous, port: portName });
      }
    }
  });

  function trend(ctx) {
    const hours = portHours(ctx.clock);
    const ahead = heightFrom(constituents, meanLevelM, hours + 1 / 60);
    const behind = heightFrom(constituents, meanLevelM, hours - 1 / 60);
    if (ahead === null || behind === null) return null;
    if (ahead === behind) return 'slack';
    return ahead > behind ? 'rising' : 'falling';
  }

  return world;
}
