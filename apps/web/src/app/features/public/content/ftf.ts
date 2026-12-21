/**
 * Farm Technology And Finance (FTF) — Stark Kod'un ürünü (spec §1, §8.1, §8.2).
 * Kaynak: kullanıcının iş fikri belgesi "Farm_Technology_and_Finance_Is_Fikri.pdf" (karar 0008).
 * Kural: "biz" = Stark Kod. FTF bir şirket değil, Stark Kod'un geliştirdiği yazılımdır.
 * İlke: FTF çiftçinin yerine karar vermez; olası nedenleri, seçenekleri ve varsayımları gösterir.
 */
import type { Localized } from '../../../core/i18n/i18n';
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
  tagline: 'Tarım teknolojisi ve finans alanında karar destek uygulaması',
  valueProp: 'Tarladaki bilgiyi çiftçinin günlük kararlarına ve finansal planına taşıyoruz.',
  intro:
    "Çiftçiler ne ekeceğine, ne zaman sulayacağına ve ne kadar gübre kullanacağına çoğu zaman tecrübe ve tahminle karar veriyor. Stark Kod olarak FTF'yi, bu kararları tarladan gelen veriyle tek bir uygulamada desteklemek için geliştiriyoruz.",
  /** FTF web uygulaması (yayında, karar 0004). Mobil uygulama geliştiriliyor. */
  appUrl: 'https://farmtechnologyandfinance.vercel.app/' as string | null,
} as const;

export const FTF_PROBLEMS = [
  {
    icon: 'repeat' as IconName,
    label: 'Birbirine bağlı kararlar',
    title: 'Her karar bir diğerini etkiliyor',
    points: [
      'Ekim zamanı gübre ihtiyacını, gübre kullanımı maliyeti değiştiriyor.',
      'Sulama zamanlaması doğrudan verimi etkiliyor.',
      'Bu kararlar tek tek düşünülemeyecek kadar birbirine bağlı.',
    ],
  },
  {
    icon: 'cloudRain' as IconName,
    label: 'Belirsiz sonuçlar',
    title: 'Sezon planı bir gecede değişebiliyor',
    points: [
      'Bir hastalık, beklenmedik bir don ya da fiyat düşüşü planı bozabiliyor.',
      'Tecrübe, komşudan duyulanlar ve tahmin aynı kararın içinde karışıyor.',
      'Karar veriliyor, ama neye dayandığı çoğu zaman net değil.',
    ],
  },
];

