import {
  LucideArrowDownRight,
  LucideArrowUpRight,
  LucideCalendar,
  LucideCheck,
  LucideDownload,
  LucideChevronLeft,
  LucideChevronRight,
  LucideFileText,
  LucideInbox,
  LucideLayoutDashboard,
  LucideLogOut,
  LucideMail,
  LucideMailOpen,
  LucideMinus,
  LucideMoon,
  LucideMousePointerClick,
  LucideRefreshCw,
  LucideShieldX,
  LucideSun,
  LucideTriangleAlert,
} from '@lucide/angular';

import { TZ } from '../data/date-range';

/** Panel ikonları (Lucide, ISC). */
export const PANEL_ICONS = {
  up: LucideArrowUpRight,
  down: LucideArrowDownRight,
  flat: LucideMinus,
  calendar: LucideCalendar,
  check: LucideCheck,
  download: LucideDownload,
  prev: LucideChevronLeft,
  next: LucideChevronRight,
  pages: LucideFileText,
  empty: LucideInbox,
  overview: LucideLayoutDashboard,
  logout: LucideLogOut,
  mail: LucideMail,
  mailOpen: LucideMailOpen,
  moon: LucideMoon,
  clicks: LucideMousePointerClick,
  refresh: LucideRefreshCw,
  forbidden: LucideShieldX,
  sun: LucideSun,
  alert: LucideTriangleAlert,
};

const integer = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat('tr-TR', { notation: 'compact', maximumFractionDigits: 1 });
const percent = new Intl.NumberFormat('tr-TR', { style: 'percent', maximumFractionDigits: 1 });
const signed = new Intl.NumberFormat('tr-TR', {
  signDisplay: 'exceptZero',
  maximumFractionDigits: 1,
});

export const fmt = {
  int: (n: number) => integer.format(n),
  compact: (n: number) => (Math.abs(n) >= 10_000 ? compact.format(n) : integer.format(n)),
  /** 0–1 oranı yüzde olarak. */
  rate: (n: number) => percent.format(n),
  /** Yüzde fark: "+12,5%". */
  delta: (n: number) => `${signed.format(n)}%`,
  /** Saniye → "3 dk 12 sn". */
  duration(seconds: number): string {
    const s = Math.round(seconds);
    if (s < 60) return `${s} sn`;
    const m = Math.floor(s / 60);
    if (m < 60) return `${m} dk ${s % 60} sn`;
    return `${Math.floor(m / 60)} sa ${m % 60} dk`;
  },
};

const hourFmt = new Intl.DateTimeFormat('tr-TR', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: TZ,
});
const dayFmt = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short', timeZone: TZ });
const fullFmt = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: TZ,
});

/** Zaman serisi kovası etiketi (İstanbul saatiyle). */
export function bucketLabel(iso: string, hourly: boolean): string {
  const d = new Date(iso);
  return hourly ? hourFmt.format(d) : dayFmt.format(d);
}

export function dateTime(iso: string): string {
  return fullFmt.format(new Date(iso));
}

const deviceNames: Record<string, string> = {
  desktop: 'Masaüstü',
  mobile: 'Mobil',
  tablet: 'Tablet',
};
const regionNames = new Intl.DisplayNames(['tr'], { type: 'region' });

export const label = {
  device: (v: string | null) => (v ? (deviceNames[v] ?? v) : 'Bilinmiyor'),
  referrer: (v: string | null) => v ?? 'Doğrudan',
  country(code: string | null): string {
    if (!code) return 'Bilinmiyor';
    try {
      return regionNames.of(code) ?? code;
    } catch {
      return code;
    }
  },
  unknown: (v: string | null) => v ?? 'Bilinmiyor',
};
