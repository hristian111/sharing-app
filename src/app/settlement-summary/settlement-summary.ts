import { Component, inject } from '@angular/core';
import { EurPipe } from '../eur-pipe';
import { GroupStore } from '../group.store';
import { Payment } from '../models/payments/payment.model';

@Component({
  imports: [EurPipe],
  selector: 'app-settlement-summary',
  styleUrl: './settlement-summary.css',
  templateUrl: './settlement-summary.html',
})
export class SettlementSummary {
  protected store = inject(GroupStore);

  // Saved as an expense: the debtor pays and only the creditor shares it, so both reach 0.
  protected settleDebt(payment: Payment): void {
    const title = `Settlement from ${this.store.memberName(payment.fromId)} to ${this.store.memberName(payment.toId)}`;
    this.store.addExpense(title, payment.amount, payment.fromId, [payment.toId], true);
  }
}
