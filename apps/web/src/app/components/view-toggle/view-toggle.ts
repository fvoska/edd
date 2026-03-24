import { Component, ChangeDetectionStrategy, input, output } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

export type ViewMode = 'calendar' | 'timeline';

@Component({
  selector: 'app-view-toggle',
  imports: [TranslocoPipe],
  templateUrl: './view-toggle.html',
  styleUrl: './view-toggle.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ViewToggle {
  readonly mode = input.required<ViewMode>();
  readonly modeChange = output<ViewMode>();

  toggle(mode: ViewMode): void {
    this.modeChange.emit(mode);
  }
}
