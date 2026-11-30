# Tidewatch on the platform

## Architecture

- A prebuilt Godot 4.7.2 web export in `game/` (GL Compatibility, single-threaded, engine
  gzipped). `npm run build` copies it and `public/` into `dist/`.
- The Godot project is private. To make a new build, in that project:
  `node web/export.mjs --out <this repository>/game`.
- Saves: Godot's `user://` in the browser's storage (progress and play records) and
  `localStorage` `pg:tidewatch:locale`. Do not rename them.

## Platform rules

Read on 2026-12-01 from `procrastinate-games/game-template` at
`839aed41fadd5b93cc9985c454ab9812405a6c0e`.

## Exceptions from the platform rules

- **Desktop only: approved by the owner on 2026-12-01.** The game is released for computers
  with a keyboard; there are no touch controls, and `supportedDevices` says `desktop`. Adding
  touch controls ends this exception.
