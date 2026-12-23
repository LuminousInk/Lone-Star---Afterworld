# Measuring Texas campaigns

Use Node 24 and run one sweep at a time. The annual simulation uses all 10 game phases and the legal command interface. Each world begins shrouded with one settlement and two bands for the chosen origin. The bot chooses how to explore, spend, trade, fight and react to council votes. The player controller and five governments have different priorities. The measured results describe this policy and these seeds. They cannot predict a human player's odds.

| Campaigns | Seeds | Starts | Days observed | Mean per year | Slowest | Largest winner share |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| [50, P6](../../sim-sweep-50.json) | 2077–2126 | Five main, 10 each | 18,250 | 115.019 ms | 230.116 ms | 36% |
| [50, P7](../p7/annual.json) | 2077–2126 | Five main, 10 each | 18,250 | 113.329 ms | 217.536 ms | 36% |
| [25](../../sim-sweep-25.json) | 2077–2101 | Five main, 5 each | 9,125 | 113.644 ms | 177.461 ms | 32% |
| [78](../../sim-sweep-78-all.json) | 6100–6177 | All 39, twice each | 28,470 | 117.183 ms | 264.835 ms | 23.08% |
| [250](holdout-250.json) | 85000–85249 | Five main, 50 each | 91,250 | 86.906 ms | 203.978 ms | 29.2% |

The 25-seed gate repeats the first half of the 50-seed test. The 250-campaign check repeats a different set from the original release. Its seeds do not overlap the main sweep.

## Main sweep

| Government | Wins out of 50 | Share | Wins when player-controlled out of 10 |
| --- | ---: | ---: | ---: |
| Texan Brotherhood | 6 | 12% | 6 |
| Lone Star | 18 | 36% | 9 |
| Alamo Chapter | 8 | 16% | 7 |
| Unity of Austin | 11 | 22% | 7 |
| Shale’s Army | 7 | 14% | 6 |

There were 35 trade-node victories, 13 victories at the opposing seat, one collapse and one year-end verdict. Three of the opposing-seat wins went to Shale. The Dominion mobilized in all 50 campaigns. By the first verdict, the automated player had earned at least 16 Customs, unlocked at least seven Ideas, completed at least six research projects and faced at least four crises.

The P6 and P7 runs matched all 50 first-verdict hashes and all 50 end-of-year hashes. Each met the 300 ms target for every seed. The [timing log](../p7/timing-samples.json) also records the slower trials on the shared machine. Across the last three trials, 149 of 150 years met the target. Seed 2081 in the middle trial took 331.695 ms. Across all 20 trials, 963 of 1,000 years met the target. The simulation produced identical results every time.

These timings measure the headless simulation. Rendering and browser interaction cost additional time.

Each of the five main nations gets ten campaigns as the automated player in the main sweep. Lone Star performed best here and in the 250-seed set. The evidence supports the requested ceiling on any one faction’s share. Results vary with the starting council, seed and strategy.

## How to read the results

1. A first run saves the natural ending, then the same daily workload continues through day 365 in observation mode. Each seed counts once. Every victory and progression figure uses the first ending.
2. An independent ordinary run saves and reloads mid-campaign, then stops at its first verdict. Its complete state hash must match the first run at that point. A final record must also survive export and import. A finished clock must refuse further turns.
3. Timings cover setup, rival orders, player decisions, the ten daily phases and copying the first ending. Five warm-up years run before measurement. The separate replay, checksums and file writes are outside the measured interval. Every measured year must finish below 300 ms.

## Calibration

The first controller pursued the five markets and missed Fort Stockton. When it started scouting directly toward the capital, 142 of 250 development campaigns ended by taking the opposing seat. A revised mobilization spends up to 100 available scrap on defenses. The test player now considers needs, carried supplies, its norms, actual raids and the enemy garrison before launching a counterattack. It can renounce tribute once a healthy coalition is ready. A conquest that takes the final player settlement credits its attacker. The rival AI still uses the player's command validation and surveyed routes.

## Reproduction

Run these commands from the project root to keep your measurements separate from the release reports. Use `node scripts/check-game.mjs` for an independent replay of the 50 seeds and a comparison with every recorded trial.

```sh
mkdir -p .work/benchmark
node scripts/run-sim-sweep.mjs --seeds 50 --days 365 --out .work/benchmark/main.json
node scripts/run-sim-sweep.mjs --seeds 50 --days 365 --out .work/benchmark/repeat.json
node scripts/run-sim-sweep.mjs --seeds 25 --days 365 --out .work/benchmark/short.json
node scripts/run-sim-sweep.mjs --seeds 78 --days 365 --first 6100 --roster all --out .work/benchmark/all.json
node scripts/run-sim-sweep.mjs --seeds 250 --days 365 --first 85000 --out .work/benchmark/holdout.json
```
