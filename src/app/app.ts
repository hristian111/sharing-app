import { Component } from '@angular/core';
import { ExpenseForm } from './expense-form/expense-form';
import { ExpensesList } from './expenses-list/expenses-list';
import { MemberList } from './member-list/member-list';
import { SettlementSummary } from './settlement-summary/settlement-summary';

@Component({
  selector: 'app-root',
  imports: [MemberList, ExpenseForm, ExpensesList, SettlementSummary],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
