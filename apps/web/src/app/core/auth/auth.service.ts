import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import type { Session, SupabaseClient } from '@supabase/supabase-js';

import { environment } from '../../../environments/environment';

export type SignInError = 'invalid' | 'unconfigured' | 'network';

/**
 * Panel kimliği (spec §13.1): supabase-js ile e-posta + şifre. Kayıt yok; yöneticiler Supabase'den davet edilir.
 * Yalnızca /panel rotalarında (lazy) kullanılır, kamuya açık sitenin paketine girmez.
 * Oturum supabase-js'in kendi localStorage kaydındadır (yalnızca yönetici tarayıcısı, çerez yok).
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private client: SupabaseClient | null = null;
  private initPromise: Promise<void> | null = null;

  private readonly session = signal<Session | null>(null);
  /** İlk oturum okuması bitti mi (guard bunu bekler). */
  readonly ready = signal(false);
  readonly isSignedIn = computed(() => this.session() !== null);
  readonly email = computed(() => this.session()?.user.email ?? null);
  /** API 403 döndürdüyse: giriş yapılmış ama admin_users'ta değil. */
  readonly forbidden = signal(false);

  readonly configured = Boolean(environment.supabaseUrl && environment.supabasePublishableKey);

  /** Oturumu bir kez yükler; sonraki çağrılar aynı sözü döndürür. */
  init(): Promise<void> {
    this.initPromise ??= this.load();
    return this.initPromise;
  }

  private async load(): Promise<void> {
    if (!this.browser || !this.configured) {
      this.ready.set(true);
      return;
    }

    const { createClient } = await import('@supabase/supabase-js');
    this.client = createClient(environment.supabaseUrl, environment.supabasePublishableKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    });
    const { data } = await this.client.auth.getSession();
    this.session.set(data.session);
    this.client.auth.onAuthStateChange((_event, session) => {
      this.session.set(session);
      if (!session) this.forbidden.set(false);
    });
    this.ready.set(true);
  }

  /** Geçerli erişim token'ı (supabase-js süresi dolmak üzereyse kendisi yeniler). */
  async accessToken(): Promise<string | null> {
    await this.init();
    if (!this.client) return null;
    const { data } = await this.client.auth.getSession();
    return data.session?.access_token ?? null;
  }

  async signIn(email: string, password: string): Promise<SignInError | null> {
    await this.init();
    if (!this.client) return 'unconfigured';
    try {
      const { error } = await this.client.auth.signInWithPassword({ email, password });
      if (!error) {
        this.forbidden.set(false);
        return null;
      }
      return error.status && error.status >= 500 ? 'network' : 'invalid';
    } catch {
      return 'network';
    }
  }

  async signOut(): Promise<void> {
    await this.init();
    await this.client?.auth.signOut();
    this.session.set(null);
    this.forbidden.set(false);
  }
}
