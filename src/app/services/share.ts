import { computed, inject, Service, signal } from '@angular/core';
import { Horoscope } from './horoscope';
import { Weather } from './weather';

export interface SocialLinks {
  x: string;
  whatsapp: string;
  telegram: string;
}

@Service()
export class Share {
  private readonly horoscope = inject(Horoscope);
  private readonly weather = inject(Weather);

  private readonly _copied = signal(false);
  private readonly _fromSharedLink = signal(false);
  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  readonly copied = this._copied.asReadonly();
  readonly fromSharedLink = this._fromSharedLink.asReadonly();

  // Live shareable URL preserving name, birthDate, location & active fortune quote
  readonly shareUrl = computed(() => {
    const name = this.horoscope.name();
    const birthDate = this.horoscope.birthday();
    const location = this.weather.locationQuery();
    const q = this.horoscope.quoteIndex();
    const base =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}`
        : 'https://example.com/';

    const params = new URLSearchParams();
    if (name) params.set('name', name);
    params.set('birthDate', birthDate);
    if (location) params.set('location', location);
    params.set('q', String(q));
    return `${base}?${params.toString()}`;
  });

  readonly shareCaption = computed(() => {
    const p = this.horoscope.profile();
    const quote = this.horoscope.currentQuote();
    const who = p.name ? `${p.name}'s` : 'My';
    return `${who} Chinese Zodiac is ${p.animal.en} ${p.animal.zh} (${p.element.en} ${p.element.zh} · ${p.force.en} ${p.force.zh}) — "${quote.en}"`;
  });

  readonly socialLinks = computed<SocialLinks>(() => {
    const url = encodeURIComponent(this.shareUrl());
    const text = encodeURIComponent(this.shareCaption());
    return {
      x: `https://twitter.com/intent/tweet?text=${text}&url=${url}`,
      whatsapp: `https://wa.me/?text=${text}%20${url}`,
      telegram: `https://t.me/share/url?url=${url}&text=${text}`,
    };
  });

  /** Restores shared name, birthDate, location & quote when opened via a share link */
  syncFromUrl(): { name: string; birthDate: string; location: string } | null {
    if (typeof window === 'undefined') return null;
    const params = new URLSearchParams(window.location.search);
    const birthDate = params.get('birthDate') ?? params.get('bday');
    const name = params.get('name') ?? '';
    const location = params.get('location') ?? '';
    const q = params.get('q');

    if (birthDate && /^\d{4}-\d{2}-\d{2}$/.test(birthDate)) {
      this.horoscope.calculate(name, birthDate);
      if (q !== null && /^\d+$/.test(q)) {
        this.horoscope.setQuoteIndex(Number(q));
      }
      if (location) {
        this.weather.loadLocation(location);
      }
      this._fromSharedLink.set(true);
      return { name, birthDate, location };
    }
    return null;
  }

  /** Keeps browser address bar synced after form calculation so the URL is always share-ready */
  updateBrowserUrl(): void {
    if (typeof window === 'undefined' || !window.history?.replaceState) return;
    try {
      window.history.replaceState(null, '', this.shareUrl());
    } catch {
      // Ignore in restricted test/sandbox environments
    }
  }

  async copyLink(): Promise<void> {
    const url = this.shareUrl();
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(url);
      }
      this.triggerCopiedToast();
    } catch {
      this.triggerCopiedToast();
    }
  }

  async nativeShare(): Promise<void> {
    if (typeof navigator !== 'undefined' && 'share' in navigator) {
      try {
        await navigator.share({
          title: 'Chinese Horoscope · 微信运势',
          text: this.shareCaption(),
          url: this.shareUrl(),
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    await this.copyLink();
  }

  dismissSharedBanner(): void {
    this._fromSharedLink.set(false);
  }

  private triggerCopiedToast(): void {
    this._copied.set(true);
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this._copied.set(false), 2400);
  }
}
