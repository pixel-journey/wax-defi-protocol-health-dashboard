import { describe, expect, it } from "vitest";
import { compareTurnover, labels, volumeForTurnover } from "./health";

describe("one token of volume can still be zero turnover", () => {
  it("needs two tokens on a TVL of 10001 to reach 1 bps", () => {
    expect(labels(10_000, 1, 4)).toEqual({ turnoverBps: 1, tags: [] });
    expect(labels(10_001, 1, 4)).toEqual({ turnoverBps: 0, tags: ["no-turnover"] });
    const need = volumeForTurnover(10_001, 1);
    expect(need).toEqual({ ok: true, volume: 2 });
    expect(labels(10_001, 2, 4).turnoverBps).toBe(1);
    expect(labels(100, 99, 4)).toEqual({ turnoverBps: 9900, tags: [] });
    const same = compareTurnover(
      { tvl: 100, volume: 50, lps: 4 },
      { tvl: 100, volume: 50, lps: 4 },
    );
    expect(same.ok).toBe(true);
    if (!same.ok) return;
    expect(same.bpsDelta).toBe(0);
    expect(same.aHigher).toBe(false);
  });
});
