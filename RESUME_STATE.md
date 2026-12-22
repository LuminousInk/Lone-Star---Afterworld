# Afterworld × OWB Texas

Working branch `feature/afterworld-texas-3d` in a private local repository. The supplied attachment was saved unchanged as `Ashfall-Texas-OWB-Handoff.md` and read before implementation. The workspace had no checkout or origin and the GitHub CLI returned HTTP 401. No upload or deployment.

## Gate 0 · verified

- Runner has Node v24.22.3, npm 11.19.1 and Debian Chromium 156.0.8078.79. HTTPS worked. Vendored Three.js r170 (MIT), TopoJSON client, polylabel, tinyqueue, ZzFX, Game-icons glyphs, a 680-point Census-derived state polygon, six Natural Earth rivers and a 512×512 elevation grid.
- Managed system Chromium and Playwright Chromium rejected file navigation with ERR_BLOCKED_BY_ADMINISTRATOR. The project-local Chrome for Testing 141.0.7390.54 ran the standalone prototype over file:// with ANGLE SwiftShader and WebGL2. No machine policy was changed.
- `node scripts/gate0.mjs` passed. A real click changed the raycast highlight. Zero console, GL, shader and network errors. See `artifacts/gate0/report.json` and the inspected 1366×768 PNG. Tag `gate0-3d-verified`.
- Next up is the deterministic simulation and its Node tests.

## Gate 1 · verified

- Implemented the 48-region scenario, five origins, physical gear/stores, migration and convoys, survivor needs, customs, law slots, field research, crisis branches, political and military endings, and command-driven rivals. All run in ten phases without a UI. Non-player war and treaty timing was adjusted after early test campaigns ended before the Dominion could mobilize.
- The command `node --test tests/sim.determinism.test.mjs tests/sim.afterworld.test.mjs` passed all 22 cases. Results are in `artifacts/gate1/results.txt`. The suite checks FNV-1a vectors, stream independence, save replay through a campaign, invariants, frontiers, crisis branches, coalition/tribute, convoy interception, gear conservation, casualties and the end conditions.
- Stores, meters and Pride are in tenths. People and equipment are indivisible. Origin leaders represent their bands unless the supplied handoff names a second figure. Later outcomes are game choices, not claims of new canon.
- Tag `gate1-sim-verified`. Next up is the final WebGL2 renderer and interface.
