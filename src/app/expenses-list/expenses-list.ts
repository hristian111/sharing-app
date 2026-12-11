import { Component, inject } from '@angular/core';
import { EurPipe } from '../eur-pipe';
import { GroupStore } from '../group.store';
import { Expense } from '../models/expenses/expense.model';

@Component({
  imports: [EurPipe],
  selector: 'app-expenses-list',
  styleUrl: './expenses-list.css',
  templateUrl: './expenses-list.html',
})
export class ExpensesList {
  protected store = inject(GroupStore);

  /** For example "Anna, Ben, Clara". */
  protected participantNames(expense: Expense): string {
    return expense.participantIds.map((id) => this.store.memberName(id)).join(', ');
  }
}
