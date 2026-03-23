import {
  Component,
  ChangeDetectionStrategy,
  ElementRef,
  inject,
  signal,
  computed,
  viewChild,
  effect,
} from '@angular/core';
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

  private readonly dialogRef = viewChild<ElementRef<HTMLDialogElement>>('dialog');

  protected readonly open = signal(false);
  protected readonly sharePersonalized = signal(true);
  protected readonly copied = signal(false);

  protected readonly shareUrl = computed(() => {
    if (this.sharePersonalized()) {
      return window.location.href;
    }
    const langParam = this.getLangParam();
    const base = window.location.origin + window.location.pathname;
    return langParam ? base + '#' + langParam : base;
  });

  protected readonly hasNativeShare = typeof navigator !== 'undefined' && !!navigator.share;

  constructor() {
    effect(() => {
      const isOpen = this.open();
      const el = this.dialogRef()?.nativeElement;
      if (!el) return;
      if (isOpen && !el.open) {
        el.showModal();
      } else if (!isOpen && el.open) {
        el.close();
      }
    });
  }

  protected async onClick(): Promise<void> {
    await this.copyToClipboard(window.location.href);
    this.toast.show(
      this.i18n.t('linkCopied') as string,
      this.el.nativeElement.querySelector('.share-btn'),
    );
    this.open.set(true);
  }

  protected onClose(): void {
    this.open.set(false);
  }

  protected onToggle(): void {
    this.sharePersonalized.update(v => !v);
    this.copied.set(false);
  }

  protected async onCopyUrl(): Promise<void> {
    await this.copyToClipboard(this.shareUrl());
    this.copied.set(true);
    setTimeout(() => this.copied.set(false), 2000);
  }

  protected onShareTwitter(): void {
    const url = this.shareUrl();
    const text = this.i18n.t('shareText') as string;
    window.open(
      'https://twitter.com/intent/tweet?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(text),
      '_blank',
      'noopener,width=550,height=420',
    );
  }

  protected onShareFacebook(): void {
    const url = this.shareUrl();
    window.open(
      'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url),
      '_blank',
      'noopener,width=550,height=420',
    );
  }

  protected onShareWhatsApp(): void {
    const url = this.shareUrl();
    const text = (this.i18n.t('shareText') as string) + ' ' + url;
    window.open(
      'https://wa.me/?text=' + encodeURIComponent(text),
      '_blank',
      'noopener',
    );
  }

  protected onShareTelegram(): void {
    const url = this.shareUrl();
    const text = this.i18n.t('shareText') as string;
    window.open(
      'https://t.me/share/url?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(text),
      '_blank',
      'noopener',
    );
  }

  protected onShareEmail(): void {
    const url = this.shareUrl();
    const subject = this.i18n.t('shareEmailSubject') as string;
    const body = (this.i18n.t('shareText') as string) + '\n\n' + url;
    window.location.href = 'mailto:?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }

  protected async onNativeShare(): Promise<void> {
    try {
      await navigator.share({
        title: this.i18n.t('shareEmailSubject') as string,
        text: this.i18n.t('shareText') as string,
        url: this.shareUrl(),
      });
    } catch {
      // User cancelled or API unavailable
    }
  }

  private getLangParam(): string | null {
    const hash = window.location.hash.slice(1);
    const match = hash.match(/(?:^|&)(l=[^&]+)/);
    return match ? match[1] : null;
  }

  private async copyToClipboard(text: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
  }
}
