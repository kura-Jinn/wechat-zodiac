import { Component, inject } from '@angular/core';
import { DragonFx } from '../../services/dragon-fx';

@Component({
  imports: [],
  selector: 'app-dragon-overlay',
  styleUrl: './dragon-overlay.css',
  templateUrl: './dragon-overlay.html',
})
export class DragonOverlay {
  protected readonly dragonFx = inject(DragonFx);
}
