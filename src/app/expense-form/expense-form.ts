import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { GroupStore } from '../group.store';
import { toCents } from '../money';


@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-expense-form',
  styleUrl: './expense-form.css',
  templateUrl: './expense-form.html',
})
export class ExpenseForm {
  protected store = inject(GroupStore);

  protected isOpen = signal(false);

  protected form = new FormGroup({
    title: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/)],
    }),
    // In euros here, turned into cents on save.
    amount: new FormControl<number | null>(null, [Validators.required, Validators.min(0.01)]),
    payerId: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    // required also refuses an empty list.
    participantIds: new FormControl<string[]>([], {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  protected open(): void {
    this.form.reset();
    // By default everyone shares the expense.
    this.form.controls.participantIds.setValue(this.allMemberIds());
    this.isOpen.set(true);
  }

  protected close(): void {
    this.isOpen.set(false);
  }

  protected isParticipant(id: string): boolean {
    return this.form.controls.participantIds.value.includes(id);
  }

  protected toggleParticipant(id: string): void {
    const ids = this.form.controls.participantIds.value;
    if (ids.includes(id)) {
      this.form.controls.participantIds.setValue(ids.filter((participantId) => participantId !== id));
    } else {
      this.form.controls.participantIds.setValue([...ids, id]);
    }
  }

  protected save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { title, amount, payerId, participantIds } = this.form.getRawValue();
    // amount! is safe: the validators don't let null through.
    this.store.addExpense(title, toCents(amount!), payerId, participantIds);
    this.close();
  }

  private allMemberIds(): string[] {
    return this.store.members().map((member) => member.id);
  }
}
