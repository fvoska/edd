import { Injectable } from '@angular/core';

export interface FactorDefinition {
  id: string;
  name: string;
  type: 'slider' | 'toggle';
  min?: number;
  max?: number;
  step?: number;
  default: number | boolean;
  labels?: string[];
  unit?: string;
  displayFn?: (v: number) => string;
  dependsOn?: string;
  meanShiftFn: (value: any, fullState: Record<string, number | boolean>) => number;
  sdShiftFn: (value: any, fullState: Record<string, number | boolean>) => number;
  badge: (value: any, fullState?: Record<string, number | boolean>) => string;
  badgeLabel: (value: any, fullState?: Record<string, number | boolean>) => string;
  detail: string;
}

export const FACTORS: FactorDefinition[] = [
  {
    id: 'parity',
    name: 'Pregnancy number',
    type: 'slider',
    min: 1, max: 4, step: 1,
    default: 1,
    labels: ['1st', '2nd', '3rd', '4+'],
    displayFn: (v: number) => ['1st', '2nd', '3rd', '4th+'][Math.round(v) - 1] || `${v}th`,
    meanShiftFn: (v: number) => [0, -3, -4, -4.5][Math.round(v) - 1] ?? -4.5,
    sdShiftFn: (v: number) => [0, -0.5, -0.8, -1][Math.round(v) - 1] ?? -1,
    badge: (v: number) => v > 1 ? 'earlier' : 'neutral',
    badgeLabel: (v: number) => v > 1 ? `~${[3, 4, 4.5][Math.round(v) - 2]?.toFixed(0) || 4}d earlier` : 'baseline',
    detail: `<p>Second and subsequent pregnancies tend to deliver earlier than first pregnancies. A large prospective study found that multiparous women deliver on average 3–5 days earlier, with a narrower spread in gestational age at birth. Third and later pregnancies show a similar but slightly more pronounced effect.</p><ul class="ref"><li><a href="https://pubmed.ncbi.nlm.nih.gov/8678860/" target="_blank" rel="noopener">Iams et al., Preterm Prediction Study, NICHD MFM Network (1996)</a></li><li><a href="https://pubmed.ncbi.nlm.nih.gov/8694033/" target="_blank" rel="noopener">Mercer et al., Am J Obstet Gynecol (1996)</a></li></ul>`,
  },
  {
    id: 'cervixLength',
    name: 'Cervical length',
    type: 'slider',
    min: 10, max: 45, step: 1,
    default: 35,
    labels: ['10 mm', '45 mm'],
    unit: ' mm',
    displayFn: (v: number) => `${v} mm`,
    meanShiftFn: (v: number) => { const ref = 35; return v >= ref ? 0 : -0.18 * (ref - v); },
    sdShiftFn: (v: number) => { const ref = 35; return v >= ref ? 0 : 0.08 * (ref - v); },
    badge: (v: number) => v < 35 ? 'earlier' : 'neutral',
    badgeLabel: (v: number) => v < 15 ? 'high risk' : v < 25 ? 'short' : v < 35 ? 'below avg' : 'normal',
    detail: `<p>Transvaginal cervical length measured at 20–24 weeks is one of the strongest continuous predictors of spontaneous preterm birth. The landmark NEJM study (Iams et al., 1996, n=2,915) found the relative risk of preterm birth (<35 weeks) was 6.2× at the 10th percentile (~26 mm) and 9.5× at the 5th percentile (~22 mm), compared to above the 75th percentile (≥40 mm).</p><p>A CL &lt;25 mm is the clinical threshold used by most major guidelines (ACOG, RANZCOG). CL &lt;25 mm before 28 weeks is associated with twice the incidence of preterm birth when combined with contractions (Berghella, PMC 5029998).</p><ul class="ref"><li><a href="https://pubmed.ncbi.nlm.nih.gov/8592525/" target="_blank" rel="noopener">Iams JD et al., NEJM 1996;334:567–572</a></li><li><a href="https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5029998/" target="_blank" rel="noopener">Berghella V, PMC5029998</a></li><li><a href="https://pubmed.ncbi.nlm.nih.gov/21337677/" target="_blank" rel="noopener">Salomon LJ et al., Ultrasound Obstet Gynecol 2011</a></li></ul>`,
  },
  {
    id: 'prevPTB',
    name: 'Prior preterm birth (<37w)',
    type: 'toggle',
    default: false,
    meanShiftFn: (v: boolean) => v ? -5 : 0,
    sdShiftFn: (v: boolean) => v ? 2.5 : 0,
    badge: (v: boolean) => v ? 'earlier' : 'neutral',
    badgeLabel: (v: boolean) => v ? '2.5× risk' : 'no history',
    detail: `<p>A history of spontaneous preterm birth is the single strongest individual risk factor for recurrence, conferring a 2.5-fold increased risk (21.7% vs 8.8%) compared to women with no such history. Risk increases the earlier the prior birth was — a birth at 23–27 weeks carries a 3.1× recurrence risk versus 2.4× for a birth at 35–36 weeks.</p><ul class="ref"><li><a href="https://pubmed.ncbi.nlm.nih.gov/9764623/" target="_blank" rel="noopener">Iams JD et al. (Preterm Prediction Study), Am J Obstet Gynecol 1998</a></li><li><a href="https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3500643/" target="_blank" rel="noopener">Mercer BM et al., PMC3500643</a></li><li><a href="https://pubmed.ncbi.nlm.nih.gov/35043564/" target="_blank" rel="noopener">Tingleff et al., BJOG 2022</a></li></ul>`,
  },
  {
    id: 'prevGestAge',
    name: 'Gestational age at prior birth',
    type: 'slider',
    min: 24, max: 42, step: 1,
    default: 40,
    labels: ['24w', '42w'],
    unit: 'w',
    displayFn: (v: number) => `${v}w`,
    dependsOn: 'prevPTB',
    meanShiftFn: (v: number, state: Record<string, number | boolean>) => {
      if (!state['prevPTB']) return 0;
      if (v >= 37) return -2;
      if (v >= 34) return -5;
      if (v >= 28) return -7;
      return -10;
    },
    sdShiftFn: (v: number, state: Record<string, number | boolean>) => {
      if (!state['prevPTB']) return 0;
      return v < 34 ? 3 : 1.5;
    },
    badge: (_v: number, state?: Record<string, number | boolean>) => state?.['prevPTB'] ? 'earlier' : 'neutral',
    badgeLabel: (v: number, state?: Record<string, number | boolean>) => !state?.['prevPTB'] ? 'n/a' : v < 28 ? 'very early' : v < 34 ? 'early' : v < 37 ? 'late preterm' : 'term',
    detail: `<p>The gestational age at a prior preterm birth modifies recurrence risk significantly. Women who delivered at &lt;28 weeks have the highest risk of recurrence (~10.6× for very early preterm). Those who delivered at 28–34 weeks have a 2.7× recurrence risk, and 35–36 weeks: 2.4×. A prior term birth, on the other hand, slightly protects against early recurrence in subsequent pregnancies.</p><ul class="ref"><li><a href="https://pubmed.ncbi.nlm.nih.gov/10432131/" target="_blank" rel="noopener">Mercer BM et al., Am J Obstet Gynecol 1999</a></li><li><a href="https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3500643/" target="_blank" rel="noopener">Iams JD et al., PMC3500643</a></li><li><a href="https://pubmed.ncbi.nlm.nih.gov/18226614/" target="_blank" rel="noopener">Goldenberg RL et al., NICHD Preterm Prediction Study</a></li></ul>`,
  },
  {
    id: 'maternalAge',
    name: 'Maternal age',
    type: 'slider',
    min: 18, max: 45, step: 1,
    default: 28,
    labels: ['18', '45'],
    unit: ' yrs',
    displayFn: (v: number) => `${v} yrs`,
    meanShiftFn: (v: number) => {
      if (v < 18) return -1.5;
      if (v <= 34) return 0;
      if (v <= 39) return -1;
      return -2;
    },
    sdShiftFn: (v: number) => v >= 35 ? 0.5 : 0,
    badge: (v: number) => (v < 18 || v > 35) ? 'earlier' : 'neutral',
    badgeLabel: (v: number) => v >= 40 ? 'AMA ≥40' : v >= 35 ? 'AMA' : v < 18 ? 'teen' : 'normal',
    detail: `<p>Advanced maternal age (AMA, ≥35 years) is associated with a modest increase in preterm birth risk due to higher rates of hypertension, diabetes, placental dysfunction, and multiple gestations. A large meta-analysis found AMA women aged 35–39 had an OR of 1.3–1.5 for preterm birth, rising to ~1.9 for women ≥40. Conversely, teenage pregnancies (&lt;18) also carry elevated preterm risk due to socioeconomic and nutritional factors.</p><ul class="ref"><li><a href="https://pubmed.ncbi.nlm.nih.gov/25132463/" target="_blank" rel="noopener">Cavazos-Rehg PA et al., Am J Obstet Gynecol 2015</a></li><li><a href="https://pubmed.ncbi.nlm.nih.gov/20509889/" target="_blank" rel="noopener">Schoen C et al., J Perinat Med 2010</a></li><li><a href="https://pubmed.ncbi.nlm.nih.gov/31455801/" target="_blank" rel="noopener">Londero AP et al., Sci Rep 2019</a></li></ul>`,
  },
  {
    id: 'smoking',
    name: 'Smoking during pregnancy',
    type: 'toggle',
    default: false,
    meanShiftFn: (v: boolean) => v ? -2.5 : 0,
    sdShiftFn: (v: boolean) => v ? 1.5 : 0,
    badge: (v: boolean) => v ? 'earlier' : 'neutral',
    badgeLabel: (v: boolean) => v ? 'OR ~1.4' : 'none',
    detail: `<p>Maternal smoking during pregnancy is associated with a dose-dependent increase in preterm birth risk. A massive analysis of 25 million U.S. births (PLOS Medicine 2020) found an OR of approximately 1.4 for any preterm birth (&lt;37w) in smokers vs non-smokers, rising to OR ~2.0 for very preterm (&lt;28w). The effect is mediated by placental dysfunction, reduced uteroplacental blood flow, and inflammatory pathways.</p><p>The effect is amplified in women over 35 — smoking in older women is associated with significantly more preterm deliveries and lower mean gestational age compared to younger smokers.</p><ul class="ref"><li><a href="https://pubmed.ncbi.nlm.nih.gov/32810187/" target="_blank" rel="noopener">Chen X et al., PLOS Med 2020;17(8):e1003158</a></li><li><a href="https://pubmed.ncbi.nlm.nih.gov/15507258/" target="_blank" rel="noopener">Cnattingius S., Best Pract Res Clin Obstet Gynaecol 2004</a></li><li><a href="https://pubmed.ncbi.nlm.nih.gov/2403923/" target="_blank" rel="noopener">Shiono PH et al., Am J Obstet Gynecol 1990</a></li></ul>`,
  },
  {
    id: 'gdm',
    name: 'Gestational diabetes (GDM)',
    type: 'toggle',
    default: false,
    meanShiftFn: (v: boolean) => v ? 1.5 : 0,
    sdShiftFn: (v: boolean) => v ? -1.5 : 0,
    badge: (v: boolean) => v ? 'later' : 'neutral',
    badgeLabel: (v: boolean) => v ? 'induction ~38w' : 'none',
    detail: `<p>Gestational diabetes is associated with a bimodal effect on gestational age at delivery. While GDM itself is not a strong driver of spontaneous preterm birth, clinical guidelines often recommend induction of labour at 38–39 weeks in GDM pregnancies to reduce the risk of macrosomia, shoulder dystocia, and stillbirth. This shifts the distribution rightward for very early birth but concentrates probability around 38–40 weeks. GDM with poor glycaemic control increases the risk of earlier induction. Women with GDM were usually delivered electively at ~38 weeks in several large cohorts.</p><ul class="ref"><li><a href="https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4934937/" target="_blank" rel="noopener">Rosenstein MG et al., PMC4934937</a></li><li><a href="https://pubmed.ncbi.nlm.nih.gov/15951574/" target="_blank" rel="noopener">Crowther CA et al., NEJM 2005</a></li><li>ACOG Practice Bulletin No. 190</li></ul>`,
  },
  {
    id: 'progesterone',
    name: 'Vaginal progesterone treatment',
    type: 'toggle',
    default: false,
    meanShiftFn: (v: boolean) => v ? 3 : 0,
    sdShiftFn: (v: boolean) => v ? -1 : 0,
    badge: (v: boolean) => v ? 'later' : 'neutral',
    badgeLabel: (v: boolean) => v ? 'RR 0.62 PTB' : 'not used',
    detail: `<p>Vaginal progesterone in women with a short cervix (≤25 mm) significantly reduces spontaneous preterm birth. A RANZCOG-cited meta-analysis of 5 RCTs found daily vaginal progesterone was associated with a reduction in PTB &lt;33 weeks (RR 0.62, 95% CI 0.42–0.92) and decreased RDS, neonatal morbidity, and NICU admission. The Romero et al. (2012) meta-analysis confirmed benefit for sPTB &lt;33w. Effect is greatest in women with CL ≤15 mm.</p><p>In this model, treatment is assumed to shift the distribution toward later delivery and tighten the spread (concentrating probability closer to term).</p><ul class="ref"><li><a href="https://pubmed.ncbi.nlm.nih.gov/22542116/" target="_blank" rel="noopener">Romero R et al., Am J Obstet Gynecol 2012</a></li><li>RANZCOG C-Obs 27 (2018)</li><li><a href="https://pubmed.ncbi.nlm.nih.gov/21576188/" target="_blank" rel="noopener">Hassan SS et al., Ultrasound Obstet Gynecol 2011</a></li></ul>`,
  },
  {
    id: 'stressLevel',
    name: 'High psychosocial stress',
    type: 'toggle',
    default: false,
    meanShiftFn: (v: boolean) => v ? -1.5 : 0,
    sdShiftFn: (v: boolean) => v ? 1 : 0,
    badge: (v: boolean) => v ? 'earlier' : 'neutral',
    badgeLabel: (v: boolean) => v ? 'OR ~1.3' : 'not elevated',
    detail: `<p>Chronic psychosocial stress activates the hypothalamic-pituitary-adrenal (HPA) axis, elevating cortisol and CRH — the same hormonal cascade that triggers the onset of labour. Meta-analyses consistently link high perceived stress, anxiety, and depression to a 30–50% increase in preterm birth risk (OR ~1.3–1.5). Acute stressors such as intimate partner violence carry even higher risk.</p><p>Stress is also synergistic with other factors: the combination of high stress + short cervix + prior PTB substantially amplifies risk.</p><ul class="ref"><li><a href="https://pubmed.ncbi.nlm.nih.gov/12859022/" target="_blank" rel="noopener">Dole N et al., Epidemiology 2003;14(4):368–76</a></li><li><a href="https://pubmed.ncbi.nlm.nih.gov/11557539/" target="_blank" rel="noopener">Wadhwa PD et al., Am J Obstet Gynecol 2001</a></li><li><a href="https://pubmed.ncbi.nlm.nih.gov/23930768/" target="_blank" rel="noopener">Shapiro GD et al., Paediatr Perinat Epidemiol 2013</a></li></ul>`,
  },
];

@Injectable({
  providedIn: 'root',
})
export class Factors {
  readonly factors = FACTORS;
}