export const FTF_MODULES: FtfModule[] = [
  {
    id: 'tarla-kaydi',
    icon: 'clipboard',
    title: 'Tarla Ekle',
    summary: 'Konum, dekar, toprak, sulama, ürün ve geçmiş verim tek kayıtta.',
    problem: 'Tarlanın bilgisi dağınık; her karar baştan tahminle veriliyor.',
    approach:
      'Çiftçi tarlasını bir kez kaydeder: konum, dekar, toprak türü, sulama tipi, ürün, ekim tarihi, tohum, gübre ve önceki yılın verimi.',
    benefit: 'Uygulamadaki tüm değerlendirmeler bu kayda göre yapılır; bilgi bir kez girilir.',
  },
  {
    id: 'tarim-asistani',
    icon: 'bot',
    title: 'Yapay zekâ tarım asistanı',
    summary: 'Tarlada gördüğünüz sorunu yazın, fotoğraf ekleyin; olası nedenleri öğrenin.',
    problem: 'Bitkide görülen bir belirtinin nedeni sahada hemen anlaşılamıyor.',
    approach:
      '"Buğdayım sararmaya başladı, neden olabilir?" gibi bir soruya fotoğraf eklenebilir. Asistan olası nedenleri ve bunların sahada nasıl kontrol edileceğini anlatır.',
    benefit: 'Kesin teşhis değil, sahada doğrulanacak bir ön değerlendirme sunar.',
  },
  {
    id: 'akilli-uyarilar',
    icon: 'bell',
    title: 'Akıllı uyarılar',
    summary: 'Hava durumunun tarlanız için ne anlama geldiğini söyleyen uyarılar.',
    problem: 'Hava durumu bilgisi tek başına çiftçinin işine pek yaramıyor.',
    approach:
      'Don, aşırı sıcak, yağış, kuraklık ve rüzgâr risklerine; sulama ve ilaçlama zamanlamasına dair uyarılar gönderir. Örnek: "Yağış bekleniyor, sulamayı ertelemek değerlendirilebilir."',
    benefit: 'Riskler önceden görülür, işler doğru zamana göre planlanır.',
  },
  {
    id: 'kar-paneli',
    icon: 'wallet',
    title: 'Kâr paneli',
    summary: 'Giderlerinizi kalem kalem girin; tahmini üretimi, geliri ve net kârı görün.',
    problem: 'Giderler kayıt altında olmayınca kârın nereden kaçtığı görülmüyor.',
    approach:
      'Tarlaya küçük bir işletme gibi bakar: gübre, mazot, tohum, işçilik gibi giderlerden tahmini üretimi, geliri ve net kârı hesaplar.',
    benefit:
      'Tasarrufun nerede yapılabileceği netleşir. Örneğin 100 dönüm buğdayda gübre ve mazot, giderin yarısından fazlasını oluşturabiliyor.',
  },
  {
    id: 'ne-ekmeliyim',
    icon: 'scale',
    title: '"Ne ekmeliyim?"',
    summary: 'Aynı arazi için farklı ürünlerin tahmini sonuçlarını yan yana karşılaştırın.',
    problem: 'Hangi ürünün daha iyi sonuç vereceği çoğu zaman alışkanlıkla seçiliyor.',
    approach:
      'Örneğin 100 dönümde buğday, arpa ve yem bitkisi için tahmini gelir, gider, verim ve kâr hesaplanır; hesabın hangi varsayımlara dayandığı gösterilir.',
    benefit: 'Öneri değil karşılaştırma sunar; son kararı çiftçi verir.',
  },
  {
    id: 'uydu-takibi',
    icon: 'satellite',
    title: 'Uydu ile tarla takibi',
    summary: 'Tarlanızın zaman içindeki değişimini uydu görüntüleriyle bölge bölge izleyin.',
    problem: 'Büyük bir tarlada farklılaşan alanları gözle fark etmek zor.',
    approach:
      'Tarla bölgelere ayrılır: yeşil normal, sarı dikkat, kırmızı incelenmeli. Örnek bildirim: "85 dönümlük tarlanın kuzeydoğusunda gelişim farklı."',
    benefit: 'Çiftçi sahada hangi alana bakması gerektiğini bilir.',
  },
];

/** "Nasıl çalışır?" — üç adım (iş fikri belgesi §3). */
export const FTF_FLOW: FlowStep[] = [
  {
    id: 'tani',
    icon: 'clipboard',
    label: 'Tarlayı tanı',
    title: 'Kayıt oluşturulur',
    text: 'Konum ve üretim bilgileriyle tarlanın kaydı oluşturulur. Bilgi bir kez girilir.',
  },
  {
    id: 'izle',
    icon: 'satellite',
    label: 'Durumu izle',
    title: 'Tarla takip edilir',
    text: 'Yapay zekâ asistanı, akıllı uyarılar ve uydu takibiyle tarlanın durumu izlenir.',
  },
  {
    id: 'gor',
    icon: 'scale',
    label: 'Seçenekleri gör',
    title: 'Seçenekler karşılaştırılır',
    text: 'Kâr hesabı ve ekim senaryolarıyla seçenekler değerlendirilir; son kararı çiftçi verir.',
  },
];

/** "Çiftçinin bir günü" (iş fikri belgesi §5). */
export const FTF_DAY = [
  {
    icon: 'sun' as IconName,
    time: 'Sabah',
    text: 'Hava uyarısını görür. Yağış beklendiği için sulamayı ertelemeyi düşünür.',
  },
  {
    icon: 'bot' as IconName,
    time: 'Öğlen',
    text: 'Bitkideki belirtinin fotoğrafını asistana sorar; uydu takibinde farklı görünen alana sahada bakar.',
  },
  {
    icon: 'moon' as IconName,
    time: 'Akşam',
    text: 'Kâr panelinde giderlerini gözden geçirir, bir sonraki ekim için senaryoları karşılaştırır.',
  },
];

