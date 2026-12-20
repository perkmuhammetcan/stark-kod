/** Ana sayfa metinleri (spec §8.1). Site Stark Kod'undur; FTF amiral ürün olarak öne çıkar. */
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
  title: "FTF'yi işletmeniz için konuşalım",
  text: "Kooperatif, finans kurumu ya da tarım işletmesi olun; ihtiyacınızı dinleyip FTF'nin size nasıl uyacağını birlikte değerlendirelim.",
};
