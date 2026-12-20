import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes, withComponentInputBinding())],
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
      'Sayfa bulunamadı',
    );
  });
});
