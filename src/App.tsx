import { BoardView } from './board/BoardView';
import type { ColumnData } from './board/types';
import './app.css';

const COLUMNS: ColumnData[] = [
  {
    id: 'backlog',
    title: 'Backlog',
    index: 100,
    cards: [
      {
        id: 'c-linear',
        title: 'Linear import — mapping editor',
        tag: 'integrations',
        assignee: 'SM',
      },
      {
        id: 'c-webhook',
        title: 'Rate-limit the webhook fan-out',
        tag: 'backend',
        assignee: 'JT',
      },
      {
        id: 'c-empty',
        title: 'Empty-state pass on Integrations',
        tag: 'design',
      },
    ],
  },
  {
    id: 'in-progress',
    title: 'In Progress',
    index: 200,
    cards: [
      {
        id: 'c-cards',
        title: 'Integration card alignment',
        tag: 'design',
        assignee: 'JT',
      },
      {
        id: 'c-funnel',
        title: 'Signup funnel instrumentation',
        tag: 'analytics',
        assignee: 'SM',
      },
    ],
  },
  {
    id: 'in-review',
    title: 'In Review',
    index: 300,
    cards: [
      {
        id: 'c-reorder',
        title: 'Board reorder crash fix',
        tag: 'bug',
        assignee: 'JT',
      },
    ],
  },
  {
    id: 'done',
    title: 'Done',
    index: 400,
    cards: [{ id: 'c-sentry', title: 'Sentry alert routing', tag: 'observability' }],
  },
];

export default function App() {
  return (
    <main className="app">
      <header className="app-head">
        <h1>Relay</h1>
        <p>The team workboard — drag a card between columns, or a column by its handle.</p>
      </header>
      <BoardView initialColumns={COLUMNS} />
    </main>
  );
}
