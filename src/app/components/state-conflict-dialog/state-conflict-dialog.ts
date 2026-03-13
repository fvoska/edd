import {
  Component,
  ChangeDetectionStrategy,
  inject,
  computed,
  viewChild,
  ElementRef,
  effect,
} from '@angular/core';
import { State, StateSnapshot } from '../../services/state';
import { Factors } from '../../services/factors';
import { I18n } from '../../services/i18n';
import { TranslocoPipe } from '@jsverse/transloco';

interface DiffRow {
  label: string;
  localValue: string;
  urlValue: string;
}

@Component({
  selector: 'app-state-conflict-dialog',
  imports: [TranslocoPipe],
  templateUrl: './state-conflict-dialog.html',
  styleUrl: './state-conflict-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StateConflictDialog {
  private readonly state = inject(State);
  private readonly factors = inject(Factors);
  private readonly i18n = inject(I18n);
  private readonly dialogRef = viewChild<ElementRef<HTMLDialogElement>>('dialog');

  protected readonly conflict = this.state.conflict;

  protected readonly diffs = computed<DiffRow[]>(() => {
    const c = this.conflict();
    if (!c) return [];
    return this.buildDiffs(c.local, c.url);
  });

  constructor() {
    effect(() => {
      const c = this.conflict();
      const el = this.dialogRef()?.nativeElement;
      if (!el) return;
      if (c && !el.open) {
        el.showModal();
      } else if (!c && el.open) {
        el.close();
      }
    });
  }

  protected onKeepLocal(): void {
    this.state.resolveConflict('local');
  }

  protected onApplyUrl(): void {
    this.state.resolveConflict('url');
  }

  private buildDiffs(local: StateSnapshot, url: StateSnapshot): DiffRow[] {
    const rows: DiffRow[] = [];

    // EDD
    const localEdd = local.edd?.getTime() ?? 0;
    const urlEdd = url.edd?.getTime() ?? 0;
    if (localEdd !== urlEdd) {
      rows.push({
        label: this.i18n.t('estDueDate') as string,
        localValue: local.edd ? this.state.formatDate(local.edd) : '—',
        urlValue: url.edd ? this.state.formatDate(url.edd) : '—',
      });
    }

    // Factors
    for (const f of this.factors.factors) {
      const lv = local.factorValues[f.id];
      const uv = url.factorValues[f.id];
      if (lv !== uv) {
        rows.push({
          label: this.i18n.t('factorNames.' + f.id) as string,
          localValue: this.formatFactorValue(f.id, lv),
          urlValue: this.formatFactorValue(f.id, uv),
        });
      }
    }

    // Conditional mode
    if (local.conditionalMode !== url.conditionalMode) {
      rows.push({
        label: this.i18n.t('stillPregnant') as string,
        localValue: local.conditionalMode
          ? this.i18n.t('yes') as string
          : this.i18n.t('no') as string,
        urlValue: url.conditionalMode
          ? this.i18n.t('yes') as string
          : this.i18n.t('no') as string,
      });
    }

    // Cutoff date (only if both have conditional mode on)
    if (
      local.conditionalMode &&
      url.conditionalMode &&
      local.cutoffDate.getTime() !== url.cutoffDate.getTime()
    ) {
      rows.push({
        label: this.i18n.t('cutoffDay') as string,
        localValue: this.state.formatDate(local.cutoffDate),
        urlValue: this.state.formatDate(url.cutoffDate),
      });
    }

    return rows;
  }

  private formatFactorValue(factorId: string, value: number | boolean): string {
    const f = this.factors.factors.find(f => f.id === factorId);
    if (!f) return String(value);
    if (f.type === 'toggle') {
      return value
        ? this.i18n.t('yes') as string
        : this.i18n.t('no') as string;
    }
    if (f.displayFn) return f.displayFn(value as number);
    return `${value}${f.unit ?? ''}`;
  }
}
