/** /api/admin yanıt tipleri (spec §12.2) — apps/api Analytics/MetricsStore.cs ile birebir. */

export interface Overview {
  clicks: number;
  pageviews: number;
  uniqueVisitors: number;
  sessionsStarted: number;
  sessionsEnded: number;
  avgSessionSeconds: number;
  /** 0–1 */
  bounceRate: number;
  /** Dönüşüm hedefi: aralıkta gönderilen iletişim formu sayısı (karar 0010). */
  conversions: number;
  /** 0–1 · form gönderimi / başlayan oturum */
  conversionRate: number;
  /** Önceki eşit dönemle % fark; önceki dönem 0 ise null. */
  deltas: Record<OverviewKey, number | null>;
  from: string;
  to: string;
  previousFrom: string;
  previousTo: string;
}

export type OverviewKey =
  | 'clicks'
  | 'pageviews'
  | 'uniqueVisitors'
  | 'sessionsStarted'
  | 'sessionsEnded'
  | 'avgSessionSeconds'
  | 'bounceRate'
  | 'conversions'
  | 'conversionRate';

export type SeriesMetric =
  | 'pageviews'
  | 'clicks'
  | 'visitors'
  | 'sessionsStarted'
  | 'sessionsEnded'
  | 'avgSessionSeconds'
  | 'bounceRate'
  | 'conversions';

export interface TimePoint {
  /** Kova başlangıcı (UTC ISO). */
  t: string;
  value: number;
}

export interface PathCount {
  path: string | null;
  count: number;
}

export interface Live {
  activeNow: number;
  activePages: PathCount[];
}

export interface PageRow {
  path: string;
  title: string | null;
  views: number;
  sessions: number;
}

export interface EntryExit {
  entries: PathCount[];
  exits: PathCount[];
}

export interface ClickRow {
  targetId: string | null;
  text: string | null;
  href: string | null;
  path: string | null;
  count: number;
}

export interface NameCount {
  name: string | null;
  count: number;
}

export interface Sources {
  referrers: NameCount[];
  campaigns: {
    source: string | null;
    medium: string | null;
    campaign: string | null;
    count: number;
  }[];
}

export interface Devices {
  deviceTypes: NameCount[];
  browsers: NameCount[];
  operatingSystems: NameCount[];
}

export interface Geo {
  countries: NameCount[];
  cities: { country: string | null; city: string; count: number }[];
}

export interface Message {
  id: number;
  fullName: string;
  email: string;
  company: string | null;
  subject: string | null;
  message: string;
  createdAt: string;
  isRead: boolean;
}

export interface Messages {
  items: Message[];
  total: number;
  unread: number;
  page: number;
  pageSize: number;
}
