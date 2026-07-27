import { useEffect, useRef, useState } from 'react';

import { persistOrder } from './persistOrder';
import type { ColumnData } from './types';
import './board.css';

/** What the pointer was last over during a drag. A same-position drop never
 *  crosses a column boundary, so a drag can end with no target at all. */
interface DropTarget {
  id: string;
}

interface DragEndEvent {
  active: { id: string };
  over?: DropTarget;
}

/** Move the column at `from` so it lands in slot `to`. */
function splice(columns: ColumnData[], from: number, to: number): ColumnData[] {
  const next = columns.slice();
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

/** Move a card to the end of another column. */
function moveCard(
  columns: ColumnData[],
  cardId: string,
  toColumnId: string
): ColumnData[] {
  const fromColumn = columns.find(column =>
    column.cards.some(card => card.id === cardId)
  );
  const card = fromColumn?.cards.find(c => c.id === cardId);
  if (!fromColumn || !card || fromColumn.id === toColumnId) return columns;
  return columns.map(column => {
    if (column.id === fromColumn.id)
      return { ...column, cards: column.cards.filter(c => c.id !== cardId) };
    if (column.id === toColumnId)
      return { ...column, cards: [...column.cards, card] };
    return column;
  });
}

export interface BoardViewProps {
  initialColumns: ColumnData[];
}

export function BoardView({ initialColumns }: BoardViewProps) {
  const [columns, setColumns] = useState(initialColumns);
  const [draggingColumn, setDraggingColumn] = useState<string | null>(null);
  const [draggingCard, setDraggingCard] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const [pointer, setPointer] = useState<{ x: number; y: number } | null>(null);
  const overRef = useRef<DropTarget | undefined>(undefined);

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    const from = columns.findIndex(c => c.id === active.id);
    const to = columns.findIndex(c => c.id === over?.id);
    if (from === -1 || to === -1 || from === to) return;
    const next = splice(columns, from, to);
    setColumns(next);
    void persistOrder(next[to].index);
  };

  useEffect(() => {
    if (!draggingColumn && !draggingCard) return;
    const endDrag = () => {
      if (draggingColumn) {
        onDragEnd({ active: { id: draggingColumn }, over: overRef.current });
      } else if (draggingCard && overRef.current) {
        setColumns(moveCard(columns, draggingCard, overRef.current.id));
      }
      overRef.current = undefined;
      setDraggingColumn(null);
      setDraggingCard(null);
      setOverId(null);
      setPointer(null);
    };
    const trackPointer = (e: PointerEvent) =>
      setPointer({ x: e.clientX, y: e.clientY });
    document.addEventListener('pointerup', endDrag);
    document.addEventListener('pointermove', trackPointer);
    return () => {
      document.removeEventListener('pointerup', endDrag);
      document.removeEventListener('pointermove', trackPointer);
    };
  });

  const beginColumnDrag = (id: string) => (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    overRef.current = undefined;
    setDraggingColumn(id);
  };

  const beginCardDrag = (id: string) => (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    overRef.current = undefined;
    setDraggingCard(id);
  };

  const registerOver = (id: string) => () => {
    if (!draggingColumn && !draggingCard) return;
    overRef.current = { id };
    setOverId(id);
  };

  const ghostColumn = draggingColumn
    ? columns.find(c => c.id === draggingColumn)
    : undefined;
  const ghostCard = draggingCard
    ? columns.flatMap(c => c.cards).find(c => c.id === draggingCard)
    : undefined;

  return (
    <div className="board">
      {columns.map(column => (
        <section
          key={column.id}
          aria-label={column.title}
          className={
            'column' +
            (draggingColumn === column.id ? ' is-dragging' : '') +
            (overId === column.id && draggingColumn !== column.id
              ? ' is-over'
              : '')
          }
          onPointerOver={registerOver(column.id)}
        >
          <header className="column-head">
            <button
              type="button"
              className="column-handle"
              aria-label={`Drag ${column.title}`}
              onPointerDown={beginColumnDrag(column.id)}
            >
              ⠿
            </button>
            <h2>{column.title}</h2>
            <span className="column-count">{column.cards.length}</span>
          </header>
          <ul className="cards">
            {column.cards.map(card => (
              <li
                key={card.id}
                className={
                  'card' + (draggingCard === card.id ? ' is-dragging' : '')
                }
                onPointerDown={beginCardDrag(card.id)}
              >
                <p className="card-title">{card.title}</p>
                {(card.tag ?? card.assignee) && (
                  <p className="card-meta">
                    {card.tag && <span className="card-tag">{card.tag}</span>}
                    {card.assignee && (
                      <span className="card-assignee">{card.assignee}</span>
                    )}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
      {pointer && (ghostCard ?? ghostColumn) && (
        <div className="drag-ghost" style={{ left: pointer.x, top: pointer.y }}>
          {ghostCard ? ghostCard.title : ghostColumn?.title}
        </div>
      )}
    </div>
  );
}
