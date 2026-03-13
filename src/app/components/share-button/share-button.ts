import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'app-share-button',
  imports: [TranslocoPipe],
  templateUrl: './share-button.html',
  styleUrl: './share-button.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShareButton {
  protected readonly showToast = signal(false);

  protected async onClick(): Promise<void> {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement('textarea');
      textarea.value = window.location.href;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    this.showToast.set(true);
    setTimeout(() => this.showToast.set(false), 2200);
  }
}
