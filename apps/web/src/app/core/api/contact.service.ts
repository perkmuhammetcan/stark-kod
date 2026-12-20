import { Injectable } from '@angular/core';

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
 * İletişim gönderimi — FAZ 2: MOCK. Gerçek POST /api/contact bağlantısı Faz 3'te yapılacak.
 * Hiçbir yere veri göndermez ve saklamaz; yalnızca gecikme taklidi yapar.
 */
@Injectable({ providedIn: 'root' })
export class ContactService {
  async send(message: ContactMessage): Promise<void> {
    void message; // Faz 3: this.http.post('/api/contact', message)
    await new Promise((resolve) => setTimeout(resolve, 700));
  }
}
