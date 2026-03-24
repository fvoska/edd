import { Injectable, inject } from '@angular/core';
import Shepherd from 'shepherd.js';
import { flip, shift } from '@floating-ui/dom';
// CSS imported in global styles.css to ensure correct cascade order
import { I18n } from '../../services/i18n';
import { State, type StateSnapshot } from '../../services/state';

const LS_KEY = 'birthCalendar_onboarding_done';
const SESSION_SNAPSHOT_KEY = 'birthCalendar_tour_snapshot';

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

  constructor() {
    // If a tour was active when the page reloaded, restore the user's saved state
    this.restoreSnapshotIfAborted();
  }

  start(onViewModeChange: (mode: 'calendar' | 'timeline') => void, onDone: () => void): void {
    this.viewModeCallback = onViewModeChange;
    this.doneCallback = onDone;

    // Save user's current state so we can restore after tour
    this.savedSnapshot = this.state.currentSnapshot();
    this.persistSnapshot(this.savedSnapshot);

    // Start tour in clean state
    this.state.resetState();
    this.state.setConditionalMode(false);
    this.viewModeCallback('calendar');

    const t = (key: string) => this.i18n.t(key) as string;
    const TOTAL_STEPS = 7;
    let stepNum = 0;
    const stepTitle = (key: string) => {
      stepNum++;
      return `${t(key)} <span class="tour-step-counter">${stepNum}/${TOTAL_STEPS}</span>`;
    };

    const isMobile = window.innerWidth <= 760;

    const eddMonthEl = () => {
      const eddCell = document.querySelector('.due-date');
      return (eddCell?.closest('app-month-calendar') as HTMLElement) ?? '.layout-stats';
    };

    this.tour = new Shepherd.Tour({
      useModalOverlay: true,
      defaultStepOptions: {
        classes: 'adn-tour-step',
        scrollTo: { behavior: 'smooth', block: isMobile ? 'start' : 'center' },
        cancelIcon: { enabled: true },
        modalOverlayOpeningPadding: 8,
        modalOverlayOpeningRadius: 16,
        floatingUIOptions: {
          middleware: [flip(), shift({ padding: 12 })],
        },
      },
    });

    // Step 1: Welcome — highlight the month containing the due date
    this.tour.addStep({
      id: 'welcome',
      title: stepTitle('onboardingWelcomeTitle'),
      text: t('onboardingWelcomeBody'),
      attachTo: { element: eddMonthEl, on: 'bottom' },
      buttons: [
        { text: t('onboardingSkip'), action: () => this.cancel(), classes: 'shepherd-button-skip' },
        { text: t('onboardingNext'), action: () => this.tour!.next() },
      ],
    });

    // Step 2a: Factors panel — expand and highlight, then change factors after delay
    this.tour.addStep({
      id: 'factors-panel',
      title: stepTitle('onboardingFactorsPanelTitle'),
      text: t('onboardingFactorsPanelBody'),
      attachTo: { element: '.layout-factors', on: isMobile ? 'bottom' : 'right' },
      scrollTo: { behavior: 'smooth', block: 'start' },
      when: {
        show: () => {
          // Expand the factors panel if collapsed
          const panel = document.querySelector('.layout-factors');
          const btn = panel?.querySelector('[aria-expanded="false"]') as HTMLElement;
          if (btn) btn.click();
          // Delay the factor changes so user sees the panel first
          setTimeout(() => {
            this.state.setFactorValue('parity', 3);
            this.state.setFactorValue('fetalSex', 2);
          }, 600);
        },
      },
      buttons: [
        {
          text: t('onboardingBack'),
          action: () => this.goBackTo('welcome', 'calendar'),
          classes: 'shepherd-button-secondary',
        },
        { text: t('onboardingNext'), action: () => this.tour!.next() },
      ],
    });

    // Step 2b: Stats shifted — highlight stats bar
    this.tour.addStep({
      id: 'factors-stats',
      title: stepTitle('onboardingFactorsStatsTitle'),
      text: t('onboardingFactorsStatsBody'),
      attachTo: { element: '.layout-stats', on: 'bottom' },
      buttons: [
        {
          text: t('onboardingBack'),
          action: () => this.tour!.back(),
          classes: 'shepherd-button-secondary',
        },
        { text: t('onboardingNext'), action: () => this.tour!.next() },
      ],
    });

    // Step 2c: Calendar shifted — highlight EDD month with new probabilities
    this.tour.addStep({
      id: 'factors-calendar',
      title: stepTitle('onboardingFactorsCalendarTitle'),
      text: t('onboardingFactorsCalendarBody'),
      attachTo: { element: eddMonthEl, on: 'bottom' },
      buttons: [
        {
          text: t('onboardingBack'),
          action: () => this.tour!.back(),
          classes: 'shepherd-button-secondary',
        },
        {
          text: t('onboardingNext'),
          action: () => {
            this.hidePopover();
            this.viewModeCallback?.('timeline');
            this.tour?.next();
          },
        },
      ],
    });

    // Step 3: Timeline — highlight the timeline chart
    this.tour.addStep({
      id: 'timeline',
      title: stepTitle('onboardingTimelineTitle'),
      text: t('onboardingTimelineBody'),
      attachTo: { element: '.layout-timeline', on: 'bottom' },
      beforeShowPromise: () =>
        this.waitForElement('.layout-timeline svg').then(() => this.showPopover()),
      buttons: [
        {
          text: t('onboardingBack'),
          action: () => {
            this.viewModeCallback?.('calendar');
            setTimeout(() => this.tour?.show('factors-calendar'), 150);
          },
          classes: 'shepherd-button-secondary',
        },
        {
          text: t('onboardingNext'),
          action: () => {
            this.hidePopover();
            this.viewModeCallback?.('calendar');
            this.tour?.next();
          },
        },
      ],
    });

    // Step 4: Conditional toggle — highlight the toggle, then activate after delay
    this.tour.addStep({
      id: 'conditional',
      title: stepTitle('onboardingConditionalTitle'),
      text: t('onboardingConditionalBody'),
      attachTo: { element: '.layout-toggle', on: 'bottom' },
      beforeShowPromise: () => this.waitForElement('.layout-toggle').then(() => this.showPopover()),
      when: {
        show: () => {
          setTimeout(() => this.state.setConditionalMode(true), 500);
        },
      },
      buttons: [
        {
          text: t('onboardingBack'),
          action: () => {
            this.state.setConditionalMode(false);
            this.viewModeCallback?.('timeline');
            setTimeout(() => this.tour?.show('timeline'), 150);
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
      title: stepTitle('onboardingDoneTitle'),
      text: t('onboardingDoneBody'),
      buttons: [
        {
          text: t('onboardingBack'),
          action: () => this.tour!.back(),
          classes: 'shepherd-button-secondary',
        },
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

  /** Hide the popover instantly to prevent flash during view transitions */
  private hidePopover(): void {
    const el = document.querySelector('.shepherd-element') as HTMLElement;
    if (el) el.style.opacity = '0';
  }

  /** Restore popover visibility after transition */
  private showPopover(): void {
    const el = document.querySelector('.shepherd-element') as HTMLElement;
    if (el) el.style.opacity = '';
  }

  private waitForElement(selector: string, timeout = 2000): Promise<void> {
    return new Promise((resolve) => {
      if (document.querySelector(selector)) {
        resolve();
        return;
      }
      const observer = new MutationObserver(() => {
        if (document.querySelector(selector)) {
          observer.disconnect();
          resolve();
        }
      });
      observer.observe(document.body, { childList: true, subtree: true });
      setTimeout(() => {
        observer.disconnect();
        resolve();
      }, timeout);
    });
  }

  private goBackTo(stepId: string, viewMode: 'calendar' | 'timeline'): void {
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
    this.restoreSnapshot();
    this.viewModeCallback?.('calendar');
  }

  private restoreSnapshot(): void {
    const snapshot = this.savedSnapshot ?? this.loadPersistedSnapshot();
    if (snapshot) {
      this.state.applySnapshot(snapshot);
      this.state.saveState();
    } else {
      this.state.resetState();
      this.state.setConditionalMode(false);
    }
    this.clearPersistedSnapshot();
  }

  private markDone(): void {
    try {
      localStorage.setItem(LS_KEY, '1');
    } catch {}
    this.clearPersistedSnapshot();
    this.doneCallback?.();
    this.tour = null;
    this.viewModeCallback = null;
    this.doneCallback = null;
    this.savedSnapshot = null;
  }

  private finish(): void {
    this.cleanup();
    this.tour?.complete();
    this.markDone();
  }

  /** Persist snapshot to sessionStorage so it survives page reloads during tour */
  private persistSnapshot(snapshot: StateSnapshot): void {
    try {
      sessionStorage.setItem(
        SESSION_SNAPSHOT_KEY,
        JSON.stringify({
          factorValues: snapshot.factorValues,
          edd: snapshot.edd?.toISOString() ?? null,
          conditionalMode: snapshot.conditionalMode,
          cutoffDate: snapshot.cutoffDate.toISOString(),
        }),
      );
    } catch {}
  }

  private loadPersistedSnapshot(): StateSnapshot | null {
    try {
      const raw = sessionStorage.getItem(SESSION_SNAPSHOT_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      return {
        factorValues: data.factorValues,
        factorEnabled: data.factorEnabled ?? {},
        edd: data.edd ? new Date(data.edd) : null,
        conditionalMode: data.conditionalMode,
        cutoffDate: new Date(data.cutoffDate),
      };
    } catch {
      return null;
    }
  }

  private clearPersistedSnapshot(): void {
    try {
      sessionStorage.removeItem(SESSION_SNAPSHOT_KEY);
    } catch {}
  }

  /** Called on service init — if a tour was aborted (page reload), restore state */
  private restoreSnapshotIfAborted(): void {
    const snapshot = this.loadPersistedSnapshot();
    if (snapshot) {
      this.state.applySnapshot(snapshot);
      this.state.saveState();
      this.clearPersistedSnapshot();
    }
  }

  static isCompleted(): boolean {
    try {
      return localStorage.getItem(LS_KEY) === '1';
    } catch {
      return false;
    }
  }
}
