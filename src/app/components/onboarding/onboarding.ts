import { Component, ChangeDetectionStrategy, inject, signal, computed, output } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { I18n } from '../../services/i18n';
import { State } from '../../services/state';

const LS_KEY = 'birthCalendar_onboarding_done';

interface OnboardingStep {
  id: string;
  titleKey: string;
  bodyKey: string;
  icon: string;
}

const STEPS: OnboardingStep[] = [
  { id: 'welcome', titleKey: 'onboardingWelcomeTitle', bodyKey: 'onboardingWelcomeBody', icon: '\u{1F4C5}' },
  { id: 'factors', titleKey: 'onboardingFactorsTitle', bodyKey: 'onboardingFactorsBody', icon: '\u{1F39B}\uFE0F' },
  { id: 'timeline', titleKey: 'onboardingTimelineTitle', bodyKey: 'onboardingTimelineBody', icon: '\u{1F4C8}' },
  { id: 'conditional', titleKey: 'onboardingConditionalTitle', bodyKey: 'onboardingConditionalBody', icon: '\u{1F930}' },
  { id: 'done', titleKey: 'onboardingDoneTitle', bodyKey: 'onboardingDoneBody', icon: '\u2728' },
];

@Component({
  selector: 'app-onboarding',
  imports: [TranslocoPipe],
  templateUrl: './onboarding.html',
  styleUrl: './onboarding.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Onboarding {
  private readonly state = inject(State);
  protected readonly i18n = inject(I18n);

  /** Emits the desired view mode for the parent to apply */
  readonly viewModeChange = output<'calendar' | 'timeline'>();
  /** Emits when onboarding finishes or is skipped */
  readonly done = output<void>();

  protected readonly currentStep = signal(0);
  protected readonly steps = STEPS;

  protected readonly step = computed(() => STEPS[this.currentStep()]);
  protected readonly isFirst = computed(() => this.currentStep() === 0);
  protected readonly isLast = computed(() => this.currentStep() === STEPS.length - 1);
  protected readonly progress = computed(() => ((this.currentStep() + 1) / STEPS.length) * 100);

  next(): void {
    const nextIdx = this.currentStep() + 1;
    if (nextIdx >= STEPS.length) {
      this.finish();
      return;
    }
    this.currentStep.set(nextIdx);
    this.applyStepState(STEPS[nextIdx].id);
  }

  back(): void {
    const prevIdx = this.currentStep() - 1;
    if (prevIdx < 0) return;
    this.currentStep.set(prevIdx);
    this.applyStepState(STEPS[prevIdx].id);
  }

  skip(): void {
    this.cleanup();
    this.finish();
  }

  private applyStepState(stepId: string): void {
    switch (stepId) {
      case 'welcome':
        // Reset to clean state, calendar view
        this.state.resetState();
        this.state.setConditionalMode(false);
        this.viewModeChange.emit('calendar');
        break;
      case 'factors':
        // Demo: set parity to 3 (third pregnancy) and fetal sex to male
        this.state.resetState();
        this.state.setConditionalMode(false);
        this.state.setFactorValue('parity', 3);
        this.state.setFactorValue('fetalSex', 2);
        this.viewModeChange.emit('calendar');
        break;
      case 'timeline':
        // Keep factor changes, switch to timeline
        this.viewModeChange.emit('timeline');
        break;
      case 'conditional':
        // Turn on conditional mode, switch back to calendar
        this.state.setConditionalMode(true);
        this.viewModeChange.emit('calendar');
        break;
      case 'done':
        // Reset everything
        this.cleanup();
        break;
    }
  }

  private cleanup(): void {
    this.state.resetState();
    this.state.setConditionalMode(false);
    this.viewModeChange.emit('calendar');
  }

  private finish(): void {
    try {
      localStorage.setItem(LS_KEY, '1');
    } catch {}
    this.done.emit();
  }

  static isCompleted(): boolean {
    try {
      return localStorage.getItem(LS_KEY) === '1';
    } catch {
      return false;
    }
  }
}
