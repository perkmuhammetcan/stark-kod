/** Hakkımızda (Stark Kod) — spec §8.2. TODO(STARK): hikâye, tarihler ve ekip bilgileriyle güncelleyin. */
import type { Localized } from '../../../core/i18n/i18n';
import type { IconName } from '../../../shared/ui/icons';

export const ABOUT = {
  title: 'Stark Kod',
  lead: 'Sahadaki gerçek sorunları, yıllarca kullanılacak yazılımlara dönüştürmek için kurulduk.',
  story: [
    "Stark Kod, Teknopark İstanbul'da kurulan bir yazılım girişimidir. Sektörlerin yıllardır kâğıt, tablo ve telefonla yürüttüğü süreçleri; sade, güvenilir ve ölçülebilir yazılımlara dönüştürmeyi hedefliyoruz.",
    "İlk odağımız tarım. Çiftçinin kararlarını tarladan gelen veriyle destekleyen Farm Technology And Finance (FTF), Stark Kod'un geliştirdiği ilk üründür.",
  ],
  mission:
    'Sektörlerin gerçek ihtiyaçlarından doğan, sahada test edilmiş ve uzun ömürlü yazılım ürünleri geliştirmek.',
  vision:
    "Türkiye'den çıkan, tarım ve finans başta olmak üzere kritik sektörlerde güvenilen bir yazılım şirketi olmak.",
};

export interface Value {
  icon: IconName;
  title: string;
  text: string;
}

export const ABOUT_VALUES: Value[] = [
  {
    icon: 'target',
    title: 'Önce sorun',
    text: 'Teknolojiyi değil, çözdüğümüz sorunu merkeze alırız.',
  },
  {
    icon: 'shield',
    title: 'Güven',
    text: 'Kullanıcının verisine kendi verimiz gibi özen gösteririz.',
  },
  {
    icon: 'repeat',
    title: 'Kalıcılık',
    text: 'Bugün çalışan değil, yıllarca bakımı yapılabilen yazılım yazarız.',
  },
];

export interface TimelineItem {
  /** TODO(STARK): tarih (ör. "2026") — bilinmiyorsa aşama adı gösterilir. */
  when: string;
  title: string;
  text: string;
}

export const ABOUT_TIMELINE: TimelineItem[] = [
  {
    when: 'Kuruluş',
    title: "Stark Kod, Teknopark İstanbul'da kuruldu",
    text: 'Ekip, tarım ve finans alanındaki saha deneyimini yazılımla birleştirmek için bir araya geldi.',
  },
  {
    when: 'Ar-Ge',
    title: "FTF'nin geliştirilmesi başladı",
    text: 'Sahada çiftçilerin karşılaştığı sorunlar ürünün ilk özelliklerini şekillendirdi.',
  },
  {
    when: 'Yayın',
    title: 'FTF web uygulaması yayında',
    text: "FTF'nin web uygulaması kullanıma açıldı; mobil uygulaması geliştiriliyor.",
  },
  {
    when: 'Sırada',
    title: 'Yeni ürünler',
    text: "FTF'den öğrendiklerimizle başka sektörlere yönelik ürünler planlıyoruz.",
  },
];

export const ABOUT_TEKNOPARK = {
  title: 'Neden Teknopark İstanbul?',
  text: 'Teknopark İstanbul; üniversiteleri, sanayi kuruluşlarını ve girişimleri aynı yerde buluşturan bir Ar-Ge ekosistemidir. Burada olmak, ürünlerimizi araştırmacılarla, sanayiyle ve diğer teknoloji şirketleriyle yakın çalışarak geliştirmemizi sağlıyor.',
};

/** İngilizce Hakkımızda (karar 0013). */
const ABOUT_EN = {
  about: {
    title: 'Stark Kod',
    lead: 'We were founded to turn real problems in the field into software that will be used for years.',
    story: [
      'Stark Kod is a software startup founded at Teknopark Istanbul. Our goal is to turn processes that industries have run on paper, spreadsheets and phone calls for years into simple, reliable and measurable software.',
      "Our first focus is agriculture. Farm Technology And Finance (FTF), which supports farmers' decisions with data from the field, is the first product developed by Stark Kod.",
    ],
    mission:
      'To build long-lasting software products that grow out of real industry needs and are tested in the field.',
    vision:
      'To become a software company from Türkiye that is trusted in critical industries, above all agriculture and finance.',
  },
  values: [
    {
      icon: 'target',
      title: 'Problem first',
      text: 'We put the problem we solve at the centre, not the technology.',
    },
    { icon: 'shield', title: 'Trust', text: "We take care of users' data as if it were our own." },
    {
      icon: 'repeat',
      title: 'Longevity',
      text: 'We write software that can be maintained for years, not just software that works today.',
    },
  ] as Value[],
  timeline: [
    {
      when: 'Founding',
      title: 'Stark Kod was founded at Teknopark Istanbul',
      text: 'The team came together to combine field experience in agriculture and finance with software.',
    },
    {
      when: 'R&D',
      title: 'Development of FTF began',
      text: 'The problems farmers face in the field shaped the first features of the product.',
    },
    {
      when: 'Launch',
      title: 'The FTF web app is live',
      text: 'The FTF web app is available to use; its mobile app is in development.',
    },
    {
      when: 'Next',
      title: 'New products',
      text: 'We are planning products for other industries based on what we have learned from FTF.',
    },
  ] as TimelineItem[],
  teknopark: {
    title: 'Why Teknopark Istanbul?',
    text: 'Teknopark Istanbul is an R&D ecosystem that brings universities, industrial companies and startups together in one place. Being here lets us develop our products by working closely with researchers, industry and other technology companies.',
  },
};

export type AboutContent = typeof ABOUT_EN;

export const ABOUT_CONTENT: Localized<AboutContent> = {
  tr: { about: ABOUT, values: ABOUT_VALUES, timeline: ABOUT_TIMELINE, teknopark: ABOUT_TEKNOPARK },
  en: ABOUT_EN,
};
