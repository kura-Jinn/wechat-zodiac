import { Component, inject } from '@angular/core';
import { Share } from '../../services/share';

@Component({
  imports: [],
  selector: 'app-share-sheet',
  styleUrl: './share-sheet.css',
  templateUrl: './share-sheet.html',
})
export class ShareSheet {
  protected readonly share = inject(Share);

  protected onCopy(): void {
    void this.share.copyLink();
  }

  protected onNativeShare(): void {
    void this.share.nativeShare();
  }
}
