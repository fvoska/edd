import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { I18n } from '../../services/i18n';

interface Language {
  code: string;
  flag: string;
  label: string;
}

@Component({
  selector: 'app-language-picker',
  templateUrl: './language-picker.html',
  styleUrl: './language-picker.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LanguagePicker {
  protected readonly i18n = inject(I18n);

  protected readonly languages: Language[] = [
    { code: 'en', flag: '\u{1F1EC}\u{1F1E7}', label: 'EN' },
    { code: 'hr', flag: '\u{1F1ED}\u{1F1F7}', label: 'HR' },
    { code: 'sr', flag: '\u{1F1F7}\u{1F1F8}', label: 'SR' },
    { code: 'sl', flag: '\u{1F1F8}\u{1F1EE}', label: 'SI' },
  ];

  protected selectLang(code: string): void {
    this.i18n.setLang(code);
  }
}
