import { Injectable, signal } from '@angular/core';
import { Expense } from './models/expenses/expense.model';
import { Member } from './models/members/member.model';
import { Payment } from './models/payments/payment.model';
import { calculateBalances, simplifyDebts } from './settlement';

/** The members and the expenses: one store for the whole app, saved to localStorage. */
@Injectable({ providedIn: 'root' })
export class GroupStore {
  members = signal<Member[]>(JSON.parse(localStorage.getItem('members') ?? '[]'));
  expenses = signal<Expense[]>(JSON.parse(localStorage.getItem('expenses') ?? '[]'));

  addMember(name: string): void {
    const newMember: Member = { id: crypto.randomUUID(), name: name.trim() };
    // A new array, not push(): a signal only notices a new value.
    this.members.set([...this.members(), newMember]);
    this.save();
  }

  removeMember(id: string): void {
    // Checked here too, not only by the disabled button.
    if (!this.canRemoveMember(id)) {
      return;
    }
    this.members.set(this.members().filter((member) => member.id !== id));
    this.save();
  }

  /** The amount is in cents. */
  addExpense(
    title: string,
    amount: number,
    payerId: string,
    participantIds: string[],
    isPayment = false,
  ): void {
    const newExpense: Expense = {
      id: crypto.randomUUID(),
      title: title.trim(),
      amount,
      payerId,
      participantIds,
      isPayment,
    };
    this.expenses.set([...this.expenses(), newExpense]);
    this.save();
  }

  /** In cents. Paid back debts are not spending, so they don't count. */
  total(): number {
    let total = 0;
    for (const expense of this.expenses()) {
      if (!expense.isPayment) {
        total += expense.amount;
      }
    }
    return total;
  }

  balances(): Map<string, number> {
    return calculateBalances(this.members(), this.expenses());
  }

  payments(): Payment[] {
    return simplifyDebts(this.balances());
  }

  canRemoveMember(id: string): boolean {
    for (const expense of this.expenses()) {
      if (expense.payerId === id || expense.participantIds.includes(id)) {
        return false;
      }
    }
    return true;
  }

  memberName(id: string): string {
    const member = this.members().find((member) => member.id === id);
    return member ? member.name : '';
  }

  private save(): void {
    localStorage.setItem('members', JSON.stringify(this.members()));
    localStorage.setItem('expenses', JSON.stringify(this.expenses()));
  }
}
