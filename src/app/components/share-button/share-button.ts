import { Component, ChangeDetectionStrategy, ElementRef, inject } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { I18n } from '../../services/i18n';
import { Toast } from '../../services/toast';

@Component({
  selector: 'app-share-button',
  imports: [TranslocoPipe],
  templateUrl: './share-button.html',
  styleUrl: './share-button.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShareButton {
  private readonly el = inject(ElementRef);
  private readonly i18n = inject(I18n);
  private readonly toast = inject(Toast);

  protected async onClick(): Promise<void> {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = window.location.href;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    this.toast.show(
      this.i18n.t('linkCopied') as string,
      this.el.nativeElement.querySelector('.share-btn'),
    );
  }
}
