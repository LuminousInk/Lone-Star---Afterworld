# Texas offline build

- The owner authorized a public Git push to LuminousInk/Lone-Star---Afterworld. Keep personal saves, credentials and machine files private. No paid services, hosted gameplay or tracking.
- Use a local feature branch. Verify the named destination and account access before pushing. Record each completed gate in RESUME_STATE.md and preserve the four gate tags.
- Keep src/sim independent of time, the DOM, WebGL and browser storage. Use integer tenths for quantities, discrete pieces for gear, explicit seeded random streams and a versioned portable state.
- The supplied handoff is the source for scenario lore. Keep game logic original, use licensed tools, and retain applicable notices in the downloadable file.
- Rebuild with npm run build. Test with npm test, npm run sweep and npm run verify before labeling a changed build verified.
