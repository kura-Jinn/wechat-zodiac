import { Component, inject } from '@angular/core';
import { DragonFx } from '../../services/dragon-fx';
import { Horoscope } from '../../services/horoscope';
import { ChineseMovie, Movies } from '../../services/movies';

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

  protected onMovieClick(movie: ChineseMovie, event: MouseEvent): void {
    this.moviesService.selectMovie(movie.id);
    this.dragonFx.launchFromEvent(event, movie.titleEn, movie.titleZh);
  }

  protected onToggleFilter(): void {
    this.moviesService.toggleElementFilter();
  }
}
