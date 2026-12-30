# One token of volume on a TVL of 10001 is still zero turnover

Turnover is `floor(volume * 10000 / tvl)`. The tag `volume-above-tvl` starts at `10000` bps, which includes a volume equal to TVL.

| TVL | Volume | Turnover | Tag |
| --- | --- | --- | --- |
| `10000` | `1` | `1` bps | none |
| `10001` | `1` | `0` bps | `no-turnover` |
| `10001` | `2` | `1` bps | none |
| `100` | `99` | `9900` bps | none |

`volumeForTurnover(10001, 1)` returns `2`, because `1` still floors to `0`. Two equal books have a delta of `0`, and neither is ranked higher.

These numbers are arguments. This file does not read a pool.
