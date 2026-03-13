import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  computed,
} from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Factors } from '../../services/factors';
import { I18n } from '../../services/i18n';
import { State } from '../../services/state';
import { FactorItem } from '../factor-item/factor-item';
import { CollapsiblePanel } from '../collapsible-panel/collapsible-panel';

@Component({
  selector: 'app-factors-panel',
  imports: [TranslocoPipe, FactorItem, CollapsiblePanel],
  templateUrl: './factors-panel.html',
  styleUrl: './factors-panel.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FactorsPanel {
  readonly factorsService = inject(Factors);
  private readonly i18n = inject(I18n);
  private readonly state = inject(State);

  readonly isPanelOpen = signal(window.innerWidth > 760);

  readonly panelTitle = computed(() => this.i18n.t('clinicalFactors') as string);
  readonly resetTitle = computed(() => this.i18n.t('resetTitle') as string);
  readonly showLabel = computed(() => this.i18n.t('panelShow') as string);
  readonly hideLabel = computed(() => this.i18n.t('panelHide') as string);

  readonly toggleLabel = computed(() =>
    this.isPanelOpen() ? this.hideLabel() : this.showLabel()
  );

  onReset(): void {
    this.state.resetState();
  }
}
