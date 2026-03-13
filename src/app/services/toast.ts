import { Injectable } from '@angular/core';
import tippy, { type Instance } from 'tippy.js';

@Injectable({ providedIn: 'root' })
export class Toast {
  private instance: Instance | null = null;

  show(message: string, anchor: HTMLElement): void {
    this.instance?.destroy();

    this.instance = tippy(anchor, {
      content: message,
      allowHTML: false,
      placement: 'top',
      arrow: true,
      animation: 'shift-away',
      theme: 'edd-toast',
      trigger: 'manual',
      appendTo: () => document.body,
      onShow(inst) {
        setTimeout(() => inst.hide(), 2200);
      },
      onHidden(inst) {
        inst.destroy();
      },
    }) as unknown as Instance;

    this.instance.show();
  }
}
