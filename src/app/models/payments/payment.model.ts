export interface Payment {
  fromId: string;
  toId: string;
  /** In cents. */
  amount: number;
}
