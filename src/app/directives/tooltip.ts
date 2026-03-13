import {
  Directive,
  ElementRef,
  inject,
  input,
  effect,
  OnDestroy,
} from '@angular/core';
import tippy, { type Instance } from 'tippy.js';

@Directive({
  selector: '[appTooltip]',
})
export class TooltipDirective implements OnDestroy {
  readonly appTooltip = input.required<string>();

  private readonly el = inject(ElementRef);
  private instance: Instance | null = null;

  constructor() {
    effect(() => {
      const content = this.appTooltip();
      if (this.instance) {
        this.instance.setContent(content);
      } else {
        this.instance = tippy(this.el.nativeElement, {
          content,
          allowHTML: false,
          placement: 'top',
          arrow: true,
          animation: 'shift-away',
          theme: 'edd',
          appendTo: () => document.body,
        }) as unknown as Instance;
      }
    });
  }

  ngOnDestroy(): void {
    this.instance?.destroy();
  }
}
