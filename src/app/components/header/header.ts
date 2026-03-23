import { Component, ChangeDetectionStrategy, inject, output } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { State } from '../../services/state';
import { DatePicker } from '../date-picker/date-picker';

@Component({
  selector: 'app-header',
  imports: [TranslocoPipe, DatePicker],
  templateUrl: './header.html',
  styleUrl: './header.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Header {
  protected readonly state = inject(State);

  readonly eddChanged = output<void>();

  protected onEddChange(date: Date): void {
    this.state.setEdd(date);
    this.eddChanged.emit();
  }

  protected onClearEdd(): void {
    this.state.clearEdd();
  }
}
