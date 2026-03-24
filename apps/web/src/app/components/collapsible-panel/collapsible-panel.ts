import { Component, ChangeDetectionStrategy, model } from '@angular/core';

@Component({
  selector: 'app-collapsible-panel',
  templateUrl: './collapsible-panel.html',
  styleUrl: './collapsible-panel.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CollapsiblePanel {
  readonly open = model(false);

  toggle(): void {
    this.open.update((v) => !v);
  }
}
