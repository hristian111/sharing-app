import { Expense } from './models/expenses/expense.model';
import { Member } from './models/members/member.model';
import { Payment } from './models/payments/payment.model';

/**
 * How much each member is up or down: positive gets money back, negative owes money.
 * The balances always add up to 0.
 */
export function calculateBalances(members: Member[], expenses: Expense[]): Map<string, number> {
  const balances = new Map<string, number>();

  for (const member of members) {
    balances.set(member.id, 0);
  }

  for (const expense of expenses) {
    // Nobody shares it, so it is skipped: the balances still add up to 0, and no dividing by 0.
    if (expense.participantIds.length === 0) {
      continue;
    }

    const payerBalance = balances.get(expense.payerId) ?? 0;
    balances.set(expense.payerId, payerBalance + expense.amount);

    const participantsLength = expense.participantIds.length;

    // The share is rounded down, to avoid paying more than the total.
    const share = Math.floor(expense.amount / participantsLength);
    const leftOverCents = expense.amount % participantsLength;

    for (const participantId of expense.participantIds) {
      const participantBalance = balances.get(participantId) ?? 0;
      balances.set(participantId, participantBalance - share);
    }

    // The last participant pays the cents that don't divide: 1000 for 3 → 333, 333, 334.
    const lastParticipantId = expense.participantIds[participantsLength - 1];
    const lastParticipantBalance = balances.get(lastParticipantId) ?? 0;
    balances.set(lastParticipantId, lastParticipantBalance - leftOverCents);
  }

  return balances;
}

/**
 * Turns the balances into few payments: debtors pay creditors, biggest amounts first.
 * Every payment brings at least one person to 0, so there are at most (people − 1) payments.
 */
export function simplifyDebts(balances: Map<string, number>): Payment[] {
  const debtors: { id: string; amount: number }[] = [];
  const creditors: { id: string; amount: number }[] = [];

  for (const [id, balance] of balances.entries()) {
    if (balance < 0) {
      // The amount is positive, for easier math.
      debtors.push({ id, amount: -balance });
    } else if (balance > 0) {
      creditors.push({ id, amount: balance });
    }
  }

  // Biggest amounts first.
  debtors.sort((a, b) => b.amount - a.amount);
  creditors.sort((a, b) => b.amount - a.amount);

  const payments: Payment[] = [];

  // i and j point at the current debtor and creditor. Whoever reaches 0 is done.
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];

    const amount = Math.min(debtor.amount, creditor.amount);
    
    payments.push({ fromId: debtor.id, toId: creditor.id, amount });
    debtor.amount -= amount;
    creditor.amount -= amount;

    if (debtor.amount === 0) i++;
    if (creditor.amount === 0) j++;
  }

  return payments;
}
