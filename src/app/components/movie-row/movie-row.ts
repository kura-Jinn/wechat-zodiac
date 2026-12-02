import { Component, ElementRef, input, viewChild } from '@angular/core';
import { ChineseMovie } from '../../services/movies';
import { MovieCard } from '../movie-card/movie-card';

@Component({
  selector: 'app-movie-row',
  imports: [MovieCard],
  styleUrl: './movie-row.css',
  templateUrl: './movie-row.html',
})
export class MovieRow {
  readonly title = input.required<string>();
  readonly subtitle = input<string>('');
  readonly movies = input.required<ChineseMovie[]>();
  readonly ranked = input<boolean>(false);

  private readonly scroller = viewChild.required<ElementRef<HTMLElement>>('scroller');

  protected scroll(direction: -1 | 1): void {
    const el = this.scroller().nativeElement;
    el.scrollBy({
      left: direction * Math.max(280, el.clientWidth * 0.78),
      behavior: 'smooth',
    });
  }
}
