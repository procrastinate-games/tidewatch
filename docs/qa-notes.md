# Release checks

## 1.0.0, 2026-12-01

Done on an Apple M1 Max with Chrome 158, files served from the same computer.

- `npm test`, `npm run build`, `npm run smoke`; the platform's `check.mjs`. In a throwaway
  copy with status `hidden`: the platform's `validate.mjs` and `seo.mjs`, then the smoke
  test again.
- First visit: first picture 3.5 s, ready to start 13.7–13.8 s. Reload: 1.0 s and 1.8 s.
- All seven parts played through by a script in a throwaway build: one standstill over
  0.06 s, 0.1 s long, at the change to the ending.
- Languages: English and Russian, written and reread by an AI agent against the rules of the
  parts; no human or native speaker has reviewed them. Seen in the browser at 960 x 600,
  1280 x 760 and 1440 x 800; the version line, added later, was seen on the English title.

## Deployment of 1.0.0, 2026-12-01

- Deployed as `hidden` from commit `3779b07`, checked at
  <https://tidewatch.procrastinate.games/>, then published from commit `931e6d9`
  (tag `v1.0.0`). Both runs of the shared workflow passed.
- Live, empty Chrome profile, the same computer: first picture 4.2 s, ready to start
  14.6 s; reload 1.2 s and 2.0 s. No failed requests.
- The catalog lists the game. On its portal page it runs in a frame: "Let's play", a click on
  the game, and Space starts part 1.

## Not checked

- Full screen and the download of a play record inside the portal's frame.
- Safari, Firefox and phones; a gamepad in the browser.
- Sound in the browser by ear (only that a signal reaches the speakers).
