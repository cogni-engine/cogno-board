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
    expect(persistOrder).toHaveBeenCalledWith(100);
  });

  it('is a no-op when a column is dropped on itself', () => {
    const board = renderBoard();
    const order = columnOrder(board);
    dragColumn(board, 1, 1);
    expect(columnOrder(board)).toEqual(order);
    expect(persistOrder).not.toHaveBeenCalled();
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

  it('shows a ghost that follows the pointer while dragging', () => {
    const board = renderBoard();
    firePointer(board.getByText('Linear import'), 'pointerdown');
    firePointer(document, 'pointermove');
    expect(board.container.querySelector('.drag-ghost')?.textContent).toBe(
      'Linear import'
    );
    firePointer(document, 'pointerup');
    expect(board.container.querySelector('.drag-ghost')).toBeNull();
  });

  it('highlights the column under the pointer', () => {
    const board = renderBoard();
    firePointer(board.getByText('Linear import'), 'pointerdown');
    const columns = board.container.querySelectorAll('.column');
    firePointer(columns[2], 'pointerover');
    expect(columns[2].className).toContain('is-over');
    firePointer(document, 'pointerup');
    expect(columns[2].className).not.toContain('is-over');
  });
});
