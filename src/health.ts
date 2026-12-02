/**
 * Labels from TVL, volume, and LP count.
 * The numbers are arguments. No pool is read.
 */

export type Labels = { turnoverBps: number | null; tags: string[] };

function assertInts(tvl: number, volume: number, lps: number): void {
  if (!Number.isInteger(tvl) || tvl < 0 || tvl > 1_000_000_000_000) {
    throw new Error("tvl must be an integer from 0 to 1000000000000");
  }
  if (!Number.isInteger(volume) || volume < 0 || volume > 1_000_000_000_000) {
    throw new Error("volume must be an integer from 0 to 1000000000000");
  }
  if (!Number.isInteger(lps) || lps < 0 || lps > 1_000_000) {
    throw new Error("lps must be an integer from 0 to 1000000");
  }
}

export function labels(tvl: number, volume: number, lps: number): Labels {
  assertInts(tvl, volume, lps);
  const tags: string[] = [];
  if (lps < 3) tags.push("few-lps");
  if (tvl === 0 && volume > 0) tags.push("volume-without-tvl");
  if (tvl === 0) return { turnoverBps: null, tags };
  const turnoverBps = Math.floor((volume * 10_000) / tvl);
  if (turnoverBps === 0) tags.push("no-turnover");
  if (turnoverBps >= 10_000) tags.push("volume-above-tvl");
  tags.sort();
  return { turnoverBps, tags };
}

/**
 * Smallest integer volume such that floor(volume * 10000 / tvl) >= targetBps.
 * The floor can overshoot a small target. TVL 0 is refused.
 */
export function volumeForTurnover(
  tvl: number,
  targetBps: number
): { ok: false; reason: string } | { ok: true; volume: number } {
  if (!Number.isInteger(tvl) || tvl < 1 || tvl > 1_000_000_000_000) {
    return { ok: false, reason: "tvl must be an integer from 1 to 1000000000000" };
  }
  if (!Number.isInteger(targetBps) || targetBps < 0 || targetBps > 1_000_000) {
    return { ok: false, reason: "targetBps must be an integer from 0 to 1000000" };
  }
  const volume = Math.ceil((tvl * targetBps) / 10_000);
  if (volume > 1_000_000_000_000) {
    return { ok: false, reason: "required volume exceeds 1000000000000" };
  }
  return { ok: true, volume };
}

/**
 * Two books that both have TVL. bpsDelta is a.turnoverBps - b.turnoverBps.
 * Not a protocol ranking.
 */
export function compareTurnover(
  a: { tvl: number; volume: number; lps: number },
  b: { tvl: number; volume: number; lps: number }
):
  | { ok: false; reason: string }
  | {
      ok: true;
      a: Labels;
      b: Labels;
      bpsDelta: number;
      aHigher: boolean;
    } {
  let la: Labels;
  let lb: Labels;
  try {
    la = labels(a.tvl, a.volume, a.lps);
    lb = labels(b.tvl, b.volume, b.lps);
  } catch (e) {
    return { ok: false, reason: e instanceof Error ? e.message : "invalid" };
  }
  if (la.turnoverBps === null || lb.turnoverBps === null) {
    return { ok: false, reason: "both books need TVL above 0" };
  }
  const bpsDelta = la.turnoverBps - lb.turnoverBps;
  return { ok: true, a: la, b: lb, bpsDelta, aHigher: bpsDelta > 0 };
}
