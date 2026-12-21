/**
 * KVKK ve gizlilik metinleri (spec §4.4, §14.2) — YER TUTUCU.
 * TODO(STARK): hukuk onayı. Bu metinler hukuki tavsiye değildir; yayından önce bir hukukçuya kontrol ettirin.
 * Veri sorumlusu Stark Kod'dur (FTF değil).
 */
import { COMPANY } from './company';

export interface LegalSection {
  title: string;
  paragraphs: string[];
}

export interface LegalDoc {
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}

const controller = COMPANY.legalName ?? COMPANY.name;

export const KVKK: LegalDoc = {
  title: 'KVKK Aydınlatma Metni',
  // TODO(STARK): yürürlük tarihi
  updated: 'Taslak',
  intro: `Bu aydınlatma metni, 6698 sayılı Kişisel Verilerin Korunması Kanunu ("KVKK") kapsamında, veri sorumlusu sıfatıyla ${controller} tarafından hazırlanmıştır.`,
  sections: [
    {
      title: 'Veri sorumlusu',
      // TODO(STARK): MERSİS / VERBİS bilgileri ve başvuru iletişim adresi
      paragraphs: [`${controller}, ${COMPANY.address.full}.`],
    },
    {
      title: 'İşlenen kişisel veriler',
      paragraphs: [
        'İletişim formu aracılığıyla bize ilettiğiniz ad-soyad, e-posta adresi, kurum adı ve mesaj içeriği.',
        'Site kullanımına ilişkin anonim istatistikler: ziyaret edilen sayfa, tıklanan bağlantı, tarayıcı ve cihaz türü, yaklaşık ülke/şehir. IP adresiniz saklanmaz; ziyaretçi sayımı günlük değişen bir anahtarla üretilen tek yönlü bir özetle yapılır.',
      ],
    },
    {
      title: 'İşleme amaçları ve hukuki sebepler',
      paragraphs: [
        'İletişim talebinize yanıt vermek (açık rızanız ve bir sözleşmenin kurulmasıyla doğrudan ilgili olması).',
        'Sitenin güvenliğini sağlamak ve kullanımını anonim olarak ölçmek (meşru menfaat).',
      ],
    },
    {
      title: 'Aktarım',
      paragraphs: [
        // TODO(STARK): yurt dışı aktarımı ve hukuki dayanağı (ör. Vercel, Supabase)
        'Verileriniz, hizmet aldığımız barındırma ve veritabanı sağlayıcılarının sunucularında saklanır.',
        "Sitede bir yazılım hatası oluştuğunda, hatanın teknik ayrıntıları (hata mesajı, sayfa yolu, tarayıcı türü) hata takibi hizmeti Sentry'ye iletilir. Bu kayıtlarda adınız, e-posta adresiniz, form içerikleriniz ve IP adresiniz yer almaz.",
      ],
    },
    {
      title: 'Saklama süresi',
      paragraphs: [
        // TODO(STARK): iletişim kayıtlarının saklama süresi
        'İletişim kayıtları talebin sonuçlanmasından sonra mevzuatın öngördüğü süre boyunca; anonim kullanım olayları en fazla 13 ay saklanır.',
      ],
    },
    {
      title: 'Haklarınız',
      paragraphs: [
        `KVKK m.11 uyarınca verilerinizin işlenip işlenmediğini öğrenme, düzeltilmesini veya silinmesini isteme ve itiraz etme haklarına sahipsiniz. Başvurularınızı ${COMPANY.email ? `${COMPANY.email} adresine veya ` : ''}iletişim sayfamız üzerinden iletebilirsiniz.`,
      ],
    },
  ],
};

export const PRIVACY: LegalDoc = {
  title: 'Gizlilik Politikası',
  updated: 'Taslak',
  intro: `${COMPANY.name} olarak gizliliğinize saygı duyuyor, yalnızca gerekli olan veriyi topluyoruz.`,
  sections: [
    {
      title: 'Çerez kullanmıyoruz',
      paragraphs: [
        'Bu site çerez veya tarayıcı yerel depolaması (localStorage) kullanmaz. Oturum, sekme kapanınca silinen geçici bir kimlikle (sessionStorage) takip edilir.',
      ],
    },
    {
      title: 'Anonim ziyaret istatistikleri',
      paragraphs: [
        'Hangi sayfaların görüntülendiğini ve hangi bağlantılara tıklandığını, sitemizi geliştirmek için kendi sistemimizde sayarız. Üçüncü taraf analitik hizmeti kullanmayız ve form alanlarına yazdıklarınızı izlemeyiz.',
        'IP adresiniz saklanmaz. Aynı gün içindeki ziyaretleri birleştirmek için her gün değişen bir anahtarla tek yönlü özet üretilir; günler arasında takip yapılamaz.',
      ],
    },
    {
      title: 'Hata kayıtları',
      paragraphs: [
        'Sitenin düzgün çalıştığından emin olmak için yazılım hatalarını Sentry hizmetiyle kaydederiz. Bir hata oluştuğunda yalnızca teknik ayrıntılar gönderilir: hata mesajı, hatanın oluştuğu sayfa yolu, tarayıcı ve işletim sistemi türü.',
        'Bu kayıtlara adınız, e-posta adresiniz, form alanlarına yazdıklarınız, çerezler ve IP adresiniz eklenmez. Hata takibi çerez kullanmaz.',
      ],
    },
    {
      title: 'Harita',
      paragraphs: [
        "İletişim sayfasındaki harita Google Maps tarafından sağlanır ve yalnızca harita görünür olduğunda yüklenir. Bu noktada Google'ın gizlilik koşulları geçerlidir.",
      ],
    },
    {
      title: 'İletişim',
      paragraphs: [
        'Gizlilikle ilgili sorularınız için iletişim sayfamızdaki formu kullanabilirsiniz.',
      ],
    },
  ],
};
