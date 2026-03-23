import { Injectable, inject } from '@angular/core';
import Shepherd from 'shepherd.js';
import { flip, shift } from '@floating-ui/dom';
import 'shepherd.js/dist/css/shepherd.css';
import { I18n } from '../../services/i18n';
import { State, type StateSnapshot } from '../../services/state';

const LS_KEY = 'birthCalendar_onboarding_done';

@Injectable({
  providedIn: 'root',
})
export class Onboarding {
  private readonly state = inject(State);
  private readonly i18n = inject(I18n);
  private tour: InstanceType<typeof Shepherd.Tour> | null = null;
  private viewModeCallback: ((mode: 'calendar' | 'timeline') => void) | null = null;
  private doneCallback: (() => void) | null = null;
  private savedSnapshot: StateSnapshot | null = null;

  start(
    onViewModeChange: (mode: 'calendar' | 'timeline') => void,
    onDone: () => void,
  ): void {
    this.viewModeCallback = onViewModeChange;
    this.doneCallback = onDone;

    // Save user's current state so we can restore after tour
    this.savedSnapshot = this.state.currentSnapshot();

    // Start tour in clean state
    this.state.resetState();
    this.state.setConditionalMode(false);
    this.viewModeCallback('calendar');

    const t = (key: string) => this.i18n.t(key) as string;

    this.tour = new Shepherd.Tour({
      useModalOverlay: true,
      defaultStepOptions: {
        classes: 'adn-tour-step',
        scrollTo: { behavior: 'smooth', block: 'center' },
        cancelIcon: { enabled: true },
        modalOverlayOpeningPadding: 8,
        modalOverlayOpeningRadius: 16,
        floatingUIOptions: {
          middleware: [flip(), shift({ padding: 12 })],
        },
      },
    });

    // Step 1: Welcome — highlight the stats bar (compact, above fold on all screens)
    this.tour.addStep({
      id: 'welcome',
      title: t('onboardingWelcomeTitle'),
      text: t('onboardingWelcomeBody'),
      attachTo: { element: '.layout-stats', on: 'bottom' },
      buttons: [
        { text: t('onboardingSkip'), action: () => this.cancel(), classes: 'shepherd-button-skip' },
        { text: t('onboardingNext'), action: () => this.tour!.next() },
      ],
    });

    // Step 2: Stats — highlight stats bar (factors changed)
    this.tour.addStep({
      id: 'factors',
      title: t('onboardingFactorsTitle'),
      text: t('onboardingFactorsBody'),
      attachTo: { element: '.layout-stats', on: 'bottom' },
      when: {
        show: () => {
          this.state.resetState();
          this.state.setFactorValue('parity', 3);
          this.state.setFactorValue('fetalSex', 2);
        },
      },
      buttons: [
        { text: t('onboardingBack'), action: () => this.goBackTo('welcome', 'calendar'), classes: 'shepherd-button-secondary' },
        {
          text: t('onboardingNext'),
          action: () => {
            this.viewModeCallback?.('timeline');
            setTimeout(() => this.tour?.next(), 150);
          },
        },
      ],
    });

    // Step 3: Timeline — highlight the timeline chart
    this.tour.addStep({
      id: 'timeline',
      title: t('onboardingTimelineTitle'),
      text: t('onboardingTimelineBody'),
      attachTo: { element: '.layout-timeline', on: 'bottom' },
      buttons: [
        {
          text: t('onboardingBack'),
          action: () => this.goBackTo('factors', 'calendar'),
          classes: 'shepherd-button-secondary',
        },
        {
          text: t('onboardingNext'),
          action: () => {
            this.state.setConditionalMode(true);
            this.viewModeCallback?.('calendar');
            setTimeout(() => this.tour?.next(), 150);
          },
        },
      ],
    });

    // Step 4: Conditional toggle — highlight the toggle
    this.tour.addStep({
      id: 'conditional',
      title: t('onboardingConditionalTitle'),
      text: t('onboardingConditionalBody'),
      attachTo: { element: '.layout-toggle', on: 'bottom' },
      buttons: [
        {
          text: t('onboardingBack'),
          action: () => {
            this.state.setConditionalMode(false);
            this.viewModeCallback?.('timeline');
            setTimeout(() => this.tour?.back(), 150);
          },
          classes: 'shepherd-button-secondary',
        },
        {
          text: t('onboardingNext'),
          action: () => {
            this.cleanup();
            setTimeout(() => this.tour?.next(), 100);
          },
        },
      ],
    });

    // Step 5: Done — modal (no element)
    this.tour.addStep({
      id: 'done',
      title: t('onboardingDoneTitle'),
      text: t('onboardingDoneBody'),
      buttons: [
        { text: t('onboardingBack'), action: () => this.tour!.back(), classes: 'shepherd-button-secondary' },
        { text: t('onboardingFinish'), action: () => this.finish() },
      ],
    });

    this.tour.on('cancel', () => {
      this.cleanup();
      this.markDone();
    });

    // Small delay to let Angular finish rendering the layout
    setTimeout(() => this.tour?.start(), 150);
  }

  private goBackTo(stepId: string, viewMode: 'calendar' | 'timeline'): void {
    // Reset state for the target step
    if (stepId === 'welcome') {
      this.state.resetState();
      this.state.setConditionalMode(false);
    }
    this.viewModeCallback?.(viewMode);
    setTimeout(() => this.tour?.show(stepId), 150);
  }

  private cancel(): void {
    this.cleanup();
    this.tour?.cancel();
  }

  private cleanup(): void {
    if (this.savedSnapshot) {
      this.state.applySnapshot(this.savedSnapshot);
      this.state.saveState();
    } else {
      this.state.resetState();
      this.state.setConditionalMode(false);
    }
    this.viewModeCallback?.('calendar');
  }

  private markDone(): void {
    try {
      localStorage.setItem(LS_KEY, '1');
    } catch {}
    this.doneCallback?.();
    this.tour = null;
    this.viewModeCallback = null;
    this.doneCallback = null;
    this.savedSnapshot = null;
  }

  private finish(): void {
    this.tour?.complete();
    this.markDone();
  }

  static isCompleted(): boolean {
    try {
      return localStorage.getItem(LS_KEY) === '1';
    } catch {
      return false;
    }
  }
}
