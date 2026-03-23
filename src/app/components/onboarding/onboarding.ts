import { Injectable, inject } from '@angular/core';
import { driver, type DriveStep, type Driver } from 'driver.js';
import 'driver.js/dist/driver.css';
import { I18n } from '../../services/i18n';
import { State } from '../../services/state';

const LS_KEY = 'birthCalendar_onboarding_done';

@Injectable({
  providedIn: 'root',
})
export class Onboarding {
  private readonly state = inject(State);
  private readonly i18n = inject(I18n);
  private driverObj: Driver | null = null;
  private viewModeCallback: ((mode: 'calendar' | 'timeline') => void) | null = null;
  private doneCallback: (() => void) | null = null;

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

    const steps: DriveStep[] = [
      // Step 1: Welcome — highlight the calendar
      {
        element: '.layout-calendar',
        popover: {
          title: t('onboardingWelcomeTitle'),
          description: t('onboardingWelcomeBody'),
          side: 'left',
          align: 'start',
        },
      },
      // Step 2: Stats — highlight stats bar (factors changed)
      {
        element: '.layout-stats',
        popover: {
          title: t('onboardingFactorsTitle'),
          description: t('onboardingFactorsBody'),
          side: 'bottom',
          align: 'center',
          // Override Next to switch to timeline before advancing
          onNextClick: () => {
            this.viewModeCallback?.('timeline');
            // Wait for Angular to render the timeline element
            setTimeout(() => this.driverObj?.moveNext(), 150);
          },
        },
        onHighlightStarted: () => {
          this.state.resetState();
          this.state.setFactorValue('parity', 3);
          this.state.setFactorValue('fetalSex', 2);
        },
      },
      // Step 3: Timeline — highlight the timeline chart
      {
        element: '.layout-timeline',
        popover: {
          title: t('onboardingTimelineTitle'),
          description: t('onboardingTimelineBody'),
          side: 'left',
          align: 'start',
          // Override Next to switch back to calendar before advancing
          onNextClick: () => {
            this.state.setConditionalMode(true);
            this.viewModeCallback?.('calendar');
            setTimeout(() => this.driverObj?.moveNext(), 150);
          },
        },
      },
      // Step 4: Conditional toggle — highlight the toggle
      {
        element: '.layout-toggle',
        popover: {
          title: t('onboardingConditionalTitle'),
          description: t('onboardingConditionalBody'),
          side: 'bottom',
          align: 'center',
          // Override Next to cleanup before advancing to final step
          onNextClick: () => {
            this.cleanup();
            setTimeout(() => this.driverObj?.moveNext(), 100);
          },
        },
      },
      // Step 5: Done — modal (no element)
      {
        popover: {
          title: t('onboardingDoneTitle'),
          description: t('onboardingDoneBody'),
        },
        onHighlightStarted: () => {
          // Remove the orphan stage cutout circle on the no-element step
          // by redrawing the overlay path as a full rectangle (no hole)
          requestAnimationFrame(() => {
            const path = document.querySelector('.driver-overlay path');
            if (path) {
              const w = window.innerWidth;
              const h = window.innerHeight;
              path.setAttribute('d', `M${w},0L0,0L0,${h}L${w},${h}L${w},0Z`);
            }
          });
        },
      },
    ];

    this.driverObj = driver({
      steps,
      animate: true,
      overlayColor: 'rgba(61, 43, 48, 0.55)',
      stagePadding: 12,
      stageRadius: 16,
      popoverClass: 'adn-tour-popover',
      showProgress: true,
      progressText: '{{current}} / {{total}}',
      nextBtnText: t('onboardingNext'),
      prevBtnText: t('onboardingBack'),
      doneBtnText: t('onboardingFinish'),
      showButtons: ['next', 'previous', 'close'],
      allowClose: true,
      onCloseClick: () => {
        this.cleanup();
        this.finish();
      },
      onDestroyStarted: () => {
        // Runs when driver is about to be destroyed (last step done btn)
        this.cleanup();
        this.finish();
      },
    });

    // Small delay to let Angular finish rendering the layout
    setTimeout(() => this.driverObj?.drive(), 150);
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
    if (this.driverObj) {
      this.driverObj.destroy();
      this.driverObj = null;
    }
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
