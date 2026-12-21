import type { ErrorEvent as SentryEvent } from '@sentry/angular';
import { scrubEvent } from './error-monitoring';

describe('scrubEvent (karar 0014)', () => {
  it('kişisel alanları ve sorgu dizelerini siler', () => {
    const event = {
      type: undefined,
      user: { ip_address: '1.2.3.4', email: 'a@b.c' },
      request: {
        url: 'https://site.test/iletisim?konu=ftf-demo#form',
        query_string: 'konu=ftf-demo',
        cookies: { a: 'b' },
        headers: { 'User-Agent': 'x' },
        data: { message: 'merhaba' },
      },
      breadcrumbs: [
        { category: 'navigation', data: { from: '/a?x=1', to: '/b?y=2' } },
        { category: 'fetch', data: { url: '/api/contact?t=1', method: 'POST' } },
      ],
    } as SentryEvent;

    const out = scrubEvent(event);

    expect(out.user).toBeUndefined();
    expect(out.request).toEqual({ url: 'https://site.test/iletisim' });
    expect(out.breadcrumbs?.[0].data).toEqual({ from: '/a', to: '/b' });
    expect(out.breadcrumbs?.[1].data).toEqual({ url: '/api/contact', method: 'POST' });
  });

  it('isteği olmayan olayı bozmaz', () => {
    const event = { type: undefined, message: 'x' } as SentryEvent;
    expect(scrubEvent(event)).toEqual({ type: undefined, message: 'x' });
  });
});