/** Yaklaşımımız (iş fikri belgesi §8). */
export const FTF_PRINCIPLES = [
  'Asistan kesin teşhis yerine olası nedenleri sunar.',
  'Fotoğraf analizi, sahada doğrulanması gereken bir ön değerlendirmedir.',
  'Ekim senaryoları öneri değil, karşılaştırma olarak gösterilir.',
  'Değerlendirmelerin olasılık ve varsayımlara dayandığı açıkça belirtilir.',
];

export const FTF_AUDIENCES: Audience[] = [
  {
    icon: 'sprout',
    title: 'Çiftçiler',
    text: 'Üretim yapan ve kararlarını tahmin yerine tarlasının verisine dayandırmak isteyen çiftçiler.',
  },
  {
    icon: 'graduation',
    title: 'Çiftçi adayları',
    text: 'Tarıma yeni başlamayı düşünenler. Tecrübe eksikliğini en çok hisseden bu grup için bilgilendirme ve yönlendirme öncelikli.',
  },
];

/** Galeri: temsili çizimler. TODO(STARK): gerçek ekran görüntüleri gelince görsellerle değiştirin. */
export const FTF_GALLERY = [
  { id: 'kar', title: 'Kâr paneli', caption: '100 dönüm buğday için örnek gider dağılımı.' },
  { id: 'uyari', title: 'Akıllı uyarılar', caption: 'Hava riskleri ve iş zamanlaması.' },
  { id: 'uydu', title: 'Uydu takibi', caption: 'Bölgelere ayrılmış tarla görünümü.' },
] as const;

export const FTF_FAQ: Faq[] = [
  {
    q: 'FTF bir şirket mi?',
    a: "Hayır. Farm Technology And Finance, Teknopark İstanbul'daki yazılım şirketimiz Stark Kod'un geliştirdiği bir yazılım ürünüdür.",
  },
  {
    q: "FTF'yi kimler kullanabilir?",
    a: 'Üretim yapan çiftçiler ve tarıma yeni başlamayı düşünen çiftçi adayları için tasarlanıyor.',
  },
  {
    q: 'FTF benim yerime karar verir mi?',
    a: 'Hayır. FTF olası nedenleri, seçenekleri ve bunların dayandığı varsayımları gösterir; son kararı her zaman çiftçi verir.',
  },
  {
    q: 'Fotoğraf analizi kesin teşhis mi?',
    a: 'Hayır. Fotoğraf analizi bir ön değerlendirmedir; sonucun mutlaka sahada doğrulanması gerekir.',
  },
  {
    q: 'Verilerim kiminle paylaşılır?',
    // TODO(STARK): veri paylaşım politikasının ayrıntıları
    a: 'Tarla ve üretim verileriniz yalnızca size değerlendirme sunmak için kullanılır; açık onayınız olmadan kimseyle paylaşılmaz.',
  },
  {
    q: 'FTF şu an kullanılabilir mi?',
    a: 'Evet. FTF\'nin web uygulaması yayında ve "Uygulamaya Giriş" bağlantısıyla açılabilir. Mobil uygulama geliştiriliyor; uydu takibine NDVI, su stresi ve bitki gelişimi ölçümleri ekleniyor.',
  },
  {
    q: 'Demo nasıl talep ederim?',
    a: 'Bu sayfadaki "Demo Talep Et" butonuyla iletişim formunu açın; konu otomatik olarak "FTF Demo Talebi" seçilir.',
  },
];

// ---------------------------------------------------------------------------------------------
// İngilizce (karar 0013). Kimlikler (id, icon) Türkçeyle aynıdır; yalnızca metinler çevrilir.
// ---------------------------------------------------------------------------------------------

const FTF_TEXT_EN = {
  byline: 'A Stark Kod product',
  tagline: 'A decision support app for agricultural technology and finance',
  valueProp:
    "We bring what's happening in the field into the farmer's daily decisions and financial plan.",
  intro:
    'Farmers often decide what to plant, when to irrigate and how much fertiliser to use based on experience and guesswork. At Stark Kod we are building FTF to support these decisions with data from the field, in a single app.',
};

