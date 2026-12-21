import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  effect,
  inject,
  Injector,
  input,
  signal,
} from '@angular/core';
import {
  FormField as SignalFormField,
  email,
  form,
  maxLength,
  minLength,
  required,
  submit,
  validate,
} from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';

import {
  CONTACT_TOPICS,
  ContactService,
  type ContactMessage,
  type ContactTopic,
} from '../../../core/api/contact.service';
import { LangService } from '../../../core/i18n/i18n';
import { Button } from '../../../shared/ui/button';
import { Container } from '../../../shared/ui/container';
import { Checkbox, FormField, Input, Select, Textarea } from '../../../shared/ui/form-controls';
import { ICONS } from '../../../shared/ui/icons';
import { COMPANY } from '../content/company';
import { OfficeMap } from '../ui/office-map';
import { PageHeader } from '../ui/page-header';

interface ContactModel extends ContactMessage {
  /** Honeypot: insanlar görmez; doluysa gönderim sessizce yok sayılır. */
  website: string;
}

const EMPTY: ContactModel = {
  name: '',
  email: '',
  organization: '',
  topic: 'genel',
  message: '',
  consent: false,
  website: '',
};

const TOPIC_EN: Record<ContactTopic, string> = {
  genel: 'General',
  'ftf-demo': 'FTF Demo Request',
  'is-birligi': 'Partnership',
  kariyer: 'Careers',
};

const isTopic = (v: string | undefined): v is ContactTopic =>
  CONTACT_TOPICS.some((t) => t.slug === v);

/**
 * İletişim — spec §8.2: form + Stark Kod adres kartı + tam genişlik harita (§9).
 * Form Angular Signal Forms ile doğrulanır; gönderim Faz 2'de MOCK (ContactService).
 * ?konu=ftf-demo ile "FTF Demo Talebi" seçili açılır (FTF sayfasındaki "Demo Talep Et").
 * Yapı referansı: Civo "Contact sales" (21st.dev/community/sites?site=www.civo.com&section=09-section)
 * — solda başlık/iletişim bilgisi, sağda yüzey üzerinde iki sütunlu form.
 */
