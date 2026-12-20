import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

/** İletişim formu konuları (spec §8.2). `slug` URL'de ?konu= ile kullanılır. */
export const CONTACT_TOPICS = [
  { slug: 'genel', label: 'Genel' },
  { slug: 'ftf-demo', label: 'FTF Demo Talebi' },
  { slug: 'is-birligi', label: 'İş Birliği' },
  { slug: 'kariyer', label: 'Kariyer' },
] as const;

export type ContactTopic = (typeof CONTACT_TOPICS)[number]['slug'];

export interface ContactMessage {
  name: string;
  email: string;
  organization: string;
  topic: ContactTopic;
  message: string;
  consent: boolean;
}

/**
 * İletişim gönderimi — POST /api/contact (spec §12.1). Başarılıysa 202 döner; aksi hâlde hata fırlatır
 * ve form "gönderilemedi" durumunu gösterir. Bal küpü alanı formda ayıklanır, buraya gelmez.
 */
@Injectable({ providedIn: 'root' })
export class ContactService {
  private readonly http = inject(HttpClient);

  async send(message: ContactMessage): Promise<void> {
    await firstValueFrom(this.http.post('/api/contact', message, { observe: 'response' }));
  }
}
