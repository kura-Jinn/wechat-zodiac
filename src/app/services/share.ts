import { computed, inject, Service, signal } from '@angular/core';
import { Horoscope } from './horoscope';

export interface SocialLinks {
  x: string;
  whatsapp: string;
  telegram: string;
}

@Service()
export class Share {
  private readonly horoscope = inject(Horoscope);

  private readonly _copied = signal(false);
  private readonly _fromSharedLink = signal(false);
  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  readonly copied = this._copied.asReadonly();
  readonly fromSharedLink = this._fromSharedLink.asReadonly();

  // Automatically updates whenever the user picks a new birthday or draws a new quote!
  readonly shareUrl = computed(() => {
    const bday = this.horoscope.birthday();
    const q = this.horoscope.quoteIndex();
    const base =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}`
        : 'https://example.com/';
    const params = new URLSearchParams({ bday, q: String(q) });
    return `${base}?${params.toString()}`;
  });

  readonly shareCaption = computed(() => {
    const p = this.horoscope.profile();
    const quote = this.horoscope.currentQuote();
    return `WeChat Zodiac · ${p.titleEn} (${p.titleZh}) ${p.animal.emoji} | ${quote.luckEn} (${quote.luckZh}): "${quote.en}" — ${quote.zh}`;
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

  /** Reads ?bday=YYYY-MM-DD&q=N from the browser URL when someone opens a shared link */
  syncFromUrl(): void {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const bday = params.get('bday');
    const q = params.get('q');

    if (bday && /^\d{4}-\d{2}-\d{2}$/.test(bday)) {
      this.horoscope.setBirthday(bday);
      this._fromSharedLink.set(true);
    }
    if (q !== null && /^\d+$/.test(q)) {
      this.horoscope.setQuoteIndex(Number(q));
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
          title: 'WeChat Zodiac · Chinese Horoscope',
          text: this.shareCaption(),
          url: this.shareUrl(),
        });
        return;
      } catch {
        // User dismissed native share dialog or unsupported — fall back to copy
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
