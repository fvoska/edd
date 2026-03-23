import { Injectable, inject } from '@angular/core';
import { TourService, type IStepOption } from 'ngx-ui-tour-core';
import { I18n } from '../../services/i18n';
import { State } from '../../services/state';
import type { BeforeStepChange } from '../tour-step/tour-step';

const LS_KEY = 'birthCalendar_onboarding_done';

@Injectable({
  providedIn: 'root',
})
export class Onboarding {
  private readonly state = inject(State);
  private readonly i18n = inject(I18n);
  private readonly tourService = inject(TourService);
  private viewModeCallback: ((mode: 'calendar' | 'timeline') => void) | null = null;
  private doneCallback: (() => void) | null = null;

  constructor() {
    this.tourService.stepShow$.subscribe(({ step }) => {
      if (step.anchorId === 'tour-stats') {
        // Step 2: set factors to demonstrate the curve shift
        this.state.resetState();
        this.state.setFactorValue('parity', 3);
        this.state.setFactorValue('fetalSex', 2);
      }
      if (step.anchorId === 'tour-done') {
        // Step 5: cleanup for final step
        this.cleanup();
      }
    });

    this.tourService.end$.subscribe(() => {
      this.finish();
    });
  }

  /** Callback for TourStep to handle view switching before step transitions */
  readonly beforeStepChange: BeforeStepChange = (currentStep, direction) => {
    if (direction === 'next') {
      if (currentStep.anchorId === 'tour-stats') {
        // Switch to timeline for step 3
        this.viewModeCallback?.('timeline');
      } else if (currentStep.anchorId === 'tour-timeline') {
        // Switch back to calendar + enable conditional mode for step 4
        this.state.setConditionalMode(true);
        this.viewModeCallback?.('calendar');
      } else if (currentStep.anchorId === 'tour-toggle') {
        // Cleanup before final step
        this.cleanup();
      }
    }
    if (direction === 'prev') {
      if (currentStep.anchorId === 'tour-timeline') {
        // Going back from timeline to stats — switch back to calendar
        this.viewModeCallback?.('calendar');
      } else if (currentStep.anchorId === 'tour-toggle') {
        // Going back from toggle to timeline — switch to timeline
        this.state.setConditionalMode(false);
        this.viewModeCallback?.('timeline');
      }
    }
  };

  start(
    onViewModeChange: (mode: 'calendar' | 'timeline') => void,
    onDone: () => void,
  ): void {
    this.viewModeCallback = onViewModeChange;
    this.doneCallback = onDone;

    // Ensure we start in clean state
    this.state.resetState();
    this.state.setConditionalMode(false);
    this.viewModeCallback('calendar');

    const t = (key: string) => this.i18n.t(key) as string;

    const stepDefaults: IStepOption = {
      enableBackdrop: true,
      backdropConfig: {
        backgroundColor: 'rgba(61, 43, 48, 0.55)',
        offset: 12,
      },
      showProgress: true,
      prevBtnTitle: t('onboardingBack'),
      nextBtnTitle: t('onboardingNext'),
      endBtnTitle: t('onboardingFinish'),
      disableScrollToAnchor: true,
    };

    const steps: IStepOption[] = [
      {
        anchorId: 'tour-calendar',
        title: t('onboardingWelcomeTitle'),
        content: t('onboardingWelcomeBody'),
      },
      {
        anchorId: 'tour-stats',
        title: t('onboardingFactorsTitle'),
        content: t('onboardingFactorsBody'),
      },
      {
        anchorId: 'tour-timeline',
        title: t('onboardingTimelineTitle'),
        content: t('onboardingTimelineBody'),
        isAsync: true,
      },
      {
        anchorId: 'tour-toggle',
        title: t('onboardingConditionalTitle'),
        content: t('onboardingConditionalBody'),
        isAsync: true,
      },
      {
        anchorId: 'tour-done',
        title: t('onboardingDoneTitle'),
        content: t('onboardingDoneBody'),
        enableBackdrop: false,
      },
    ];

    this.tourService.initialize(steps, stepDefaults);

    // Small delay to let Angular finish rendering the layout
    setTimeout(() => this.tourService.start(), 150);
  }

  private cleanup(): void {
    this.state.resetState();
    this.state.setConditionalMode(false);
    this.viewModeCallback?.('calendar');
  }

  private finish(): void {
    try {
      localStorage.setItem(LS_KEY, '1');
    } catch {}
    this.doneCallback?.();
    this.viewModeCallback = null;
    this.doneCallback = null;
  }

  static isCompleted(): boolean {
    try {
      return localStorage.getItem(LS_KEY) === '1';
    } catch {
      return false;
    }
  }
}
