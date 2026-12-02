import { Component, computed, inject, input } from '@angular/core';
import { DragonFx } from '../../services/dragon-fx';
import {
  ChineseMovie,
  ELEMENT_SYMBOLS,
  formatUsd,
  MOVIE_PRICING,
  Movies,
} from '../../services/movies';

@Component({
  selector: 'app-movie-card',
  imports: [],
  styleUrl: './movie-card.css',
  templateUrl: './movie-card.html',
})
export class MovieCard {
  readonly movie = input.required<ChineseMovie>();
  readonly rank = input<number | null>(null);

  protected readonly movies = inject(Movies);
  private readonly dragonFx = inject(DragonFx);

  protected readonly elementSymbols = ELEMENT_SYMBOLS;
  protected readonly formatUsd = formatUsd;
  protected readonly pricing = MOVIE_PRICING;
  protected readonly entitlement = computed(() => this.movies.library()[this.movie().id]);
  protected readonly inList = computed(() => this.movies.isInMyList(this.movie().id));

  protected open(): void {
    this.movies.openWatchOptions(this.movie().id);
  }

  protected toggleList(event: MouseEvent): void {
    event.stopPropagation();
    this.movies.toggleMyList(this.movie().id);
  }

  protected summon(event: MouseEvent): void {
    event.stopPropagation();
    const movie = this.movie();
    this.dragonFx.launchFromEvent(event, movie.titleEn, movie.titleZh);
  }
}
