/** Hakkımızda (Stark Kod) — spec §8.2. TODO(STARK): hikâye, tarihler ve ekip bilgileriyle güncelleyin. */
import type { IconName } from '../../../shared/ui/icons';

export const ABOUT = {
  title: 'Stark Kod',
  lead: 'Sahadaki gerçek sorunları, yıllarca kullanılacak yazılımlara dönüştürmek için kurulduk.',
  story: [
    "Stark Kod, Teknopark İstanbul'da kurulan bir yazılım girişimidir. Sektörlerin yıllardır kâğıt, tablo ve telefonla yürüttüğü süreçleri; sade, güvenilir ve ölçülebilir yazılımlara dönüştürmeyi hedefliyoruz.",
    "İlk odağımız tarım. Üreticinin emeğini veriye, veriyi de finansmana erişime dönüştüren Farm Technology And Finance (FTF), Stark Kod'un geliştirdiği ilk üründür.",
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
    text: 'Üreticiler ve finans kurumlarıyla yapılan görüşmeler ürünün ilk modüllerini şekillendirdi.',
  },
  // TODO(STARK): pilot uygulamaların kapsamı ve tarihi
  {
    when: 'Pilot',
    title: 'Sahada ilk denemeler',
    text: "FTF'nin modüllerini üreticiler ve kurumlarla sahada deneyerek olgunlaştırıyoruz.",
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
