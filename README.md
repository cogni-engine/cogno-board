# Cogno Board

The drag-and-drop task board that powers [Cogno](https://cogno.app), extracted
as a standalone React component. No drag library — a small pointer-event layer
drives both card moves and column reordering, so the component stays
dependency-free and testable in jsdom.

```
npm install
npm run dev       # board with seeded demo data on http://localhost:5173
npm test          # vitest (jsdom)
npm run lint      # eslint
npm run build     # tsc + vite
```

## Layout

- `src/board/BoardView.tsx` — the component: columns, cards, and the pointer
  drag layer (`pointerdown` on a card or a column handle, `pointerover` to
  resolve the target, `pointerup` to commit)
- `src/board/types.ts` — `ColumnData` / `CardData`
- `src/board/persistOrder.ts` — optimistic order persistence; the UI reorders
  immediately and the API catches up in the background
- `src/App.tsx` — a seeded demo shell in Cogno's dark theme

## Usage

```tsx
import { BoardView } from './board/BoardView';

<BoardView initialColumns={columns} />;
```

`initialColumns` is a `ColumnData[]`; each column carries its persisted order
key in `index` and its `cards`.

---

*This is the board component featured in Cogno's public demo; the repository
is its real, working codebase.*
