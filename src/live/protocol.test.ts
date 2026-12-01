import { describe, expect, it } from 'vitest';
import { isBusy } from './protocol';
import { BROKERS, brokerFromPin, isValidPin, makePin } from './transport';

describe('code de partie', () => {
  it('désigne le relais par son premier chiffre', () => {
    for (let i = 0; i < BROKERS.length; i++) {
      const pin = makePin(i);
      expect(isValidPin(pin)).toBe(true);
      expect(brokerFromPin(pin)).toBe(i);
    }
    expect(isValidPin('0123')).toBe(false);
    expect(isValidPin(`${BROKERS.length + 1}123`)).toBe(false);
    expect(isValidPin('123')).toBe(false);
  });

  it('considère un code occupé seulement par une partie récente et non terminée', () => {
    const now = Date.now();
    expect(isBusy(undefined, now)).toBe(false);
    expect(isBusy(null, now)).toBe(false);
    expect(isBusy({ phase: 'lobby', ts: now - 60_000 }, now)).toBe(true);
    expect(isBusy({ phase: 'closed', ts: now - 60_000 }, now)).toBe(false);
    expect(isBusy({ phase: 'question', ts: now - 7 * 3600 * 1000 }, now)).toBe(false);
  });
});
