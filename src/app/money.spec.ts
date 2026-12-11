import { formatEur, toCents } from './money';

describe('toCents', () => {
  it('turns euros into whole cents', () => {
    expect(toCents(60)).toBe(6000);
  });

  it('rounds away floating-point errors', () => {
    // In JavaScript 19.99 * 100 is 1998.9999999999998, not 1999.
    expect(toCents(19.99)).toBe(1999);
  });
});

describe('formatEur', () => {
  it('shows cents as euros with two decimals', () => {
    expect(formatEur(2000)).toBe('20.00 EUR');
    expect(formatEur(333)).toBe('3.33 EUR');
  });
});
