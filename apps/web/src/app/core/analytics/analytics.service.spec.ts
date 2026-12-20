import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { ANALYTICS, AnalyticsService, isTracked } from './analytics.service';

@Component({ template: '' })
class Blank {}

interface Sent {
  sessionId: string;
  events: { type: string; path: string; targetId?: string; text?: string; href?: string }[];
}

/** Spec §10.1 — oturum yaşam döngüsü, toplu gönderim, /panel hariç tutma, sessiz hata. */
describe('AnalyticsService', () => {
  let sent: Sent[];
  let fetchMock: ReturnType<typeof vi.fn>;
  let router: Router;

  const events = () => sent.flatMap((b) => b.events);

  beforeEach(async () => {
    vi.useFakeTimers();
    sessionStorage.clear();
    sent = [];
    fetchMock = vi.fn(async (_url: string, init: RequestInit) => {
      sent.push(JSON.parse(String(init.body)) as Sent);
      return new Response(null, { status: 204 });
    });
    vi.stubGlobal('fetch', fetchMock);
    Object.defineProperty(navigator, 'sendBeacon', {
      configurable: true,
      value: (_url: string, blob: Blob) => {
        void blob.text().then((t) => sent.push(JSON.parse(t) as Sent));
        return true;
      },
    });

    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: '', component: Blank },
          { path: 'iletisim', component: Blank },
          { path: 'panel', component: Blank },
        ]),
      ],
    });
    router = TestBed.inject(Router);
    TestBed.inject(AnalyticsService).init();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    document.body.innerHTML = '';
  });

  async function go(url: string): Promise<void> {
    await router.navigateByUrl(url);
    await vi.advanceTimersByTimeAsync(0);
  }

  it('ilk sayfada session_start + pageview, 5 sn sonra tek istekte gönderir', async () => {
    await go('/');
    expect(fetchMock).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(ANALYTICS.flushMs);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe('/api/collect');
    expect(events().map((e) => e.type)).toEqual(['session_start', 'pageview']);
    expect(sessionStorage.getItem(ANALYTICS.sessionKey)).toBe(sent[0].sessionId);
  });

  it('data-track ve metni (80 karakter) alır; form alanı değerini asla göndermez', async () => {
    await go('/');
    document.body.innerHTML = `
      <form><input id="ad" value="Gizli Ad Soyad" />
        <button data-track="form-submit"><span id="ic">${'Gönder '.repeat(30)}</span></button></form>
      <a href="/iletisim" id="link">İletişim</a>`;

    document.getElementById('ic')!.click();
    document.getElementById('link')!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    document.getElementById('ad')!.click(); // a/button/data-track değil → izlenmez
    await vi.advanceTimersByTimeAsync(ANALYTICS.flushMs);

    const clicks = events().filter((e) => e.type === 'click');
    expect(clicks).toHaveLength(2);
    expect(clicks[0].targetId).toBe('form-submit');
    expect(clicks[0].text!.length).toBeLessThanOrEqual(80);
    expect(clicks[1].href).toBe('/iletisim');
    expect(JSON.stringify(sent)).not.toContain('Gizli Ad Soyad');
  });

  it('/panel rotaları izlenmez', async () => {
    await go('/panel');
    await vi.advanceTimersByTimeAsync(ANALYTICS.flushMs + ANALYTICS.heartbeatMs);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(isTracked('/panel/mesajlar')).toBe(false);
    expect(isTracked('/paneller')).toBe(true);
  });

  it("10 olayda bir beklemeden gönderir; heartbeat 15 sn'de bir", async () => {
    await go('/');
    for (let i = 0; i < 8; i++) await go(i % 2 ? '/' : '/iletisim');
    expect(fetchMock).toHaveBeenCalledTimes(1);

    sent = [];
    await vi.advanceTimersByTimeAsync(ANALYTICS.heartbeatMs);
    expect(events().some((e) => e.type === 'heartbeat')).toBe(true);
  });

  it('sayfa gizlenince session_end sendBeacon ile gider', async () => {
    await go('/iletisim');
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' });
    document.dispatchEvent(new Event('visibilitychange'));
    await vi.advanceTimersByTimeAsync(0);
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });

    expect(fetchMock).not.toHaveBeenCalled();
    expect(events().map((e) => e.type)).toEqual(['session_start', 'pageview', 'session_end']);
    expect(events().at(-1)!.path).toBe('/iletisim');
  });

  it('ağ hatası sessizce yutulur', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    await go('/');
    await expect(vi.advanceTimersByTimeAsync(ANALYTICS.flushMs)).resolves.not.toThrow();
    expect(fetchMock).toHaveBeenCalled();
  });
});
