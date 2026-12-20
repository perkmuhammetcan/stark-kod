import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { App } from './app';
import { routes } from './app.routes';
import { loadGsap } from './core/motion/gsap';
import { SmoothScrollService } from './core/motion/smooth-scroll.service';

describe('App', () => {
  // GSAP dinamik import edilir; test ortamı kapanmadan önce modül önbelleğe alınsın.
  beforeAll(() => loadGsap());

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        // Lenis jsdom'da çalışmaz (ResizeObserver yok); gerçek davranış e2e testinde doğrulanır.
        {
          provide: SmoothScrollService,
          useValue: { init: () => undefined, stop: () => undefined, start: () => undefined },
        },
      ],
    }).compileComponents();
  });

  it('uygulama oluşturulur', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('bilinmeyen rota 404 sayfasını gösterir', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/olmayan-sayfa');
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toContain(
      'sayfa bulunamadı',
    );
  });

  it('sayfa iskeleti: içeriğe atla, ana menü (spec §8) ve footer', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    const skip = el.querySelector<HTMLAnchorElement>('a[href="#icerik"]');
    expect(skip?.textContent?.trim()).toBe('İçeriğe atla');
    expect(el.querySelector('main#icerik')).toBeTruthy();

    const menu = el.querySelector('nav[aria-label="Ana menü"]');
    const labels = [
      ...(menu?.querySelectorAll(':scope > ul > li > a, :scope > ul > li button') ?? []),
    ].map((n) => n.textContent?.trim());
    expect(labels).toEqual(['Ana Sayfa', 'Hakkımızda', 'Ürünlerimiz', 'Haberler', 'İletişim']);
    expect(el.querySelector('a[data-track="nav-cta-contact"]')?.textContent?.trim()).toBe(
      'Bize Ulaşın',
    );
    expect(el.querySelector('a[data-track="nav-products-ftf"]')?.getAttribute('href')).toBe(
      '/urunler/farm-technology-and-finance',
    );

    const footer = el.querySelector('sk-footer');
    expect(footer?.textContent).toContain('Stark Kod');
    expect(footer?.querySelector('a[href="/kvkk"]')).toBeTruthy();
  });

  it('mobil menü düğmesi aria-expanded durumunu yansıtır', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const button = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      'button[aria-controls="mobile-menu"]',
    )!;
    expect(button.getAttribute('aria-expanded')).toBe('false');
    button.click();
    await fixture.whenStable();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(button.getAttribute('aria-label')).toBe('Menüyü kapat');
  });
});
