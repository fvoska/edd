import { Component, ChangeDetectionStrategy, signal, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';

interface LicenseEntry {
  name: string;
  license: string;
  text: string;
}

@Component({
  selector: 'app-about',
  imports: [RouterLink, TranslocoPipe],
  templateUrl: './about.html',
  styleUrl: './about.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class About implements OnInit {
  protected readonly entries = signal<LicenseEntry[]>([]);
  protected readonly loading = signal(true);
  protected readonly expanded = signal<string | null>(null);

  ngOnInit(): void {
    fetch('3rdpartylicenses.txt')
      .then((r) => r.text())
      .then((text) => {
        this.entries.set(this.parse(text));
        this.loading.set(false);
      })
      .catch(() => this.loading.set(false));
  }

  protected toggle(name: string): void {
    this.expanded.update((current) => (current === name ? null : name));
  }

  private parse(raw: string): LicenseEntry[] {
    const results: LicenseEntry[] = [];
    const separator = /^-{70,}$/m;
    const blocks = raw.split(separator).filter((b) => b.trim());
    for (const block of blocks) {
      const packageMatch = block.match(/^Package:\s*(.+)$/m);
      const licenseMatch = block.match(/^License:\s*"?([^"\n]+)"?$/m);
      if (!packageMatch || !licenseMatch) continue;
      const name = packageMatch[1].trim();
      const license = licenseMatch[1].trim();
      const textStart = block.indexOf(
        '\n',
        block.indexOf(licenseMatch[0]) + licenseMatch[0].length,
      );
      const text = textStart >= 0 ? block.slice(textStart).trim() : '';
      results.push({ name, license, text });
    }
    return results;
  }
}
