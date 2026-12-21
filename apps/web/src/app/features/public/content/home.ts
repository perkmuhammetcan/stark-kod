/** Ana sayfa metinleri (spec §8.1). Site Stark Kod'undur; FTF amiral ürün olarak öne çıkar. */
import type { Localized } from '../../../core/i18n/i18n';
import type { IconName } from '../../../shared/ui/icons';

export const HOME_HERO = {
  eyebrow: 'Teknopark İstanbul · Yazılım',
  title: 'Gerçek sektör sorunlarına kalıcı yazılımlar geliştiriyoruz.',
  text: "Stark Kod, Teknopark İstanbul'da kurulan bir yazılım girişimi. İlk ürünümüz Farm Technology And Finance ile tarımı teknoloji ve finansla buluşturuyoruz.",
};

export const HOME_ABOUT = {
  eyebrow: 'Biz kimiz',
  title: 'Sahadaki sorunu anlayan bir yazılım ekibi.',
  text: "Stark Kod, karmaşık sektör süreçlerini sade ve güvenilir yazılımlara dönüştürmek için kuruldu. Ürünlerimizi Teknopark İstanbul'un Ar-Ge ekosisteminde, sahadaki kullanıcılarla birlikte geliştiriyoruz.",
};

export interface Principle {
  icon: IconName;
  title: string;
  text: string;
}

export const HOME_PRINCIPLES: Principle[] = [
  {
    icon: 'code',
    title: 'Yerli geliştirme',
    text: "Ürünlerimizi uçtan uca kendi ekibimizle, Türkiye'deki kullanıcıların ihtiyaçlarına göre geliştiriyoruz.",
  },
  {
    icon: 'shield',
    title: 'Güvenlik önce gelir',
    text: 'Veriyi yalnızca gerektiği kadar topluyor, sahibinin onayı olmadan paylaşmıyoruz.',
  },
  {
    icon: 'flask',
    title: 'Sahada test edilir',
    text: 'Her özelliği gerçek kullanıcılarla deneyip ölçerek ürüne alıyoruz.',
  },
  {
    icon: 'building',
    title: 'Ar-Ge ekosistemi',
    text: "Teknopark İstanbul'da üniversite ve sanayiyle aynı çatı altında çalışıyoruz.",
  },
];

export interface Metric {
  value: number;
  suffix?: string;
  label: string;
}

/**
 * TODO(STARK): gerçek metrikler. Değerler girilene kadar bölüm GÖSTERİLMEZ (uydurma rakam yayınlanmaz);
 * değerleri yazıp `HOME_METRICS_READY = true` yapın.
 */
export const HOME_METRICS_READY = false;
export const HOME_METRICS: Metric[] = [
  { value: 0, label: 'Pilot üretici' },
  { value: 0, suffix: ' dekar', label: 'İzlenen alan' },
  { value: 0, label: 'İş ortağı kurum' },
];

export const HOME_CTA = {
  title: "FTF'yi tarlanız için konuşalım",
  text: "İster üretim yapan bir çiftçi olun ister tarıma yeni başlıyor olun; ihtiyacınızı dinleyip FTF'yi size birlikte tanıtalım.",
};

/** İngilizce ana sayfa (karar 0013). Metrikler hazır olunca HOME_METRICS ile aynı sırada çevrilir. */
const HOME_EN = {
  hero: {
    eyebrow: 'Teknopark Istanbul · Software',
    title: 'We build lasting software for real industry problems.',
    text: 'Stark Kod is a software startup founded at Teknopark Istanbul. With our first product, Farm Technology And Finance, we bring technology and finance to agriculture.',
  },
  about: {
    eyebrow: 'Who we are',
    title: 'A software team that understands the problem in the field.',
    text: "Stark Kod was founded to turn complex industry processes into simple, reliable software. We build our products together with users in the field, within Teknopark Istanbul's R&D ecosystem.",
  },
  principles: [
    {
      icon: 'code',
      title: 'Built in-house',
      text: 'We build our products end to end with our own team, around the needs of users in Türkiye.',
    },
    {
      icon: 'shield',
      title: 'Security first',
      text: "We collect only the data we need and never share it without its owner's consent.",
    },
    {
      icon: 'flask',
      title: 'Tested in the field',
      text: 'We try and measure every feature with real users before it goes into the product.',
    },
    {
      icon: 'building',
      title: 'R&D ecosystem',
      text: 'At Teknopark Istanbul we work under one roof with universities and industry.',
    },
  ] as Principle[],
  metrics: [
    { value: 0, label: 'Pilot growers' },
    { value: 0, suffix: ' decares', label: 'Area monitored' },
    { value: 0, label: 'Partner organisations' },
  ] as Metric[],
  cta: {
    title: "Let's talk about FTF for your fields",
    text: "Whether you already farm or are just getting started, we'll listen to your needs and introduce FTF to you together.",
  },
};

export type HomeContent = typeof HOME_EN;

export const HOME: Localized<HomeContent> = {
  tr: {
    hero: HOME_HERO,
    about: HOME_ABOUT,
    principles: HOME_PRINCIPLES,
    metrics: HOME_METRICS,
    cta: HOME_CTA,
  },
  en: HOME_EN,
};
