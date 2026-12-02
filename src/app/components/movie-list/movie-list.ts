import { Component, ElementRef, inject, viewChild } from '@angular/core';
import { DragonFx } from '../../services/dragon-fx';
import { ChineseMovie, ELEMENT_SYMBOLS, formatUsd, Movies } from '../../services/movies';
import { MovieCard } from '../movie-card/movie-card';
import { MovieRow } from '../movie-row/movie-row';

@Component({
  selector: 'app-movie-list',
  imports: [MovieRow, MovieCard],
  styleUrl: './movie-list.css',
  templateUrl: './movie-list.html',
})
export class MovieList {
  protected readonly movies = inject(Movies);
  protected readonly formatUsd = formatUsd;
  protected readonly elementSymbols = ELEMENT_SYMBOLS;

  private readonly dragonFx = inject(DragonFx);
  private readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');

  protected onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.movies.setSearchQuery(input.value);
  }

  protected clearSearch(): void {
    this.movies.clearSearch();
    this.searchInput()?.nativeElement.focus();
  }

  protected openFeatured(movie: ChineseMovie): void {
    this.movies.openWatchOptions(movie.id);
  }

  protected toggleFeaturedList(movie: ChineseMovie): void {
    this.movies.toggleMyList(movie.id);
  }

  protected summonFeatured(movie: ChineseMovie, event: MouseEvent): void {
    this.dragonFx.launchFromEvent(event, movie.titleEn, movie.titleZh);
  }
}
