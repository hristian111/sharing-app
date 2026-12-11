export interface Expense {
  id: string;
  title: string;
  /** In cents: 60.00 EUR is 6000. */
  amount: number;
  payerId: string;
  /** true when a debt is paid back, so it is not spending. */
  isPayment?: boolean;
  participantIds: string[];
}