const FTF_PROBLEMS_EN: typeof FTF_PROBLEMS = [
  {
    icon: 'repeat',
    label: 'Interlinked decisions',
    title: 'Every decision affects another',
    points: [
      'Planting time changes fertiliser needs, and fertiliser use changes costs.',
      'Irrigation timing directly affects yield.',
      'These decisions are too interconnected to be considered one by one.',
    ],
  },
  {
    icon: 'cloudRain',
    label: 'Uncertain outcomes',
    title: 'A season plan can change overnight',
    points: [
      'A disease, an unexpected frost or a price drop can upset the plan.',
      'Experience, what the neighbours say and guesswork get mixed into the same decision.',
      'A decision is made, but what it is based on is often unclear.',
    ],
  },
];

const FTF_MODULES_EN: FtfModule[] = [
  {
    id: 'tarla-kaydi',
    icon: 'clipboard',
    title: 'Add a Field',
    summary: 'Location, area, soil, irrigation, crop and past yield in a single record.',
    problem: 'Field information is scattered; every decision starts again from guesswork.',
    approach:
      "The farmer records the field once: location, area, soil type, irrigation type, crop, planting date, seed, fertiliser and last year's yield.",
    benefit:
      'Every assessment in the app is based on this record; information is entered only once.',
  },
  {
    id: 'tarim-asistani',
    icon: 'bot',
    title: 'AI farming assistant',
    summary:
      'Describe the problem you see in the field, add a photo and learn the possible causes.',
    problem: 'The cause of a symptom on a plant cannot always be understood on the spot.',
    approach:
      'A photo can be added to a question such as "My wheat is starting to turn yellow, what could be the cause?". The assistant explains the possible causes and how to check them in the field.',
    benefit:
      'It offers a preliminary assessment to be verified in the field, not a definitive diagnosis.',
  },
  {
    id: 'akilli-uyarilar',
    icon: 'bell',
    title: 'Smart alerts',
    summary: 'Alerts that tell you what the weather means for your field.',
    problem: 'Weather information on its own is of little use to a farmer.',
    approach:
      'It sends alerts about frost, extreme heat, rain, drought and wind risks, and about the timing of irrigation and spraying. Example: "Rain is expected; postponing irrigation may be worth considering."',
    benefit: 'Risks are seen in advance and work is planned for the right time.',
  },
  {
    id: 'kar-paneli',
    icon: 'wallet',
    title: 'Profit dashboard',
    summary: 'Enter your costs item by item and see estimated production, revenue and net profit.',
    problem: 'When costs are not recorded, it is hard to see where profit is being lost.',
    approach:
      'It treats the field like a small business: from costs such as fertiliser, diesel, seed and labour it calculates estimated production, revenue and net profit.',
    benefit:
      'It becomes clear where savings can be made. For example, on 100 decares of wheat, fertiliser and diesel can make up more than half of all costs.',
  },
  {
    id: 'ne-ekmeliyim',
    icon: 'scale',
    title: '"What should I plant?"',
    summary: 'Compare the estimated results of different crops on the same land side by side.',
    problem: 'Which crop will do better is often chosen out of habit.',
    approach:
      'For example, estimated revenue, cost, yield and profit are calculated for wheat, barley and fodder crops on 100 decares, and the assumptions behind the calculation are shown.',
    benefit: 'It offers a comparison, not a recommendation; the farmer makes the final decision.',
  },
  {
    id: 'uydu-takibi',
    icon: 'satellite',
    title: 'Satellite field monitoring',
    summary: 'Track how your field changes over time, zone by zone, with satellite imagery.',
    problem: 'In a large field it is hard to spot differing areas by eye.',
    approach:
      'The field is divided into zones: green is normal, yellow needs attention, red should be inspected. Example notification: "Growth differs in the north-east of the 85-decare field."',
    benefit: 'The farmer knows which area to check in the field.',
  },
];

const FTF_FLOW_EN: FlowStep[] = [
  {
    id: 'tani',
    icon: 'clipboard',
    label: 'Know the field',
    title: 'A record is created',
    text: 'A record of the field is created with its location and production details. Information is entered only once.',
  },
  {
    id: 'izle',
    icon: 'satellite',
    label: 'Monitor',
    title: 'The field is tracked',
    text: 'The field is monitored with the AI assistant, smart alerts and satellite tracking.',
  },
  {
    id: 'gor',
    icon: 'scale',
    label: 'See the options',
    title: 'Options are compared',
    text: 'Options are assessed with profit calculations and planting scenarios; the farmer makes the final decision.',
  },
];

