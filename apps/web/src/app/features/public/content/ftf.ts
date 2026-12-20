/**
 * Farm Technology And Finance (FTF) — Stark Kod'un ürünü (spec §1, §8.1, §8.2).
 * Kaynak: kullanıcının iş fikri belgesi "Farm_Technology_and_Finance_Is_Fikri.pdf" (karar 0008).
 * Kural: "biz" = Stark Kod. FTF bir şirket değil, Stark Kod'un geliştirdiği yazılımdır.
 * İlke: FTF çiftçinin yerine karar vermez; olası nedenleri, seçenekleri ve varsayımları gösterir.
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
