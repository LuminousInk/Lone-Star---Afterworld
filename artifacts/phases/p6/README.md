# Measuring Texas campaigns

Use Node 24 and run one sweep at a time. The annual simulation uses all 10 game phases and the legal command interface. Each world begins shrouded with one settlement and two bands for the chosen origin. The bot chooses how to explore, spend, trade, fight and react to council votes. The player controller and five governments have different priorities. The measured results describe this policy and these seeds. They cannot predict a human player's odds.

| Campaigns | Seeds | Starts | Days observed | Mean per year | Slowest | Largest winner share |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 50 | 2077–2126 | Five main, 10 each | 18,250 | 55.37 ms | 109.98 ms | 32% |
| 25 | 2077–2101 | Five main, 5 each | 9,125 | 62.36 ms | 114.76 ms | 32% |
| 78 | 6100–6177 | All 39, twice each | 28,470 | 68.64 ms | 178.62 ms | 29.49% |
| 250 | 85000–85249 | Five main, 50 each | 91,250 | 49.27 ms | 202.89 ms | 34.4% |

The 25-seed gate repeats the first half of the 50-seed test. The 250-campaign check uses a separate set reserved until tuning was complete.

## Main sweep

| Government | Wins out of 50 | Share | Wins when player-controlled out of 10 |
| --- | ---: | ---: | ---: |
| Texan Brotherhood | 13 | 26% | 5 |
| Lone Star | 9 | 18% | 7 |
| Alamo Chapter | 5 | 10% | 5 |
| Unity of Austin | 16 | 32% | 8 |
| Shale’s Army | 7 | 14% | 4 |

There were 34 trade-node victories, 8 victories at the opposing seat and 8 government collapses. The other-seat wins split evenly between taking Dallas and taking Fort Stockton. The ultimatum occurred in all 50 campaigns. By the first verdict, the active player earned at least 12 Customs, unlocked at least 6 Ideas, finished at least 5 research projects and saw at least 6 crises. Four of the 78 extended-roster games reached the final leadership count on day 365.

## How to read the results

1. A first run saves the natural ending, then the same daily workload continues through day 365 in observation mode. Each seed counts once. Every victory and progression figure uses the first ending.
2. An independent ordinary run saves and reloads mid-campaign, then stops at its first verdict. Its complete state hash must match the first run at that point. A final record must also survive export and import. A finished clock must refuse further turns.
3. Timings cover setup, rival orders, player decisions, the ten daily phases and copying the first ending. Five warm-up years run before measurement. The separate replay, checksums and file writes are outside the measured interval. Every measured year must finish below 300 ms.

## Calibration

The first controller pursued the five markets and missed Fort Stockton. When it started scouting directly toward the capital, 142 of 250 development campaigns ended by taking the opposing seat. A revised mobilization spends up to 100 available scrap on defenses. The test player now considers needs, carried supplies, its norms, actual raids and the enemy garrison before launching a counterattack. It can renounce tribute once a healthy coalition is ready. A conquest that takes the final player settlement credits its attacker. The rival AI still uses the player's command validation and surveyed routes.

## Reproduction

```sh
node scripts/run-sim-sweep.mjs --seeds 50 --days 365
node scripts/run-sim-sweep.mjs --seeds 25 --days 365
node scripts/run-sim-sweep.mjs --seeds 78 --days 365 --first 6100 --roster all
node scripts/run-sim-sweep.mjs --seeds 250 --days 365 --first 85000 --out artifacts/phases/p6/holdout-250.json
```
