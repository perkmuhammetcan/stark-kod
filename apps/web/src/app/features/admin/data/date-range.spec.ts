import { addDays, dayCount, istanbulToday, presetRange, rangeLabel } from './date-range';

/** Hazır aralıklar Europe/Istanbul gününe göre hesaplanır (spec §10). */
describe('date-range', () => {
  // 20 Aralık 2026 21:30 UTC = 21 Aralık 00:30 İstanbul → "bugün" 21'i olmalı.
  const lateUtc = new Date('2026-12-20T21:30:00Z');

  it('bugünü İstanbul takvimine göre verir', () => {
    expect(istanbulToday(lateUtc)).toBe('2026-12-21');
  });

  it('hazır aralıklar', () => {
    expect(presetRange('today', lateUtc)).toEqual({
      preset: 'today',
      from: '2026-12-21',
      to: '2026-12-21',
    });
    expect(presetRange('yesterday', lateUtc)).toEqual({
      preset: 'yesterday',
      from: '2026-12-20',
      to: '2026-12-20',
    });
    expect(presetRange('last7', lateUtc)).toEqual({
      preset: 'last7',
      from: '2026-12-15',
      to: '2026-12-21',
    });
    expect(presetRange('last30', lateUtc).from).toBe('2026-11-22');
    expect(presetRange('thisMonth', lateUtc)).toEqual({
      preset: 'thisMonth',
      from: '2026-12-01',
      to: '2026-12-21',
    });
  });

  it('gün aritmetiği ay/yıl sınırlarını geçer', () => {
    expect(addDays('2026-01-01', -1)).toBe('2025-12-31');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(dayCount('2026-12-15', '2026-12-21')).toBe(7);
    expect(dayCount('2026-12-21', '2026-12-21')).toBe(1);
  });

  it('özel aralık etiketi', () => {
    expect(rangeLabel({ preset: 'last7', from: 'x', to: 'y' })).toBe('Son 7 gün');
    expect(rangeLabel({ preset: 'custom', from: '2026-12-03', to: '2026-12-09' })).toContain(
      '2026',
    );
  });
});
