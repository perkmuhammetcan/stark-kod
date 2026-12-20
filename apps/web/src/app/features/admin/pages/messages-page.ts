import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { firstValueFrom } from 'rxjs';

import type { Message, Messages } from '../data/admin-api';
import { PanelState, query } from '../data/panel-state';
import { PANEL_ICONS, dateTime, fmt } from '../ui/format';
import { PanelCard } from '../ui/panel-card';

const PAGE_SIZE = 20;

/** /panel/mesajlar — iletişim formu mesajları (sayfalı), okundu/okunmadı işaretleme (spec §12.2). */
@Component({
  selector: 'sk-panel-messages',
  imports: [PanelCard, LucideDynamicIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <sk-panel-card
      [heading]="heading()"
      [loading]="messages.initialLoading()"
      [refreshing]="messages.refreshing()"
      [error]="!!messages.error()"
      [empty]="!items().length"
      [emptyHint]="
        unreadOnly() ? 'Okunmamış mesaj yok.' : 'Henüz iletişim formundan mesaj gelmedi.'
      "
      [skeletonRows]="8"
      (retry)="messages.reload()"
    >
      <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
        <label class="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            class="size-4 accent-(--primary)"
            [checked]="unreadOnly()"
            (change)="setUnreadOnly($any($event.target).checked)"
          />
          Yalnızca okunmamışlar
        </label>
        @if (actionError()) {
          <p class="text-sm text-destructive" role="alert">İşlem kaydedilemedi, tekrar deneyin.</p>
        }
      </div>

      <ul class="flex flex-col divide-y divide-border/70">
        @for (m of items(); track m.id) {
          <li class="py-3">
            <article [attr.aria-labelledby]="'mesaj-' + m.id">
              <div class="flex flex-wrap items-start justify-between gap-2">
                <div class="min-w-0">
                  <h3
                    [id]="'mesaj-' + m.id"
                    class="flex items-center gap-2 font-sans text-sm font-semibold"
                  >
                    @if (!m.isRead) {
                      <span
                        class="size-2 shrink-0 rounded-full bg-primary"
                        aria-hidden="true"
                      ></span>
                      <span class="sr-only">Okunmadı:</span>
                    }
                    {{ m.fullName }}
                    @if (m.subject) {
                      <span
                        class="rounded-md bg-foreground/[0.06] px-1.5 py-0.5 text-xs font-medium"
                        >{{ m.subject }}</span
                      >
                    }
                  </h3>
                  <p class="mt-0.5 text-xs text-muted-foreground">
                    <a class="underline-offset-4 hover:underline" [href]="'mailto:' + m.email">{{
                      m.email
                    }}</a>
                    @if (m.company) {
                      · {{ m.company }}
                    }
                    · <time [attr.datetime]="m.createdAt">{{ when(m) }}</time>
                  </p>
                </div>
                <button
                  type="button"
                  class="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-sm text-muted-foreground hover:bg-foreground/5 hover:text-foreground disabled:opacity-50"
                  [disabled]="busy() === m.id"
                  (click)="toggleRead(m)"
                >
                  <svg [lucideIcon]="m.isRead ? icons.mail : icons.mailOpen" class="size-4" />
                  {{ m.isRead ? 'Okunmadı yap' : 'Okundu işaretle' }}
                </button>
              </div>
              <p class="mt-2 text-sm whitespace-pre-line text-foreground">{{ m.message }}</p>
            </article>
          </li>
        }
      </ul>

      @if (pageCount() > 1) {
        <nav
          class="mt-3 flex items-center justify-between gap-2 border-t border-border/70 pt-3"
          aria-label="Mesaj sayfaları"
        >
          <button
            type="button"
            class="inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-lg px-3 text-sm hover:bg-foreground/5 disabled:cursor-not-allowed disabled:opacity-40"
            [disabled]="page() === 1"
            (click)="page.set(page() - 1)"
          >
            <svg [lucideIcon]="icons.prev" class="size-4" /> Önceki
          </button>
          <span class="text-sm text-muted-foreground tabular-nums"
            >Sayfa {{ page() }} / {{ pageCount() }}</span
          >
          <button
            type="button"
            class="inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-lg px-3 text-sm hover:bg-foreground/5 disabled:cursor-not-allowed disabled:opacity-40"
            [disabled]="page() >= pageCount()"
            (click)="page.set(page() + 1)"
          >
            Sonraki <svg [lucideIcon]="icons.next" class="size-4" />
          </button>
        </nav>
      }
    </sk-panel-card>
  `,
})
export class MessagesPage {
  private readonly http = inject(HttpClient);
  private readonly state = inject(PanelState);

  protected readonly icons = PANEL_ICONS;
  protected readonly page = signal(1);
  protected readonly unreadOnly = signal(false);
  protected readonly busy = signal<number | null>(null);
  protected readonly actionError = signal(false);

  protected readonly messages = query<Messages>(() => {
    this.state.refreshTick();
    return {
      url: '/api/admin/messages',
      params: { page: this.page(), pageSize: PAGE_SIZE, unread: this.unreadOnly() },
    };
  });

  protected readonly items = computed(() => this.messages.value()?.items ?? []);
  protected readonly pageCount = computed(() =>
    Math.max(1, Math.ceil((this.messages.value()?.total ?? 0) / PAGE_SIZE)),
  );
  protected readonly heading = computed(() => {
    const v = this.messages.value();
    return v ? `İletişim mesajları · ${fmt.int(v.unread)} okunmamış` : 'İletişim mesajları';
  });

  protected when(m: Message): string {
    return dateTime(m.createdAt);
  }

  protected setUnreadOnly(value: boolean): void {
    this.unreadOnly.set(value);
    this.page.set(1);
  }

  protected async toggleRead(m: Message): Promise<void> {
    this.busy.set(m.id);
    this.actionError.set(false);
    try {
      await firstValueFrom(this.http.patch(`/api/admin/messages/${m.id}`, { isRead: !m.isRead }));
      this.messages.reload();
    } catch {
      this.actionError.set(true);
    } finally {
      this.busy.set(null);
    }
  }
}
