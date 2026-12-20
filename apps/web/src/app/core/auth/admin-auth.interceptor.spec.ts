import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { adminAuthInterceptor } from './admin-auth.interceptor';
import { safeReturnUrl } from './auth.guard';
import { AuthService } from './auth.service';

/** Spec §16 Faz 4: token yalnızca /api/admin/* isteklerine eklenir; 403 → "Yetkiniz yok". */
describe('adminAuthInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  let auth: {
    accessToken: () => Promise<string | null>;
    forbidden: { set: (v: boolean) => void };
    signOut: () => Promise<void>;
  };
  let forbidden: boolean;

  beforeEach(() => {
    forbidden = false;
    auth = {
      accessToken: async () => 'test-token',
      forbidden: { set: (v: boolean) => (forbidden = v) },
      signOut: async () => undefined,
    };
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([adminAuthInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: auth },
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
  });

  afterEach(() => backend.verify());

  const flushMicrotasks = () => new Promise((r) => setTimeout(r));

  it('/api/admin isteklerine Bearer token ekler', async () => {
    const done = firstValueFrom(http.get('/api/admin/overview'));
    await flushMicrotasks();
    const req = backend.expectOne('/api/admin/overview');
    expect(req.request.headers.get('Authorization')).toBe('Bearer test-token');
    req.flush({});
    await done;
  });

  it('diğer API isteklerine token eklemez', async () => {
    const done = firstValueFrom(http.post('/api/contact', {}));
    const req = backend.expectOne('/api/contact');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush(null);
    await done;

    const admins = firstValueFrom(http.get('/api/administrators'));
    const other = backend.expectOne('/api/administrators');
    expect(other.request.headers.has('Authorization')).toBe(false);
    other.flush(null);
    await admins;
  });

  it('403 yanıtında yetkisiz durumunu işaretler', async () => {
    const done = firstValueFrom(http.get('/api/admin/live')).catch((e: unknown) => e);
    await flushMicrotasks();
    backend.expectOne('/api/admin/live').flush(null, { status: 403, statusText: 'Forbidden' });
    await done;
    expect(forbidden).toBe(true);
  });
});

describe('safeReturnUrl', () => {
  it('yalnızca panel içi adreslere döner', () => {
    expect(safeReturnUrl('/panel/sayfalar')).toBe('/panel/sayfalar');
    expect(safeReturnUrl('/panel?x=1')).toBe('/panel?x=1');
    expect(safeReturnUrl('https://evil.example/panel')).toBe('/panel');
    expect(safeReturnUrl('//evil.example')).toBe('/panel');
    expect(safeReturnUrl('/paneller')).toBe('/panel');
    expect(safeReturnUrl('/panel/giris')).toBe('/panel');
    expect(safeReturnUrl(undefined)).toBe('/panel');
  });
});
