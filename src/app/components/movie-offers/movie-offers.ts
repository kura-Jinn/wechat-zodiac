import { Component, HostListener, inject } from '@angular/core';
import { CINEMA_PASS, formatUsd, MovieQuality, Movies } from '../../services/movies';

@Component({
  selector: 'app-movie-offers',
  imports: [],
  styleUrl: './movie-offers.css',
  templateUrl: './movie-offers.html',
})
export class MovieOffers {
  protected readonly movies = inject(Movies);
  protected readonly pass = CINEMA_PASS;
  protected readonly formatUsd = formatUsd;

  protected readonly qualities: { id: MovieQuality; label: string; desc: string }[] = [
    { id: 'sd', label: 'SD', desc: '480p · Standard' },
    { id: 'hd', label: 'HD', desc: '1080p · High definition' },
  ];

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    if (this.movies.watchMovieId()) {
      this.movies.closeWatchOptions();
    }
  }

  protected onBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.movies.closeWatchOptions();
    }
  }
}
