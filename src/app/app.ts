import { Component, ChangeDetectionStrategy, inject, computed, effect, signal, viewChild } from '@angular/core';
import { SwUpdate, VersionReadyEvent } from '@angular/service-worker';
import { I18n } from './services/i18n';
import { State } from './services/state';
import { LanguagePicker } from './components/language-picker/language-picker';
import { Header } from './components/header/header';
import { EmptyState } from './components/empty-state/empty-state';
import { FactorsPanel } from './components/factors-panel/factors-panel';
import { StatsBar } from './components/stats-bar/stats-bar';
import { ConditionalToggle } from './components/conditional-toggle/conditional-toggle';
import { Calendar } from './components/calendar/calendar';
import { Timeline } from './components/timeline/timeline';
import { ViewToggle, ViewMode } from './components/view-toggle/view-toggle';
import { Legend } from './components/legend/legend';
import { Explainer } from './components/explainer/explainer';
import { ShareButton } from './components/share-button/share-button';
import { Wellbeing } from './components/wellbeing/wellbeing';
import { StateConflictDialog } from './components/state-conflict-dialog/state-conflict-dialog';
import { Onboarding } from './components/onboarding/onboarding';
import { TourStep } from './components/tour-step/tour-step';
import { TourAnchorDirective_ } from './components/tour-step/tour-anchor';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    LanguagePicker,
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
    StateConflictDialog,
    TourStep,
    TourAnchorDirective_,
    TranslocoPipe,
  ],
})
export class App {
  private readonly i18n = inject(I18n);
  private readonly state = inject(State);
  private readonly swUpdate = inject(SwUpdate);
  private readonly onboarding = inject(Onboarding);

  private readonly tourStepRef = viewChild(TourStep);

  protected readonly hasEdd = computed(() => this.state.edd() !== null);
  protected readonly updateAvailable = signal(false);
  protected readonly viewMode = signal<ViewMode>('calendar');

  constructor() {
    effect(() => {
      const lang = this.i18n.currentLang();
      document.documentElement.lang = lang!;
      document.title = this.i18n.t('pageTitle') as string;
    });

    this.swUpdate.versionUpdates.subscribe((event) => {
      if (event.type === 'VERSION_READY') {
        this.updateAvailable.set(true);
      }
    });
  }

  protected onEddSelected(date: Date): void {
    this.state.setEdd(date);
    if (!Onboarding.isCompleted()) {
      this.startTour();
    }
  }

  protected startTour(): void {
    const tourStep = this.tourStepRef();
    if (tourStep) {
      tourStep.beforeStepChange = this.onboarding.beforeStepChange;
    }
    this.onboarding.start(
      (mode) => this.viewMode.set(mode),
      () => {},
    );
  }

  protected reload(): void {
    document.location.reload();
  }
}
