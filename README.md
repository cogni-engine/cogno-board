# Relay

The team workboard. Columns, cards, and a drag layer that feels like holding
something — no drag library, no dependencies beyond React. A small
pointer-event layer drives both card moves and column reordering, so the
board stays dependency-free and testable in jsdom.

```
npm install
npm run dev       # Relay with seeded demo data on http://localhost:5173
npm test          # vitest (jsdom)
npm run lint      # eslint
npm run build     # tsc + vite
```

## Layout

- `src/board/BoardView.tsx` — the board: columns, cards, and the pointer
  drag layer (`pointerdown` on a card or a column handle, `pointerover` to
  resolve the target, `pointerup` to commit)
- `src/board/types.ts` — `ColumnData` / `CardData`
- `src/board/persistOrder.ts` — optimistic order persistence; the UI reorders
  immediately and the API catches up in the background
- `src/App.tsx` — the app shell, seeded with the team's own board

## Usage

```tsx
import { BoardView } from './board/BoardView';

<BoardView initialColumns={columns} />;
```

`initialColumns` is a `ColumnData[]`; each column carries its persisted order
key in `index` and its `cards`.

---

*Relay is the product built by the fictional team in
[Cogno](https://cogno.app)'s public demo; this repository is its real,
working codebase.*
