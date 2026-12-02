import { Component, inject } from '@angular/core';
import { DragonFx } from '../../services/dragon-fx';
import { Horoscope } from '../../services/horoscope';
import { ChineseMovie, formatUsd, MOVIE_PRICING, Movies } from '../../services/movies';

@Component({
  imports: [],
  selector: 'app-movie-list',
  styleUrl: './movie-list.css',
  templateUrl: './movie-list.html',
})
export class MovieList {
  protected readonly moviesService = inject(Movies);
  protected readonly horoscope = inject(Horoscope);
  private readonly dragonFx = inject(DragonFx);

  protected readonly rentFrom = formatUsd(MOVIE_PRICING.rent.sd);
  protected readonly buyFrom = formatUsd(MOVIE_PRICING.buy.sd);

  protected onMovieClick(movie: ChineseMovie, event: MouseEvent): void {
    this.moviesService.selectMovie(movie.id);
    this.dragonFx.launchFromEvent(event, movie.titleEn, movie.titleZh);
  }

  protected onWatchOptions(movie: ChineseMovie): void {
    this.moviesService.openWatchOptions(movie.id);
  }

  protected onToggleFilter(): void {
    this.moviesService.toggleElementFilter();
  }
}
