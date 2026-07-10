/** A card on the board. */
export interface CardData {
  id: string;
  title: string;
  assignee?: string;
  tag?: string;
}

/** A column and its persisted order key (`index` is what the API stores). */
export interface ColumnData {
  id: string;
  title: string;
  index: number;
  cards: CardData[];
}
