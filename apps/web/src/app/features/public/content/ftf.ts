/**
 * Farm Technology And Finance (FTF) — Stark Kod'un ürünü (spec §1, §8.1, §8.2).
 * Metinler spec'teki örnek içeriktir. TODO(STARK): FTF'nin gerçek modülleri, durumu ve iddialarıyla değiştirin.
 * Kural: "biz" = Stark Kod. FTF bir şirket değil, Stark Kod'un geliştirdiği yazılımdır.
 */
import type { IconName } from '../../../shared/ui/icons';

export interface FtfModule {
  id: string;
  icon: IconName;
  title: string;
  /** Kart özeti (ana sayfa). */
  summary: string;
  problem: string;
  approach: string;
  benefit: string;
}

export interface FlowStep {
  id: string;
  icon: IconName;
  label: string;
  title: string;
  text: string;
}

export interface Audience {
  icon: IconName;
  title: string;
  text: string;
}

export interface Faq {
  q: string;
  a: string;
}

export const FTF = {
  name: 'Farm Technology And Finance',
  shortName: 'FTF',
  byline: 'Bir Stark Kod ürünü',
  valueProp: 'Tarladaki veriyi, üreticinin finansmana erişimine dönüştüren yazılım.',
  intro:
    "Stark Kod olarak FTF'yi; çiftçinin, kooperatifin ve finans kurumunun aynı veriye bakarak daha hızlı ve daha adil karar verebilmesi için geliştiriyoruz.",
  /** FTF web uygulaması (yayında, karar 0004). Mobil uygulama geliştiriliyor. */
  appUrl: 'https://farmtechnologyandfinance.vercel.app/' as string | null,
} as const;

export const FTF_PROBLEMS = [
  {
    icon: 'sprout' as IconName,
    audience: 'Çiftçi için',
    title: 'Emek görünür, ama kayıt altında değil',
    points: [
      'Toprak, iklim ve verim bilgisi dağınık; geçmiş sezonlar karşılaştırılamıyor.',
      'Finansmana başvururken üretim kapasitesini belgelemek zor ve zaman alıcı.',
      'Hasat sonrası ödeme vadeleri nakit akışını sıkıştırıyor.',
    ],
  },
  {
    icon: 'landmark' as IconName,
    audience: 'Finans kurumu için',
    title: 'Risk var, ama ölçülebilir veri yok',
    points: [
      'Tarımsal krediler çoğu zaman sahadan doğrulanamayan beyanlara dayanıyor.',
      'İklim ve fiyat riskini portföy düzeyinde izlemek güç.',
      'Küçük üreticiye ulaşmanın operasyon maliyeti yüksek.',
    ],
  },
];

export const FTF_MODULES: FtfModule[] = [
  {
    id: 'akilli-tarim',
    icon: 'radio',
    title: 'Akıllı Tarım & IoT İzleme',
    summary: 'Sensörlerden gelen toprak nemi, sıcaklık ve iklim verisini tek ekranda izleyin.',
    problem: 'Tarladaki koşullar ancak sahaya gidildiğinde görülebiliyor; müdahale geç kalıyor.',
    approach:
      'FTF, saha sensörlerinden ve hava durumu kaynaklarından gelen veriyi parsel bazında toplar ve eşik aşıldığında uyarır.',
    benefit: 'Sulama ve ilaçlama kararları veriye dayanır, kaynak israfı azalır.',
  },
  {
    id: 'veri-analitigi',
    icon: 'chart',
    title: 'Tarımsal Veri Analitiği',
    summary: 'Sezonlar arası verim, maliyet ve iklim verisini karşılaştırılabilir hâle getirin.',
    problem: 'Geçmiş sezonların verisi defterlerde ve dağınık dosyalarda kalıyor.',
    approach:
      'FTF, üretim kayıtlarını standart bir veri modelinde birleştirir ve parsel, ürün ve sezon bazında raporlar.',
    benefit: 'Üretici ve danışmanlar hangi uygulamanın işe yaradığını rakamlarla görür.',
  },
  {
    id: 'uretici-finansmani',
    icon: 'wallet',
    title: 'Üretici Finansmanı & Kredi Skorlama',
    summary: 'Üretim verisine dayalı skorlarla finansmana erişimi hızlandırın.',
    problem: 'Kredi değerlendirmesi üretim kapasitesini değil, yalnızca teminatı görüyor.',
    approach:
      'FTF, saha ve üretim verisinden açıklanabilir bir tarımsal risk skoru üretir ve finans kurumuyla üreticinin onayıyla paylaşır.',
    benefit: 'Değerlendirme süresi kısalır; iyi üretici verisiyle öne çıkar.',
  },
  {
    id: 'tedarik-finansmani',
    icon: 'truck',
    title: 'Hasat ve Tedarik Zinciri Finansmanı',
    summary: 'Hasattan alıcıya uzanan süreci izleyin, vadeli alacakları finansmana bağlayın.',
    problem: 'Ürün teslim edildikten sonra ödeme aylarca gecikebiliyor.',
    approach:
      'FTF, hasat, teslimat ve fatura adımlarını kayıt altına alır; doğrulanan alacakları finansman ürünlerine bağlar.',
    benefit: 'Üreticinin nakit akışı rahatlar, alıcı ve finansör aynı kaydı görür.',
  },
];

