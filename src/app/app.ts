import { Component, inject, OnInit, signal } from '@angular/core';
import { BirthdayCard } from './components/birthday-card/birthday-card';
import { DragonOverlay } from './components/dragon-overlay/dragon-overlay';
import { HeaderBar } from './components/header-bar/header-bar';
import { MovieList } from './components/movie-list/movie-list';
import { MovieOffers } from './components/movie-offers/movie-offers';
import { QuoteBubble } from './components/quote-bubble/quote-bubble';
import { ShareSheet } from './components/share-sheet/share-sheet';
import { ZodiacYears } from './components/zodiac-years/zodiac-years';
import { Share } from './services/share';

type AppTab = 'all' | 'zodiac' | 'movies' | 'quote' | 'share';

@Component({
  imports: [
    HeaderBar,
    BirthdayCard,
    ZodiacYears,
    QuoteBubble,
    ShareSheet,
    MovieList,
    MovieOffers,
    DragonOverlay,
  ],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App implements OnInit {
  protected readonly share = inject(Share);
  protected readonly activeTab = signal<AppTab>('all');

  ngOnInit(): void {
    // Restore shared birthday & quote if opened via a social share URL (?bday=...&q=...)
    this.share.syncFromUrl();
  }

  protected setTab(tab: AppTab): void {
    this.activeTab.set(tab);
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
}
