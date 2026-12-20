import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { routes } from '../../../app.routes';
import { loadGsap } from '../../../core/motion/gsap';
import { SeoService } from '../../../core/seo/seo';
import { ContactService } from '../../../core/api/contact.service';

/** Faz 2 kabul kriterleri: kimlik ayrımı (§1), SEO (§8.3), iletişim formu (§8.2). */
describe('Kamuya açık sayfalar', () => {
  // Tembel rota modülleri ilk testte derlenir; süreyi tek seferde burada öde.
  beforeAll(async () => {
    await Promise.all([loadGsap(), import('./ftf'), import('./contact')]);
  }, 30_000);

  let sent: unknown[];
  beforeEach(() => {
    sent = [];
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        { provide: ContactService, useValue: { send: async (m: unknown) => void sent.push(m) } },
      ],
    });
    // jsdom'da IntersectionObserver yok (harita yer tutucusu kullanır).
    globalThis.IntersectionObserver ??= class {
      observe = () => undefined;
      disconnect = () => undefined;
    } as unknown as typeof IntersectionObserver;
  });

  it('FTF bir Stark Kod ürünü olarak sunulur, şirket gibi anlatılmaz', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/urunler/farm-technology-and-finance');
    const el = harness.routeNativeElement!;
    expect(el.textContent).toContain('Bir Stark Kod ürünü');
    expect(el.textContent).not.toMatch(/FTF şirketi/i);
    expect(el.querySelector('a[data-track="ftf-cta-demo"]')?.getAttribute('href')).toBe(
      '/iletisim?konu=ftf-demo',
    );
  });

  it('SEO: başlık, açıklama, canonical ve JSON-LD (Organization + SoftwareApplication)', async () => {
    const harness = await RouterTestingHarness.create();
    TestBed.inject(SeoService).watchRouter({ onDestroy: () => () => undefined } as never);
    await harness.navigateByUrl('/urunler/farm-technology-and-finance');
    const doc = TestBed.inject(DOCUMENT);

    expect(TestBed.inject(Title).getTitle()).toBe('Farm Technology And Finance (FTF) | Stark Kod');
    expect(doc.querySelector('meta[name="description"]')?.getAttribute('content')).toContain(
      "Stark Kod'un geliştirdiği",
    );
    expect(doc.querySelector('link[rel="canonical"]')?.getAttribute('href')).toMatch(
      /\/urunler\/farm-technology-and-finance$/,
    );
    const types = [...doc.querySelectorAll('script[type="application/ld+json"]')].map(
      (s) => JSON.parse(s.textContent ?? '{}')['@type'],
    );
    expect(types).toContainEqual(['Organization', 'LocalBusiness']);
    expect(types).toContain('SoftwareApplication');
    const org = JSON.parse(doc.querySelector('script[type="application/ld+json"]')!.textContent!);
    expect(org.name).toBe('Stark Kod');
  });

  it('iletişim: ?konu=ftf-demo konuyu seçer, boş gönderim hata gösterir, geçerli gönderim mock servise gider', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/iletisim?konu=ftf-demo');
    const el = harness.routeNativeElement!;
    const select = el.querySelector<HTMLSelectElement>('#c-topic')!;
    expect(select.value).toBe('ftf-demo');

    const form = el.querySelector('form')!;
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(el.querySelectorAll('[role="alert"]').length).toBe(4);
    expect(sent.length).toBe(0);

    const type = (id: string, value: string) => {
      const input = el.querySelector<HTMLInputElement | HTMLTextAreaElement>(id)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    };
    type('#c-name', 'Test Kullanıcı');
    type('#c-email', 'test@example.com');
    type('#c-message', 'FTF demosu rica ediyoruz.');
    const consent = el.querySelector<HTMLInputElement>('#c-consent')!;
    consent.click();
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    await new Promise((r) => setTimeout(r, 0));
    await harness.fixture.whenStable();
    harness.detectChanges();

    expect(sent).toEqual([
      {
        name: 'Test Kullanıcı',
        email: 'test@example.com',
        organization: '',
        topic: 'ftf-demo',
        message: 'FTF demosu rica ediyoruz.',
        consent: true,
      },
    ]);
    expect(el.querySelector('[role="status"]')?.textContent).toContain('Mesajınız alındı');
  });

  it('honeypot doluysa gönderim yapılmaz', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/iletisim');
    const el = harness.routeNativeElement!;
    const set = (id: string, value: string) => {
      const input = el.querySelector<HTMLInputElement | HTMLTextAreaElement>(id)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    };
    set('#c-name', 'Bot');
    set('#c-email', 'bot@example.com');
    set('#c-message', 'Spam spam spam spam');
    set('#c-website', 'https://spam.example');
    el.querySelector<HTMLInputElement>('#c-consent')!.click();
    el.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await new Promise((r) => setTimeout(r, 0));
    await harness.fixture.whenStable();
    expect(sent.length).toBe(0);
  });
});
