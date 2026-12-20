/** Panel CSV dışa aktarma (Faz 6, karar 0010). Excel (tr-TR) uyumu için ';' ayırıcı, ondalık virgül ve UTF-8 BOM. */

import { TZ } from './date-range';

export type CsvCell = string | number | null | undefined;

const SEPARATOR = ';';

/** Formül enjeksiyonunu (=, +, -, @ ile başlayan metin) etkisizleştirir; sayılar olduğu gibi kalır. */
function cell(value: CsvCell): string {
  if (value === null || value === undefined) return '';
  // Türkçe Excel ondalık ayırıcı olarak virgül bekler (ör. 0,5); en çok 4 ondalık.
  if (typeof value === 'number') {
    return Number.isFinite(value) ? String(Number(value.toFixed(4))).replace('.', ',') : '';
  }
  let text = value;
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[";\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

const stamp = new Intl.DateTimeFormat('sv-SE', {
  timeZone: TZ,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
});

/** UTC ISO kova başlangıcını İstanbul saatine çevirir: "2026-12-10" veya "2026-12-10 14:00". */
export function istanbulStamp(iso: string, hourly: boolean): string {
  const text = stamp.format(new Date(iso));
  return hourly ? text : text.slice(0, 10);
}

export function toCsv(headers: string[], rows: CsvCell[][]): string {
  return [headers, ...rows].map((r) => r.map(cell).join(SEPARATOR)).join('\r\n');
}

/** Dosya adı: stark-kod-<ad>-<from>_<to>.csv */
export function csvFileName(name: string, from: string, to: string): string {
  return `stark-kod-${name}-${from}_${to}.csv`;
}

/** Yalnızca kullanıcı tıklamasıyla (tarayıcıda) çağrılır; prerender sırasında çalışmaz. */
export function downloadCsv(fileName: string, headers: string[], rows: CsvCell[][]): void {
  const blob = new Blob(['\uFEFF', toCsv(headers, rows)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
