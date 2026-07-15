import { fireEvent, render, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { BoardView } from './BoardView';
import { persistOrder } from './persistOrder';
import type { ColumnData } from './types';

vi.mock('./persistOrder', () => ({
  persistOrder: vi.fn(() => Promise.resolve()),
}));

const seed = (): ColumnData[] => [
  {
    id: 'backlog',
    title: 'Backlog',
    index: 100,
    cards: [{ id: 'c1', title: 'Linear import' }],
  },
  { id: 'progress', title: 'In Progress', index: 200, cards: [] },
  { id: 'review', title: 'In Review', index: 300, cards: [] },
  { id: 'done', title: 'Done', index: 400, cards: [] },
];

type Board = ReturnType<typeof render>;

const renderBoard = (): Board => render(<BoardView initialColumns={seed()} />);

/** jsdom has no PointerEvent; a MouseEvent carries `button` and the same
 *  type string, which is all the drag layer reads. */
const firePointer = (target: Document | Element, type: string) =>
  fireEvent(target, new MouseEvent(type, { bubbles: true, button: 0 }));

/** Column titles in on-screen order. */
function columnOrder(board: Board): string[] {
  return [...board.container.querySelectorAll('.column-head h2')].map(
    heading => heading.textContent ?? ''
  );
}

/** Drag the column at `from` and drop it over the column at `to`. */
function dragColumn(board: Board, from: number, to: number) {
  const handles = board.getAllByRole('button', { name: /^Drag / });
  firePointer(handles[from], 'pointerdown');
  const columns = board.container.querySelectorAll('.column');
  if (to !== from) firePointer(columns[to], 'pointerover');
  firePointer(document, 'pointerup');
}

describe('BoardView', () => {
  beforeEach(() => {
    vi.mocked(persistOrder).mockClear();
  });

  it('renders the seeded columns in order', () => {
    const board = renderBoard();
    expect(columnOrder(board)).toEqual([
      'Backlog',
      'In Progress',
      'In Review',
      'Done',
    ]);
  });

  it('reorders columns on drop', () => {
    const board = renderBoard();
    dragColumn(board, 0, 2);
    expect(columnOrder(board)).toEqual([
      'In Progress',
      'In Review',
      'Backlog',
      'Done',
    ]);
    expect(persistOrder).toHaveBeenCalledTimes(1);
  });

  it('moves a card to the column it is dropped on', () => {
    const board = renderBoard();
    firePointer(board.getByText('Linear import'), 'pointerdown');
    const columns = board.container.querySelectorAll('.column');
    firePointer(columns[1], 'pointerover');
    firePointer(document, 'pointerup');
    expect(
      within(columns[1] as HTMLElement).getByText('Linear import')
    ).toBeDefined();
  });
});
