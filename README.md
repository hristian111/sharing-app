# Trip expenses

A small app for sharing the costs of a trip. Add the people, add what each of them paid and for
whom, and the app shows the total spent and who owes whom, with as few payments as it can.

## Run it

Needs Node.js 22.22+, 24.15+ or 26+.

```bash
npm install
npm start       # http://localhost:4200
npm test        # unit tests (Vitest)
npm run build   # production build in dist/
```

## Features

- Add members, and remove a member who is not part of any expense.
- Add an expense in a modal: title, amount in EUR, who paid, and who shares it (everyone by default).
- See all expenses, the total spent, and who owes whom.
- Mark a payment as paid.
- The data is kept in `localStorage`, so it survives a page reload. There is no backend.

## Tech

Angular 22 with standalone components, signals and no zone.js. Reactive Forms for validation,
plain CSS.

## Structure

| File | What it does |
| --- | --- |
| `settlement.ts` | `calculateBalances` and `simplifyDebts`: the money logic, plain functions without Angular |
| `money.ts`, `eur-pipe.ts` | euros ↔ cents, and showing cents as "20.00 EUR" |
| `group.store.ts` | the members and the expenses as signals, saved to `localStorage` |
| `member-list/`, `expense-form/`, `expenses-list/`, `settlement-summary/` | the four parts of the page |
| `models/` | `Member`, `Expense`, `Payment` |