@Component({
  selector: 'sk-contact',
  imports: [
    RouterLink,
    LucideDynamicIcon,
    SignalFormField,
    Button,
    Container,
    Checkbox,
    FormField,
    Input,
    Select,
    Textarea,
    OfficeMap,
    PageHeader,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sk-page-header
      align="center"
      [eyebrow]="t('İletişim', 'Contact')"
      [title]="t('Bize ulaşın', 'Get in touch')"
      [lead]="
        t(
          'Sorularınız, iş birliği teklifleriniz ve FTF demo talepleriniz için formu doldurun; en kısa sürede dönüş yapalım.',
          'Fill in the form for questions, partnership proposals and FTF demo requests; we will get back to you as soon as possible.'
        )
      "
      [crumbs]="[{ label: t('İletişim', 'Contact') }]"
    />

    <section
      [attr.aria-label]="t('İletişim formu ve bilgileri', 'Contact form and details')"
      class="py-16 sm:py-24"
    >
      <div skContainer class="grid gap-12 lg:grid-cols-12">
        <!-- Stark Kod iletişim kartı -->
        <aside aria-labelledby="iletisim-bilgileri" class="flex flex-col gap-6 lg:col-span-4">
          <h2 id="iletisim-bilgileri" class="text-display-sm">Stark Kod</h2>
          <address class="flex flex-col gap-4 text-base/relaxed text-muted-foreground not-italic">
            <span class="flex items-start gap-3">
              <svg [lucideIcon]="icons.mapPin" class="mt-1 size-5 shrink-0 text-primary" />
              <span>{{ company.location }}<br />{{ company.address.full }}</span>
            </span>
            @if (company.email) {
              <a
                [href]="'mailto:' + company.email"
                data-track="contact-email"
                class="flex items-center gap-3 hover:text-foreground"
              >
                <svg [lucideIcon]="icons.mail" class="size-5 shrink-0 text-primary" />
                {{ company.email }}
              </a>
            }
            @if (company.phone) {
              <a
                [href]="'tel:' + company.phone"
                data-track="contact-phone"
                class="flex items-center gap-3 hover:text-foreground"
              >
                <svg [lucideIcon]="icons.phone" class="size-5 shrink-0 text-primary" />
                {{ company.phone }}
              </a>
            }
            @for (s of company.socials; track s.href) {
              <a
                [href]="s.href"
                target="_blank"
                rel="noopener me"
                [attr.data-track]="'contact-social-' + s.label.toLowerCase()"
                class="flex items-center gap-3 hover:text-foreground"
              >
                <svg [lucideIcon]="icons.external" class="size-5 shrink-0 text-primary" />
                {{ s.label }}
                <span class="sr-only">{{
                  t('(yeni sekmede açılır)', '(opens in a new tab)')
                }}</span>
              </a>
            }
          </address>
          <p class="text-sm text-muted-foreground">
            @if (en) {
              Your personal data is processed under our
              <a routerLink="/kvkk" class="font-medium text-foreground underline underline-offset-4"
                >KVKK Privacy Notice</a
              >
              (in Turkish).
            } @else {
              Kişisel verileriniz
              <a routerLink="/kvkk" class="font-medium text-foreground underline underline-offset-4"
                >KVKK Aydınlatma Metni</a
              >
              kapsamında işlenir.
            }
          </p>
        </aside>

        <!-- Form -->
        <div class="rounded-2xl bg-surface p-6 sm:p-10 lg:col-span-8">
          @if (sent()) {
            <div
              role="status"
              class="flex flex-col items-start gap-4 py-8"
              tabindex="-1"
              #successBox
            >
              <span
                class="grid size-12 place-items-center rounded-full bg-accent text-accent-foreground"
              >
                <svg [lucideIcon]="icons.check" class="size-6" />
              </span>
              <h2 class="text-display-sm">
                {{ t('Mesajınız alındı', 'Your message has been received') }}
              </h2>
              <p class="text-muted-foreground">
                {{
                  t(
                    'Teşekkür ederiz. Ekibimiz en kısa sürede size dönüş yapacak.',
                    'Thank you. Our team will get back to you as soon as possible.'
                  )
                }}
              </p>
              <button
                skButton
                variant="outline"
                type="button"
                (click)="reset()"
                data-track="contact-new-message"
              >
                {{ t('Yeni mesaj gönder', 'Send a new message') }}
              </button>
            </div>
          } @else {
            <form
              novalidate
              (submit)="onSubmit($event)"
              class="relative grid gap-6 sm:grid-cols-2"
              aria-describedby="form-not"
            >
              <p id="form-not" class="text-sm text-muted-foreground sm:col-span-2">
                @if (en) {
                  Fields marked with <span class="text-destructive" aria-hidden="true">*</span> are
                  required.
                } @else {
                  <span class="text-destructive" aria-hidden="true">*</span> ile işaretli alanlar
                  zorunludur.
                }
              </p>

              <sk-form-field
                [label]="t('Ad Soyad', 'Full name')"
                for="c-name"
                [required]="true"
                [error]="errorOf('name')"
              >
                <input
                  skInput
                  id="c-name"
                  type="text"
                  autocomplete="name"
                  [formField]="f.name"
                  [attr.aria-invalid]="!!errorOf('name')"
                  [attr.aria-describedby]="errorOf('name') ? 'c-name-error' : null"
                />
              </sk-form-field>

              <sk-form-field
                [label]="t('E-posta', 'Email')"
                for="c-email"
                [required]="true"
                [error]="errorOf('email')"
              >
                <input
                  skInput
                  id="c-email"
                  type="email"
                  inputmode="email"
                  autocomplete="email"
                  [formField]="f.email"
                  [attr.aria-invalid]="!!errorOf('email')"
                  [attr.aria-describedby]="errorOf('email') ? 'c-email-error' : null"
                />
              </sk-form-field>

              <sk-form-field
                [label]="t('Kurum', 'Organisation')"
                for="c-org"
                [hint]="t('İsteğe bağlı', 'Optional')"
                [error]="errorOf('organization')"
              >
                <input
                  skInput
                  id="c-org"
                  type="text"
                  autocomplete="organization"
                  [formField]="f.organization"
                  [attr.aria-describedby]="errorOf('organization') ? 'c-org-error' : 'c-org-hint'"
                />
              </sk-form-field>

              <sk-form-field [label]="t('Konu', 'Topic')" for="c-topic" [required]="true">
                <div class="relative">
                  <select skSelect id="c-topic" [formField]="f.topic">
                    @for (t of topics; track t.slug) {
                      <option [value]="t.slug">{{ t.label }}</option>
                    }
                  </select>
                  <svg
                    [lucideIcon]="icons.chevronDown"
                    class="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
                  />
                </div>
              </sk-form-field>

              <sk-form-field
                class="sm:col-span-2"
                [label]="t('Mesajınız', 'Your message')"
                for="c-message"
                [required]="true"
                [error]="errorOf('message')"
              >
                <textarea
                  skTextarea
                  id="c-message"
                  rows="6"
                  [formField]="f.message"
                  [attr.aria-invalid]="!!errorOf('message')"
                  [attr.aria-describedby]="errorOf('message') ? 'c-message-error' : null"
                ></textarea>
              </sk-form-field>

              <!-- Honeypot: ekran dışında, sekme sırasında yok, ekran okuyuculardan gizli -->
              <div
                aria-hidden="true"
                class="pointer-events-none absolute top-0 left-0 -z-10 size-px overflow-hidden opacity-0"
              >
                <label for="c-website">{{ t('Web siteniz', 'Your website') }}</label>
                <input
                  id="c-website"
                  type="text"
                  tabindex="-1"
                  autocomplete="off"
                  [formField]="f.website"
                />
              </div>

              <div class="flex flex-col gap-2 sm:col-span-2">
                <div class="flex items-start gap-3">
                  <input
                    skCheckbox
                    type="checkbox"
                    id="c-consent"
                    [formField]="f.consent"
                    [attr.aria-invalid]="!!errorOf('consent')"
                    [attr.aria-describedby]="errorOf('consent') ? 'c-consent-error' : null"
                  />
                  <label for="c-consent" class="text-sm/relaxed text-foreground">
                    @if (en) {
                      I have read the
                      <a
                        routerLink="/kvkk"
                        class="font-medium underline underline-offset-4 hover:text-primary"
                        >KVKK Privacy Notice</a
                      >
                      (in Turkish) and give my explicit consent to the processing of my personal
                      data to respond to my request.
                    } @else {
                      <a
                        routerLink="/kvkk"
                        class="font-medium underline underline-offset-4 hover:text-primary"
                        >KVKK Aydınlatma Metni</a
                      >'ni okudum; kişisel verilerimin talebime yanıt verilmesi amacıyla işlenmesine
                      açık rıza veriyorum.
                    }
                    <span class="text-destructive" aria-hidden="true">*</span>
                    <span class="sr-only">{{ t('(zorunlu)', '(required)') }}</span>
                  </label>
                </div>
                @if (errorOf('consent'); as msg) {
                  <p id="c-consent-error" role="alert" class="text-sm font-medium text-destructive">
                    {{ msg }}
                  </p>
                }
              </div>

              @if (failed()) {
                <p role="alert" class="text-sm font-medium text-destructive sm:col-span-2">
                  {{
                    t(
                      'Mesajınız gönderilemedi. Lütfen biraz sonra tekrar deneyin.',
                      'Your message could not be sent. Please try again shortly.'
                    )
                  }}
                </p>
              }

              <div class="sm:col-span-2">
                <button
                  skButton
                  type="submit"
                  size="lg"
                  [disabled]="pending()"
                  [attr.aria-busy]="pending()"
                  data-track="contact-submit"
                >
                  {{ pending() ? t('Gönderiliyor…', 'Sending…') : t('Gönder', 'Send') }}
                </button>
              </div>
            </form>
          }
        </div>
      </div>
    </section>

    @defer (on immediate; hydrate on idle) {
      <div>
        <section [attr.aria-label]="t('Harita', 'Map')" class="border-t border-border">
          <sk-office-map />
        </section>
      </div>
    }
  `,
})
export class ContactPage {
  /** ?konu=… sorgu parametresi (withComponentInputBinding). */
  readonly konu = input<string>();

  protected readonly company = COMPANY;
  protected readonly icons = ICONS;
  private readonly i18n = inject(LangService);
  protected readonly en = this.i18n.lang() === 'en';
  protected readonly t = (tr: string, en: string) => this.i18n.t(tr, en);
  protected readonly topics = CONTACT_TOPICS.map((topic) => ({
    slug: topic.slug,
    label: this.en ? TOPIC_EN[topic.slug] : topic.label,
  }));

  private readonly contact = inject(ContactService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);

  protected readonly model = signal<ContactModel>({ ...EMPTY });
  protected readonly f = form(this.model, (p) => {
    const t = this.t;
    required(p.name, {
      message: t('Lütfen adınızı ve soyadınızı yazın.', 'Please enter your full name.'),
    });
    maxLength(p.name, 120, {
      message: t('Ad soyad en fazla 120 karakter olabilir.', 'Name can be at most 120 characters.'),
    });
    required(p.email, {
      message: t('Lütfen e-posta adresinizi yazın.', 'Please enter your email address.'),
    });
    email(p.email, {
      message: t(
        'Geçerli bir e-posta adresi yazın (ör. ad@kurum.com).',
        'Enter a valid email address (e.g. name@company.com).',
      ),
    });
    maxLength(p.organization, 160, {
      message: t(
        'Kurum adı en fazla 160 karakter olabilir.',
        'Organisation can be at most 160 characters.',
      ),
    });
    required(p.message, { message: t('Lütfen mesajınızı yazın.', 'Please enter your message.') });
    minLength(p.message, 10, {
      message: t(
        'Mesajınız en az 10 karakter olmalı.',
        'Your message must be at least 10 characters.',
      ),
    });
    maxLength(p.message, 4000, {
      message: t(
        'Mesajınız en fazla 4000 karakter olabilir.',
        'Your message can be at most 4000 characters.',
      ),
    });
    validate(p.consent, ({ value }) =>
      value()
        ? undefined
        : {
            kind: 'consent',
            message: t(
              'Devam etmek için açık rıza onayı gereklidir.',
              'Your explicit consent is required to continue.',
            ),
          },
    );
  });

  protected readonly pending = signal(false);
  protected readonly sent = signal(false);
  protected readonly failed = signal(false);

  constructor() {
    // URL'deki konu → formdaki seçim (yalnızca geçerli değerler).
    effect(() => {
      const slug = this.konu();
      if (isTopic(slug)) this.f.topic().value.set(slug);
    });
  }

  /** Hata metni yalnızca alan dokunulduktan (blur) veya gönderim denendikten sonra gösterilir. */
  protected errorOf(key: keyof ContactModel): string | null {
    const state = this.f[key]();
    if (!state.touched() || !state.invalid()) return null;
    return (
      state.errors()[0]?.message ?? this.t('Bu alanı kontrol edin.', 'Please check this field.')
    );
  }

  protected async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    if (this.pending()) return;
    this.failed.set(false);

    const ok = await submit(this.f, async () => {
      const value = this.model();
      if (value.website) return undefined; // bot: sessizce başarılı say
      this.pending.set(true);
      try {
        const { website: _hp, ...message } = value;
        void _hp;
        await this.contact.send(message);
      } catch {
        this.failed.set(true);
      } finally {
        this.pending.set(false);
      }
      return undefined;
    });

    if (ok && !this.failed()) {
      this.sent.set(true);
      afterNextRender(() => this.host.querySelector<HTMLElement>('[role="status"]')?.focus(), {
        injector: this.injector,
      });
    } else if (!ok) {
      // Hatalı alanların ilkine odaklan (ui-ux-pro-max: focus-management).
      this.f().markAsTouched();
      afterNextRender(
        () => this.host.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
        {
          injector: this.injector,
        },
      );
    }
  }

  protected reset(): void {
    const topic = this.model().topic;
    this.model.set({ ...EMPTY, topic });
    this.f().reset();
    this.sent.set(false);
  }
}
