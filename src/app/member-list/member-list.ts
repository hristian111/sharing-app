import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { GroupStore } from '../group.store';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-member-list',
  styleUrl: './member-list.css',
  templateUrl: './member-list.html',
})
export class MemberList {
  protected store = inject(GroupStore);

  // /\S/ needs one character that is not a space, so "   " is refused.
  protected form = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/)],
    }),
  });

  protected add(): void {
    if (this.form.invalid) {
      this.form.controls.name.markAsDirty();
      return;
    }
    this.store.addMember(this.form.controls.name.value);
    this.form.reset();
  }
}
