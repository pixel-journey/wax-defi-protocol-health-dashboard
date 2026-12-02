import { describe, expect, it } from "vitest";
import { compareTurnover, labels, volumeForTurnover } from "./health";

describe("protocol labels", () => {
  it("names a thin book and a turnover in bps", () => {
    expect(labels(1000, 100, 2)).toEqual({ turnoverBps: 1000, tags: ["few-lps"] });
  });

  it("does not divide by zero TVL", () => {
    expect(labels(0, 5, 4)).toEqual({ turnoverBps: null, tags: ["volume-without-tvl"] });
    expect(labels(0, 0, 2)).toEqual({ turnoverBps: null, tags: ["few-lps"] });
  });

  it("marks three LPs as enough, zero turnover, and volume at or above TVL", () => {
    expect(labels(1000, 100, 3)).toEqual({ turnoverBps: 1000, tags: [] });
    expect(labels(1000, 0, 4)).toEqual({ turnoverBps: 0, tags: ["no-turnover"] });
    expect(labels(100, 100, 4)).toEqual({ turnoverBps: 10_000, tags: ["volume-above-tvl"] });
    expect(labels(100, 200, 4)).toEqual({ turnoverBps: 20_000, tags: ["volume-above-tvl"] });
  });

  it("volumeForTurnover meets the target, and may overshoot a small one", () => {
    const exact = volumeForTurnover(1000, 1000);
    expect(exact.ok).toBe(true);
    if (!exact.ok) return;
    expect(exact.volume).toBe(100);
    expect(labels(1000, exact.volume, 4).turnoverBps).toBe(1000);

    const tiny = volumeForTurnover(1000, 1);
    expect(tiny.ok).toBe(true);
    if (!tiny.ok) return;
    expect(tiny.volume).toBe(1);
    expect(labels(1000, tiny.volume, 4).turnoverBps).toBeGreaterThanOrEqual(1);
    expect(volumeForTurnover(0, 1000).ok).toBe(false);
  });

  it("compareTurnover ranks the thin book below volume-above-tvl", () => {
    const row = compareTurnover(
      { tvl: 1000, volume: 100, lps: 2 },
      { tvl: 100, volume: 200, lps: 4 }
    );
    expect(row.ok).toBe(true);
    if (!row.ok) return;
    expect(row.bpsDelta).toBe(1000 - 20_000);
    expect(row.aHigher).toBe(false);
    expect(compareTurnover({ tvl: 0, volume: 5, lps: 4 }, { tvl: 100, volume: 1, lps: 4 }).ok).toBe(
      false
    );
  });
});
