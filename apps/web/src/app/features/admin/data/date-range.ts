/** Panel tarih aralıkları — tüm günler Europe/Istanbul takvimine göredir (spec §10, §13.2). */

export type PresetId = 'today' | 'yesterday' | 'last7' | 'last30' | 'thisMonth' | 'custom';

export interface DateRangeValue {
  preset: PresetId;
  /** yyyy-MM-dd, dahil */
  from: string;
  /** yyyy-MM-dd, dahil */
  to: string;
}

export const PRESETS: readonly { id: Exclude<PresetId, 'custom'>; label: string }[] = [
  { id: 'today', label: 'Bugün' },
  { id: 'yesterday', label: 'Dün' },
  { id: 'last7', label: 'Son 7 gün' },
  { id: 'last30', label: 'Son 30 gün' },
  { id: 'thisMonth', label: 'Bu ay' },
];

export const TZ = 'Europe/Istanbul';
const isoDay = new Intl.DateTimeFormat('en-CA', { timeZone: TZ });

/** İstanbul'da bugünün tarihi (yyyy-MM-dd). */
export function istanbulToday(now = new Date()): string {
  return isoDay.format(now);
}

/** yyyy-MM-dd üzerinde gün ekleme (saat dilimi bağımsız, UTC aritmetiği). */
export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function dayCount(from: string, to: string): number {
  return (
    Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000) + 1
  );
}

export function presetRange(id: Exclude<PresetId, 'custom'>, now = new Date()): DateRangeValue {
  const today = istanbulToday(now);
  switch (id) {
    case 'today':
      return { preset: id, from: today, to: today };
    case 'yesterday': {
      const y = addDays(today, -1);
      return { preset: id, from: y, to: y };
    }
    case 'last7':
      return { preset: id, from: addDays(today, -6), to: today };
    case 'last30':
      return { preset: id, from: addDays(today, -29), to: today };
    case 'thisMonth':
      return { preset: id, from: `${today.slice(0, 8)}01`, to: today };
  }
}

const shortDay = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});
const longDay = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

/** Seçici düğmesinde gösterilen etiket: "Son 7 gün" ya da "3 Ara – 9 Ara 2026". */
export function rangeLabel(r: DateRangeValue): string {
  const preset = PRESETS.find((p) => p.id === r.preset);
  if (preset) return preset.label;
  const from = new Date(`${r.from}T00:00:00Z`);
  const to = new Date(`${r.to}T00:00:00Z`);
  return r.from === r.to
    ? longDay.format(from)
    : `${shortDay.format(from)} – ${longDay.format(to)}`;
}

/** Önceki eşit uzunluktaki dönem, API'nin karşılaştırdığıyla aynı. */
export function previousRangeLabel(from: string, to: string): string {
  return `${longDay.format(new Date(`${from}T00:00:00Z`))} – ${longDay.format(new Date(`${to}T00:00:00Z`))}`;
}
