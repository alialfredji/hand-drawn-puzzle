# Hand-drawn Puzzle

A nonogram (picture logic) puzzle game in the browser, drawn in a hand-sketched style.

- For anyone who likes nonograms, or wants a small example of a React game built with [sketchbook-ui](https://www.npmjs.com/package/sketchbook-ui).
- Play it at [zayl.dev/hand-drawn-puzzle](https://zayl.dev/hand-drawn-puzzle/).

## How to play

- Pick one of 15 puzzles: 5x5 and 10x10, easy to hard.
- The numbers next to each row and column tell you the runs of filled cells in that line.
- Click to fill a cell. Right-click, or switch to Mark mode, to cross out a cell.
- Drag to fill or mark several cells at once.
- Use Undo, Reset, or up to 3 hints per puzzle.
- Your progress is saved in the browser.

## Quick start

You need Node.js.

```bash
git clone https://github.com/alialfredji/hand-drawn-puzzle
cd hand-drawn-puzzle
npm install
npm run dev
```

Other scripts:

- `npm run build`: build the site into `dist/`.
- `npm run preview`: serve the built site locally.
- `npm run lint`: run ESLint.
- `npm run deploy`: build and publish `dist/` to the `gh-pages` branch (GitHub Pages).

## How it works

- React, TypeScript and Vite.
- Puzzles live in `src/puzzles.ts`. Game state is in `src/hooks/useNonogram.ts`.
- `generate.cjs` is the script that first wrote the files in `src/`. Running it again overwrites them.

Status: small side project.
