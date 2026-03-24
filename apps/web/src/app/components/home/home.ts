import { Component, ChangeDetectionStrategy, inject, computed, signal } from '@angular/core';
import { State } from '../../services/state';
import { Header } from '../header/header';
import { EmptyState } from '../empty-state/empty-state';
import { FactorsPanel } from '../factors-panel/factors-panel';
import { StatsBar } from '../stats-bar/stats-bar';
import { ConditionalToggle } from '../conditional-toggle/conditional-toggle';
import { Calendar } from '../calendar/calendar';
import { Timeline } from '../timeline/timeline';
import { ViewToggle, ViewMode } from '../view-toggle/view-toggle';
import { Legend } from '../legend/legend';
import { Explainer } from '../explainer/explainer';
import { ShareButton } from '../share-button/share-button';
import { Wellbeing } from '../wellbeing/wellbeing';
import { Onboarding } from '../onboarding/onboarding';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'app-home',
  templateUrl: './home.html',
  styleUrl: './home.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    Header,
    EmptyState,
    FactorsPanel,
    StatsBar,
    ConditionalToggle,
    Calendar,
    Timeline,
    ViewToggle,
    Legend,
    Explainer,
    ShareButton,
    Wellbeing,
    TranslocoPipe,
  ],
})
export class Home {
  private readonly state = inject(State);
  private readonly onboarding = inject(Onboarding);

  protected readonly hasEdd = computed(() => this.state.edd() !== null);
  protected readonly viewMode = signal<ViewMode>('calendar');

  protected onEddSelected(date: Date): void {
    this.state.setEdd(date);
    if (!Onboarding.isCompleted()) {
      this.startTour();
    }
  }

  protected startTour(): void {
    this.onboarding.start(
      (mode) => this.viewMode.set(mode),
      () => {},
    );
  }
}
