import { Component, ChangeDetectionStrategy, output } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { DatePicker } from '../date-picker/date-picker';

@Component({
  selector: 'app-empty-state',
  imports: [TranslocoPipe, DatePicker],
  templateUrl: './empty-state.html',
  styleUrl: './empty-state.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyState {
  readonly eddSelected = output<Date>();
}