const FTF_DAY_EN: typeof FTF_DAY = [
  {
    icon: 'sun',
    time: 'Morning',
    text: 'Sees a weather alert. With rain expected, considers postponing irrigation.',
  },
  {
    icon: 'bot',
    time: 'Midday',
    text: 'Asks the assistant about a photo of a plant symptom; checks the area that looks different in satellite monitoring.',
  },
  {
    icon: 'moon',
    time: 'Evening',
    text: 'Reviews costs in the profit dashboard and compares scenarios for the next planting.',
  },
];

const FTF_PRINCIPLES_EN = [
  'The assistant offers possible causes instead of a definitive diagnosis.',
  'Photo analysis is a preliminary assessment that must be verified in the field.',
  'Planting scenarios are shown as comparisons, not recommendations.',
  'We state clearly that assessments are based on probabilities and assumptions.',
];

const FTF_AUDIENCES_EN: Audience[] = [
  {
    icon: 'sprout',
    title: 'Farmers',
    text: 'Farmers already in production who want to base their decisions on data from their fields rather than guesswork.',
  },
  {
    icon: 'graduation',
    title: 'Aspiring farmers',
    text: 'People thinking of starting out in farming. Guidance comes first for this group, who feel the lack of experience most.',
  },
];

const FTF_GALLERY_EN = [
  {
    id: 'kar',
    title: 'Profit dashboard',
    caption: 'Example cost breakdown for 100 decares of wheat.',
  },
  { id: 'uyari', title: 'Smart alerts', caption: 'Weather risks and work timing.' },
  { id: 'uydu', title: 'Satellite monitoring', caption: 'A field divided into zones.' },
] as const;

const FTF_FAQ_EN: Faq[] = [
  {
    q: 'Is FTF a company?',
    a: 'No. Farm Technology And Finance is a software product developed by Stark Kod, our software company at Teknopark Istanbul.',
  },
  {
    q: 'Who can use FTF?',
    a: 'It is designed for farmers in production and for people thinking of starting out in farming.',
  },
  {
    q: 'Does FTF make decisions for me?',
    a: 'No. FTF shows possible causes, options and the assumptions behind them; the farmer always makes the final decision.',
  },
  {
    q: 'Is photo analysis a definitive diagnosis?',
    a: 'No. Photo analysis is a preliminary assessment; the result must always be verified in the field.',
  },
  {
    q: 'Who is my data shared with?',
    a: 'Your field and production data is used only to provide you with assessments; it is not shared with anyone without your explicit consent.',
  },
  {
    q: 'Can I use FTF now?',
    a: 'Yes. The FTF web app is live and can be opened with the "Open the App" link. Note that the app\'s interface is in Turkish. A mobile app is in development, and NDVI, water stress and plant growth measurements are being added to satellite monitoring.',
  },
  {
    q: 'How do I request a demo?',
    a: 'Use the "Request a Demo" button on this page to open the contact form; the topic "FTF Demo Request" is selected automatically.',
  },
];

/** Bileşenlerin kullandığı iki dilli FTF içeriği. */
export const FTF_CONTENT = {
  tr: {
    text: {
      byline: FTF.byline,
      tagline: FTF.tagline,
      valueProp: FTF.valueProp,
      intro: FTF.intro,
    },
    problems: FTF_PROBLEMS,
    modules: FTF_MODULES,
    flow: FTF_FLOW,
    day: FTF_DAY,
    principles: FTF_PRINCIPLES,
    audiences: FTF_AUDIENCES,
    gallery: FTF_GALLERY as readonly {
      id: 'kar' | 'uyari' | 'uydu';
      title: string;
      caption: string;
    }[],
    faq: FTF_FAQ,
  },
  en: {
    text: FTF_TEXT_EN,
    problems: FTF_PROBLEMS_EN,
    modules: FTF_MODULES_EN,
    flow: FTF_FLOW_EN,
    day: FTF_DAY_EN,
    principles: FTF_PRINCIPLES_EN,
    audiences: FTF_AUDIENCES_EN,
    gallery: FTF_GALLERY_EN as readonly {
      id: 'kar' | 'uyari' | 'uydu';
      title: string;
      caption: string;
    }[],
    faq: FTF_FAQ_EN,
  },
} satisfies Localized<unknown>;
