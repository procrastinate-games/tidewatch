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

## Not checked

- A real deployment.
- Safari, Firefox and phones; a gamepad in the browser.
- Sound in the browser by ear (only that a signal reaches the speakers).
