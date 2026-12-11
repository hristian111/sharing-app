import { Expense } from './models/expenses/expense.model';
import { Member } from './models/members/member.model';
import { calculateBalances, simplifyDebts } from './settlement';

const members: Member[] = [
  { id: 'anna', name: 'Anna' },
  { id: 'ben', name: 'Ben' },
  { id: 'clara', name: 'Clara' },
];

/** The amount is in cents. */
function expense(amount: number, payerId: string, participantIds: string[]): Expense {
  return { id: crypto.randomUUID(), title: 'Test', amount, payerId, participantIds };
}

/** Must always be 0: money is never created or lost. */
function sumOf(balances: Map<string, number>): number {
  let sum = 0;
  for (const balance of balances.values()) {
    sum += balance;
  }
  return sum;
}

describe('calculateBalances', () => {
  it('Anna pays 60.00 for Anna, Ben and Clara: Anna gets 40.00 back, Ben and Clara owe 20.00', () => {
    const balances = calculateBalances(members, [expense(6000, 'anna', ['anna', 'ben', 'clara'])]);

    expect(balances.get('anna')).toBe(4000);
    expect(balances.get('ben')).toBe(-2000);
    expect(balances.get('clara')).toBe(-2000);
    expect(sumOf(balances)).toBe(0);
  });

  it('Anna pays 10.00 for 3 people: the shares are 3.33, 3.33 and 3.34', () => {
    const balances = calculateBalances(members, [expense(1000, 'anna', ['anna', 'ben', 'clara'])]);

    // Paid 1000, her own share is 333.
    expect(balances.get('anna')).toBe(667);
    expect(balances.get('ben')).toBe(-333);
    expect(balances.get('clara')).toBe(-334);
    expect(sumOf(balances)).toBe(0);
  });

  it('Anna pays 30.00 only for Ben: Ben owes 30.00, Clara is even', () => {
    const balances = calculateBalances(members, [expense(3000, 'anna', ['ben'])]);

    expect(balances.get('anna')).toBe(3000);
    expect(balances.get('ben')).toBe(-3000);
    expect(balances.get('clara')).toBe(0);
    expect(sumOf(balances)).toBe(0);
  });

  it('Anna and Ben each pay 20.00 for both of them: everyone is even', () => {
    const balances = calculateBalances(members, [
      expense(2000, 'anna', ['anna', 'ben']),
      expense(2000, 'ben', ['anna', 'ben']),
    ]);

    expect(balances.get('anna')).toBe(0);
    expect(balances.get('ben')).toBe(0);
    expect(balances.get('clara')).toBe(0);
    expect(sumOf(balances)).toBe(0);
  });

  it('an expense with no participants changes nothing', () => {
    const balances = calculateBalances(members, [expense(3000, 'anna', [])]);

    expect(balances.get('anna')).toBe(0);
    expect(sumOf(balances)).toBe(0);
  });
});

// Hand-written balances, so a failing test here points at simplifyDebts only.
describe('simplifyDebts', () => {
  it('Ben and Clara each pay Anna 20.00', () => {
    const balances = new Map([
      ['anna', 4000],
      ['ben', -2000],
      ['clara', -2000],
    ]);

    const payments = simplifyDebts(balances);

    expect(payments).toHaveLength(2);
    expect(payments).toContainEqual({ fromId: 'ben', toId: 'anna', amount: 2000 });
    expect(payments).toContainEqual({ fromId: 'clara', toId: 'anna', amount: 2000 });
  });

  it('pays the exact cents: Ben pays Anna 3.33 and Clara pays Anna 3.34', () => {
    const balances = new Map([
      ['anna', 667],
      ['ben', -333],
      ['clara', -334],
    ]);

    const payments = simplifyDebts(balances);

    expect(payments).toHaveLength(2);
    expect(payments).toContainEqual({ fromId: 'ben', toId: 'anna', amount: 333 });
    expect(payments).toContainEqual({ fromId: 'clara', toId: 'anna', amount: 334 });
  });

  it('Ben pays Anna 30.00 and Clara, who is even, pays nothing', () => {
    const balances = new Map([
      ['anna', 3000],
      ['ben', -3000],
      ['clara', 0],
    ]);

    expect(simplifyDebts(balances)).toEqual([{ fromId: 'ben', toId: 'anna', amount: 3000 }]);
  });

  it('makes no payments when everyone is even', () => {
    const balances = new Map([
      ['anna', 0],
      ['ben', 0],
      ['clara', 0],
    ]);

    expect(simplifyDebts(balances)).toEqual([]);
  });
});

describe('calculateBalances and simplifyDebts together', () => {
  it('a trip of 5 people and 3 expenses: Boris splits his debt between Tosho and Ivan', () => {
    const tripMembers: Member[] = [
      { id: 'ivan', name: 'Ivan' },
      { id: 'maria', name: 'Maria' },
      { id: 'tosho', name: 'Tosho' },
      { id: 'gosho', name: 'Gosho' },
      { id: 'boris', name: 'Boris' },
    ];
    const expenses = [
      expense(1000, 'ivan', ['ivan', 'maria', 'tosho']),
      expense(6000, 'tosho', ['ivan', 'maria', 'tosho', 'gosho', 'boris']),
      expense(1000, 'ivan', ['maria', 'tosho']),
    ];

    const balances = calculateBalances(tripMembers, expenses);

    expect(balances.get('ivan')).toBe(467);
    expect(balances.get('maria')).toBe(-2033);
    expect(balances.get('tosho')).toBe(3966);
    expect(balances.get('gosho')).toBe(-1200);
    expect(balances.get('boris')).toBe(-1200);
    expect(sumOf(balances)).toBe(0);

    // 5 people, so at most 4 payments.
    expect(simplifyDebts(balances)).toEqual([
      { fromId: 'maria', toId: 'tosho', amount: 2033 },
      { fromId: 'gosho', toId: 'tosho', amount: 1200 },
      { fromId: 'boris', toId: 'tosho', amount: 733 },
      { fromId: 'boris', toId: 'ivan', amount: 467 },
    ]);
  });

  it('after Ben pays Anna back, they are even and nobody owes anything', () => {
    const balances = calculateBalances(members, [
      expense(4000, 'anna', ['anna', 'ben']),
      // The payment back, saved as an expense: Ben pays, only Anna shares it.
      expense(2000, 'ben', ['anna']),
    ]);

    expect(balances.get('anna')).toBe(0);
    expect(balances.get('ben')).toBe(0);
    expect(simplifyDebts(balances)).toEqual([]);
  });
});
