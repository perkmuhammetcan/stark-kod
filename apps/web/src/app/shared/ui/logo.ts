import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type LogoVariant = 'full' | 'mark' | 'wordmark' | 'lockup';
export type LogoTone = 'light' | 'dark' | 'current';

const BASE = '/brand/stark-kod/';

/** viewBox oranları (genişlik / yükseklik) — SVG dosyalarından. */
const RATIO = { full: 726 / 844, mark: 517 / 485, wordmark: 726 / 356 } as const;

/**
 * Stark Kod logosu — spec §7.6.
 *
 * - tone="light": açık zemin, orijinal renkli SVG'ler.
 * - tone="dark": koyu zemin. Tam logo için hazır koyu sürüm; amblem/yazı için mono SVG,
 *   CSS maskesiyle token rengine boyanır (kurt: brand-300, yazı: cream-50).
 * - tone="current": tek renk, `currentColor`.
 * - variant="lockup": header yerleşimi — amblem + yanında "STARK KOD" yazısı.
 *
 * Logo dosyaları değiştirilmez; renkler, gölge, esnetme yasak (spec §7.6).
 */
@Component({
  selector: 'sk-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'inline-flex shrink-0 items-center',
    // label boşsa (ör. aria-label'lı bir bağlantının içinde) logo dekoratiftir.
    '[attr.role]': "label() ? 'img' : null",
    '[attr.aria-label]': 'label() || null',
    '[attr.aria-hidden]': "label() ? null : 'true'",
    '[style.gap.px]': "variant() === 'lockup' ? height() * 0.28 : null",
  },
  template: `
    @for (part of parts(); track part.key) {
      @if (part.mask) {
        <span
          aria-hidden="true"
          class="block shrink-0"
          [style.width.px]="part.width"
          [style.height.px]="part.height"
          [style.background-color]="part.color"
          [style.mask]="part.mask"
        ></span>
      } @else {
        <img
          alt=""
          aria-hidden="true"
          class="block shrink-0"
          [src]="part.src"
          [width]="part.width"
          [height]="part.height"
          decoding="async"
        />
      }
    }
  `,
})
export class Logo {
  readonly variant = input<LogoVariant>('lockup');
  readonly tone = input<LogoTone>('light');
  /** Piksel cinsinden yükseklik. Header: 32–40, en küçük amblem: 24 (spec §7.6). */
  readonly height = input(40);
  readonly label = input('Stark Kod');

  protected readonly parts = computed(() => {
    const variant = this.variant();
    const tone = this.tone();
    const h = this.height();

    if (variant === 'lockup') {
      // Yazı, amblemin %62'si yüksekliğinde; optik olarak dikey ortalanır.
      return [this.part('mark', tone, h), this.part('wordmark', tone, Math.round(h * 0.62))];
    }
    return [this.part(variant, tone, h)];
  });

  private part(kind: Exclude<LogoVariant, 'lockup'>, tone: LogoTone, height: number) {
    const width = Math.round(height * RATIO[kind]);
    const base = { key: kind, width, height };

    if (tone === 'light') {
      return {
        ...base,
        src: `${BASE}stark-kod-${kind === 'full' ? 'logo' : kind}.svg`,
        mask: null,
        color: null,
      };
    }
    if (tone === 'dark' && kind === 'full') {
      return { ...base, src: `${BASE}stark-kod-logo-dark-bg.svg`, mask: null, color: null };
    }

    const file = kind === 'full' ? 'logo-mono' : kind === 'mark' ? 'mark-mono' : 'wordmark';
    const color =
      tone === 'current'
        ? 'currentColor'
        : kind === 'mark'
          ? 'var(--color-brand-300)'
          : 'var(--color-cream-50)';
    return {
      ...base,
      src: null,
      mask: `url(${BASE}stark-kod-${file}.svg) center / contain no-repeat`,
      color,
    };
  }
}
