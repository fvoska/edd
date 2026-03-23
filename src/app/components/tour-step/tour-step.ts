import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  computed,
  ElementRef,
  viewChild,
  DestroyRef,
} from '@angular/core';
import { TourService, TourHotkeyListenerComponent, type IStepOption } from 'ngx-ui-tour-core';

/**
 * Called before next/prev navigation. Receives the current step.
 * Should perform any async prep (view switching) and return void.
 */
export type BeforeStepChange = (currentStep: IStepOption, direction: 'next' | 'prev') => void;

@Component({
  selector: 'app-tour-step',
  templateUrl: './tour-step.html',
  styleUrl: './tour-step.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TourStep extends TourHotkeyListenerComponent {
  protected readonly tourService = inject(TourService);

  readonly step = signal<IStepOption | null>(null);
  readonly anchor = signal<ElementRef | null>(null);
  readonly visible = signal(false);

  /** Set by the parent to handle view mode switching before step changes */
  beforeStepChange: BeforeStepChange | null = null;

  private readonly popoverRef = viewChild<ElementRef>('popover');

  protected readonly hasPrev = computed(() => {
    const s = this.step();
    return s ? this.tourService.hasPrev(s) : false;
  });

  protected readonly hasNext = computed(() => {
    const s = this.step();
    return s ? this.tourService.hasNext(s) : false;
  });

  protected readonly progress = computed(() => {
    const s = this.step();
    if (!s?.showProgress) return null;
    const idx = this.tourService.steps.indexOf(s);
    return `${idx + 1} / ${this.tourService.steps.length}`;
  });

  constructor() {
    super();
    const destroyRef = inject(DestroyRef);

    const showSub = this.tourService.stepShow$.subscribe(({ step }) => {
      this.step.set(step);
      const anchorDirective = this.tourService.anchors[step.anchorId!];
      this.anchor.set(anchorDirective?.element ?? null);
      this.visible.set(true);
      requestAnimationFrame(() => this.position());
    });

    const hideSub = this.tourService.stepHide$.subscribe(() => {
      this.visible.set(false);
      this.step.set(null);
      this.anchor.set(null);
    });

    const endSub = this.tourService.end$.subscribe(() => {
      this.visible.set(false);
      this.step.set(null);
      this.anchor.set(null);
    });

    destroyRef.onDestroy(() => {
      showSub.unsubscribe();
      hideSub.unsubscribe();
      endSub.unsubscribe();
    });
  }

  private position(): void {
    const popover = this.popoverRef()?.nativeElement as HTMLElement;
    if (!popover) return;

    const anchorEl = this.anchor()?.nativeElement as HTMLElement | undefined;
    const isMobile = window.innerWidth <= 760;

    if (isMobile || !anchorEl) {
      // Mobile: fixed bottom sheet
      popover.style.position = 'fixed';
      popover.style.bottom = '16px';
      popover.style.top = 'auto';
      popover.style.left = '16px';
      popover.style.right = '16px';
      popover.style.maxWidth = 'none';
      popover.style.transform = 'none';
      return;
    }

    // Desktop: position relative to anchor
    const rect = anchorEl.getBoundingClientRect();
    const gap = 12;
    popover.style.position = 'fixed';
    popover.style.right = 'auto';
    popover.style.maxWidth = '360px';

    // Try below first, then above
    const popoverHeight = popover.offsetHeight || 200;
    if (rect.bottom + gap + popoverHeight <= window.innerHeight) {
      popover.style.top = `${rect.bottom + gap}px`;
      popover.style.bottom = 'auto';
    } else {
      popover.style.top = 'auto';
      popover.style.bottom = `${window.innerHeight - rect.top + gap}px`;
    }

    // Horizontal: center on anchor, clamp to viewport
    const centerX = rect.left + rect.width / 2;
    const popoverWidth = popover.offsetWidth || 360;
    let left = centerX - popoverWidth / 2;
    left = Math.max(16, Math.min(left, window.innerWidth - popoverWidth - 16));
    popover.style.left = `${left}px`;
    popover.style.transform = 'none';
  }

  protected onNext(): void {
    const s = this.step();
    if (s) this.beforeStepChange?.(s, 'next');
    this.tourService.next();
  }

  protected onPrev(): void {
    const s = this.step();
    if (s) this.beforeStepChange?.(s, 'prev');
    this.tourService.prev();
  }

  protected onEnd(): void {
    this.tourService.end();
  }
}