/** "Tarladan Finansa" akışı (spec §8.1 madde 7). */
export const FTF_FLOW: FlowStep[] = [
  {
    id: 'toprak',
    icon: 'sprout',
    label: 'Toprak',
    title: 'Sahadan başlar',
    text: "Parseller, ekim planı ve saha sensörleri FTF'ye tanımlanır. Her üretim kararı bir kayda dönüşür.",
  },
  {
    id: 'veri',
    icon: 'chart',
    label: 'Veri',
    title: 'Veri anlam kazanır',
    text: 'İklim, toprak ve üretim verisi birleştirilir; verim tahmini ve risk göstergeleri hesaplanır.',
  },
  {
    id: 'finansman',
    icon: 'wallet',
    label: 'Finansman',
    title: 'Veri, finansmana açılır',
    text: 'Üreticinin onayıyla paylaşılan skor ve raporlar, finans kurumunun değerlendirmesini hızlandırır.',
  },
  {
    id: 'buyume',
    icon: 'trending',
    label: 'Büyüme',
    title: 'Sezon sezon büyür',
    text: 'Hasat ve satış kayıtları bir sonraki sezonun planına ve finansman geçmişine eklenir.',
  },
];

export const FTF_AUDIENCES: Audience[] = [
  {
    icon: 'sprout',
    title: 'Çiftçiler',
    text: 'Üretimini kayıt altına almak ve finansmana daha kolay erişmek isteyen üreticiler.',
  },
  {
    icon: 'users',
    title: 'Kooperatifler',
    text: 'Üyelerinin üretimini toplu izlemek ve ortak finansman sağlamak isteyen birlikler.',
  },
  {
    icon: 'landmark',
    title: 'Finans kurumları',
    text: 'Tarımsal kredi ve sigorta kararlarını sahadan gelen veriye dayandırmak isteyen kurumlar.',
  },
  {
    icon: 'building',
    title: 'Tarım işletmeleri',
    text: 'Birden çok parseli ve tedarik zincirini tek yerden yönetmek isteyen işletmeler.',
  },
];

/** Galeri: TODO(STARK) — gerçek ekran görüntüleri gelince görsellerle değiştirin. */
export const FTF_GALLERY = [
  { id: 'panel', title: 'Parsel paneli', caption: 'Parsellerin anlık durumu ve uyarılar.' },
  { id: 'skor', title: 'Risk skoru', caption: 'Açıklanabilir skor ve etkileyen faktörler.' },
  { id: 'hasat', title: 'Hasat takibi', caption: 'Teslimat ve alacak adımları.' },
] as const;

export const FTF_FAQ: Faq[] = [
  {
    q: 'FTF bir şirket mi?',
    a: "Hayır. Farm Technology And Finance, Teknopark İstanbul'daki yazılım şirketimiz Stark Kod'un geliştirdiği bir yazılım ürünüdür.",
  },
  {
    q: "FTF'yi kimler kullanabilir?",
    a: 'Çiftçiler, üretici kooperatifleri, tarım işletmeleri ve tarımsal finansman sağlayan kurumlar için tasarlanıyor.',
  },
  {
    q: 'Verilerim kiminle paylaşılır?',
    // TODO(STARK): veri paylaşım politikasının ayrıntıları
    a: 'Üretim verisi yalnızca veri sahibinin açık onayıyla ve onayladığı kurumla paylaşılır.',
  },
  {
    q: 'FTF şu an kullanılabilir mi?',
    a: 'Evet. FTF\'nin web uygulaması yayında ve "Uygulamaya Giriş" bağlantısıyla açılabilir; mobil uygulaması geliştiriliyor. Kurumunuz için demo görmek isterseniz bizimle iletişime geçebilirsiniz.',
  },
  {
    q: 'Demo nasıl talep ederim?',
    a: 'Bu sayfadaki "Demo Talep Et" butonuyla iletişim formunu açın; konu otomatik olarak "FTF Demo Talebi" seçilir.',
  },
];
