/**
 * football-tournament-bracket
 * Seeded single-elimination bracket generator for football tournaments.
 * Gerador de chaveamento mata-mata com cabeças de chave.
 */

function nextPowerOfTwo(n) {
  let p = 1;
  while (p < n) p *= 2;
  return p;
}

/** Standard seeding order: 1 vs last, 2 vs second-last, etc., balanced across halves. */
export function seedOrder(size) {
  if (!Number.isInteger(size) || size < 2 || (size & (size - 1)) !== 0) {
    throw new RangeError("size must be a power of two >= 2");
  }
  let order = [1, 2];
  while (order.length < size) {
    const sum = order.length * 2 + 1;
    const next = [];
    for (const seed of order) next.push(seed, sum - seed);
    order = next;
  }
  return order;
}

function shuffled(list, random) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Create a bracket. Teams are seeded in the order given (first = seed 1),
 * unless options.shuffle is true. Top seeds receive byes when the team
 * count is not a power of two.
 *
 * @param {Array<string|{name:string}>} teams at least 2 teams
 * @param {{shuffle?: boolean, random?: () => number}} [options]
 * @returns {{size:number, rounds:Array<Array<object>>, champion:(string|null)}}
 */
export function createBracket(teams, options = {}) {
  if (!Array.isArray(teams) || teams.length < 2) {
    throw new RangeError("at least 2 teams are required");
  }
  const names = teams.map((t) => (typeof t === "string" ? t : t?.name));
  if (names.some((n) => typeof n !== "string" || n.trim() === "")) {
    throw new TypeError("every team needs a non-empty name");
  }
  if (new Set(names).size !== names.length) {
    throw new RangeError("team names must be unique");
  }
  const seeded = options.shuffle
    ? shuffled(names, options.random ?? Math.random)
    : [...names];

  const size = nextPowerOfTwo(seeded.length);
  const order = seedOrder(size);
  const bySeed = (seed) => seeded[seed - 1] ?? null; // null = bye

  const rounds = [];
  const totalRounds = Math.log2(size);
  for (let r = 0; r < totalRounds; r++) {
    const matches = [];
    const count = size / 2 ** (r + 1);
    for (let m = 0; m < count; m++) {
      matches.push({
        id: `R${r + 1}M${m + 1}`,
        round: r + 1,
        home: null,
        away: null,
        winner: null,
      });
    }
    rounds.push(matches);
  }
  // Fill round 1 from seeding order; a bye advances the opponent immediately.
  rounds[0].forEach((match, i) => {
    match.home = bySeed(order[i * 2]);
    match.away = bySeed(order[i * 2 + 1]);
    if (match.home && !match.away) match.winner = match.home;
    if (match.away && !match.home) match.winner = match.away;
  });
  const bracket = { size, rounds, champion: null };
  propagate(bracket);
  return bracket;
}

function propagate(bracket) {
  for (let r = 0; r < bracket.rounds.length - 1; r++) {
    bracket.rounds[r].forEach((match, i) => {
      if (!match.winner) return;
      const next = bracket.rounds[r + 1][Math.floor(i / 2)];
      if (i % 2 === 0) next.home = match.winner;
      else next.away = match.winner;
    });
  }
  const final = bracket.rounds[bracket.rounds.length - 1][0];
  bracket.champion = final.winner ?? null;
}

/** Record a match winner and advance them to the next round. */
export function recordResult(bracket, matchId, winner) {
  const match = bracket.rounds.flat().find((m) => m.id === matchId);
  if (!match) throw new RangeError(`unknown match: ${matchId}`);
  if (!match.home || !match.away) throw new Error(`match ${matchId} is not ready yet`);
  if (winner !== match.home && winner !== match.away) {
    throw new RangeError(`winner must be ${match.home} or ${match.away}`);
  }
  match.winner = winner;
  propagate(bracket);
  return bracket;
}

/** Matches ready to be played (both teams known, no winner yet). */
export function readyMatches(bracket) {
  return bracket.rounds.flat().filter((m) => m.home && m.away && !m.winner);
}
