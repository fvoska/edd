import {
  Directive,
  ElementRef,
  OnInit,
  OnDestroy,
  inject,
  input,
  signal,
} from '@angular/core';
import { TourService, type TourAnchorDirective, type IStepOption } from 'ngx-ui-tour-core';

@Directive({
  selector: '[tourAnchor]',
  host: {
    '[class.touranchor--is-active]': 'isActive()',
  },
})
export class TourAnchorDirective_ implements OnInit, OnDestroy, TourAnchorDirective {
  readonly tourAnchor = input<string>('');
  readonly isActive = signal(false);
  readonly element = inject(ElementRef);
  private readonly tourService = inject(TourService);

  ngOnInit(): void {
    this.tourService.register(this.tourAnchor(), this);
  }

  ngOnDestroy(): void {
    this.tourService.unregister(this.tourAnchor());
  }

  showTourStep(_step: IStepOption): void {
    this.isActive.set(true);
  }

  hideTourStep(): void {
    this.isActive.set(false);
  }
}
