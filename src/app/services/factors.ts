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
    detail: `<p>Second and subsequent pregnancies tend to deliver earlier than first pregnancies. A time-to-event analysis found nulliparous women had a median gestation of 284 days vs 282 for multiparous women, with nulliparity independently prolonging pregnancy duration. A large Dutch population study (n=802,119) found nulliparity independently associated with spontaneous preterm birth &lt;37 weeks (OR 1.95, 95% CI 1.89–2.00). Parity primarily affects variance in gestational duration rather than just the mean.</p><ul class="ref"><li><a href="https://pubmed.ncbi.nlm.nih.gov/11425837/" target="_blank" rel="noopener">Smith, G C. "Use of Time to Event Analysis to Estimate the Normal Duration of Human Pregnancy." <i>Human Reproduction</i>, vol. 16, no. 7, 2001, pp. 1497–500.</a></li><li><a href="https://pubmed.ncbi.nlm.nih.gov/32316915/" target="_blank" rel="noopener">Koullali, Bouchra, et al. "The Association between Parity and Spontaneous Preterm Birth: A Population Based Study." <i>BMC Pregnancy Childbirth</i>, vol. 20, no. 1, 2020, p. 233.</a></li></ul>`,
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
    detail: `<p>Transvaginal cervical length measured at 20–24 weeks is one of the strongest continuous predictors of spontaneous preterm birth. The landmark NEJM study (Iams et al., 1996, n=2,915) found the relative risk of preterm birth (<35 weeks) was 6.2× at the 10th percentile (~26 mm) and 9.5× at the 5th percentile (~22 mm), compared to above the 75th percentile (≥40 mm).</p><p>A CL &lt;25 mm is the clinical threshold used by most major guidelines (ACOG, RANZCOG). CL &lt;25 mm before 28 weeks is associated with twice the incidence of preterm birth when combined with contractions.</p><ul class="ref"><li><a href="https://pubmed.ncbi.nlm.nih.gov/8569824/" target="_blank" rel="noopener">Iams, J D, et al. "The Length of the Cervix and the Risk of Spontaneous Premature Delivery." <i>The New England Journal of Medicine</i>, vol. 334, no. 9, 1996, pp. 567–72.</a></li><li><a href="https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5029998/" target="_blank" rel="noopener">O'Hara, Sandra, et al. "Cervical Length for Predicting Preterm Birth and a Comparison of Ultrasonic Measurement Techniques." <i>Australasian Journal of Ultrasound in Medicine</i>, vol. 16, no. 3, 2013, pp. 124–134.</a></li><li><a href="https://pubmed.ncbi.nlm.nih.gov/21472815/" target="_blank" rel="noopener">Hassan, S S, et al. "Vaginal Progesterone Reduces the Rate of Preterm Birth in Women with a Sonographic Short Cervix." <i>Ultrasound in Obstetrics &amp; Gynecology</i>, vol. 38, no. 1, 2011, pp. 18–31.</a></li></ul>`,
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
    detail: `<p>A history of spontaneous preterm birth is the single strongest individual risk factor for recurrence, conferring a 2.5-fold increased risk (21.7% vs 8.8%) compared to women with no such history. Risk increases the earlier the prior birth was — a birth at 23–27 weeks carries a 3.1× recurrence risk versus 2.4× for a birth at 35–36 weeks.</p><ul class="ref"><li><a href="https://pubmed.ncbi.nlm.nih.gov/9609580/" target="_blank" rel="noopener">Iams, J D, et al. "The Preterm Prediction Study: Recurrence Risk of Spontaneous Preterm Birth." <i>American Journal of Obstetrics and Gynecology</i>, vol. 178, no. 5, 1998, pp. 1035–40.</a></li><li><a href="https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3500643/" target="_blank" rel="noopener">Mazaki-Tovi, Shali, et al. "Recurrent Preterm Birth." <i>Seminars in Perinatology</i>, vol. 31, no. 3, 2007, pp. 142–58.</a></li><li><a href="https://pubmed.ncbi.nlm.nih.gov/34775676/" target="_blank" rel="noopener">Tingleff, T, et al. "Risk of Preterm Birth in Relation to History of Preterm Birth: A Population-Based Registry Study of 213 335 Women in Norway." <i>BJOG</i>, vol. 129, no. 6, 2022, pp. 900–907.</a></li></ul>`,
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
    detail: `<p>The gestational age at a prior preterm birth modifies recurrence risk significantly. Women who delivered at &lt;28 weeks have the highest risk of recurrence (~10.6× for very early preterm). Those who delivered at 28–34 weeks have a 2.7× recurrence risk, and 35–36 weeks: 2.4×. A prior term birth, on the other hand, slightly protects against early recurrence in subsequent pregnancies.</p><ul class="ref"><li><a href="https://pubmed.ncbi.nlm.nih.gov/10561648/" target="_blank" rel="noopener">Mercer, B M, et al. "The Preterm Prediction Study: Effect of Gestational Age and Cause of Preterm Birth on Subsequent Obstetric Outcome." <i>American Journal of Obstetrics and Gynecology</i>, vol. 181, no. 5, 1999, pp. 1216–21.</a></li><li><a href="https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3500643/" target="_blank" rel="noopener">Mazaki-Tovi, Shali, et al. "Recurrent Preterm Birth." <i>Seminars in Perinatology</i>, vol. 31, no. 3, 2007, pp. 142–58.</a></li><li><a href="https://pubmed.ncbi.nlm.nih.gov/9609580/" target="_blank" rel="noopener">Iams, J D, et al. "The Preterm Prediction Study: Recurrence Risk of Spontaneous Preterm Birth." <i>American Journal of Obstetrics and Gynecology</i>, vol. 178, no. 5, 1998, pp. 1035–40.</a></li></ul>`,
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
    detail: `<p>Advanced maternal age (AMA, ≥35 years) is associated with a modest increase in preterm birth risk due to higher rates of hypertension, diabetes, placental dysfunction, and multiple gestations. A large cohort study (n=165,282) found a U-shaped relationship, with ages 30–34 at lowest risk, and ≥40 at significantly elevated risk. Conversely, teenage pregnancies (&lt;18) also carry elevated preterm risk due to socioeconomic and nutritional factors.</p><ul class="ref"><li><a href="https://pubmed.ncbi.nlm.nih.gov/25366100/" target="_blank" rel="noopener">Cavazos-Rehg, Patricia A, et al. "Maternal Age and Risk of Labor and Delivery Complications." <i>Maternal and Child Health Journal</i>, vol. 19, no. 6, 2015, pp. 1202–11.</a></li><li><a href="https://pubmed.ncbi.nlm.nih.gov/29385154/" target="_blank" rel="noopener">Fuchs, Florent, et al. "Effect of Maternal Age on the Risk of Preterm Birth: A Large Cohort Study." <i>PLoS One</i>, vol. 13, no. 1, 2018, p. e0191002.</a></li><li><a href="https://pubmed.ncbi.nlm.nih.gov/31337350/" target="_blank" rel="noopener">Londero, Ambrogio P, et al. "Maternal Age and the Risk of Adverse Pregnancy Outcomes: A Retrospective Cohort Study." <i>BMC Pregnancy Childbirth</i>, vol. 19, no. 1, 2019, p. 261.</a></li></ul>`,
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
    detail: `<p>Maternal smoking during pregnancy is associated with a dose-dependent increase in preterm birth risk. A massive analysis of 25 million U.S. births (PLOS Medicine 2020) found an OR of approximately 1.4 for any preterm birth (&lt;37w) in smokers vs non-smokers, rising to OR ~2.0 for very preterm (&lt;28w). The effect is mediated by placental dysfunction, reduced uteroplacental blood flow, and inflammatory pathways.</p><p>The effect is amplified in women over 35 — smoking in older women is associated with significantly more preterm deliveries and lower mean gestational age compared to younger smokers.</p><ul class="ref"><li><a href="https://pubmed.ncbi.nlm.nih.gov/32810187/" target="_blank" rel="noopener">Liu, Buyun, et al. "Maternal Cigarette Smoking before and during Pregnancy and the Risk of Preterm Birth: A Dose-Response Analysis of 25 Million Mother-Infant Pairs." <i>PLoS Medicine</i>, vol. 17, no. 8, 2020, p. e1003158.</a></li><li><a href="https://pubmed.ncbi.nlm.nih.gov/15203816/" target="_blank" rel="noopener">Cnattingius, Sven. "The Epidemiology of Smoking during Pregnancy: Smoking Prevalence, Maternal Characteristics, and Pregnancy Outcomes." <i>Nicotine &amp; Tobacco Research</i>, vol. 6, Suppl 2, 2004, pp. S125–40.</a></li><li><a href="https://pubmed.ncbi.nlm.nih.gov/3940309/" target="_blank" rel="noopener">Shiono, P H, et al. "Smoking and Drinking During Pregnancy. Their Effects on Preterm Birth." <i>JAMA</i>, vol. 255, no. 1, 1986, pp. 82–84.</a></li></ul>`,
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
    detail: `<p>Gestational diabetes is associated with a bimodal effect on gestational age at delivery. While GDM itself is not a strong driver of spontaneous preterm birth, clinical guidelines often recommend induction of labour at 38–39 weeks in GDM pregnancies to reduce the risk of macrosomia, shoulder dystocia, and stillbirth. This shifts the distribution rightward for very early birth but concentrates probability around 38–40 weeks. GDM with poor glycaemic control increases the risk of earlier induction. Women with GDM were usually delivered electively at ~38 weeks in several large cohorts.</p><ul class="ref"><li><a href="https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4934937/" target="_blank" rel="noopener">Berger, Howard, and Nir Melamed. "Timing of Delivery in Women with Diabetes in Pregnancy." <i>Obstetric Medicine</i>, vol. 7, no. 1, 2014, pp. 8–16.</a></li><li><a href="https://pubmed.ncbi.nlm.nih.gov/15951574/" target="_blank" rel="noopener">Crowther, Caroline A, et al. "Effect of Treatment of Gestational Diabetes Mellitus on Pregnancy Outcomes." <i>The New England Journal of Medicine</i>, vol. 352, no. 24, 2005, pp. 2477–86.</a></li><li>ACOG Practice Bulletin No. 190</li></ul>`,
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
    detail: `<p>Vaginal progesterone in women with a short cervix (≤25 mm) significantly reduces spontaneous preterm birth. A RANZCOG-cited meta-analysis of 5 RCTs found daily vaginal progesterone was associated with a reduction in PTB &lt;33 weeks (RR 0.62, 95% CI 0.42–0.92) and decreased RDS, neonatal morbidity, and NICU admission. The Romero et al. (2012) meta-analysis confirmed benefit for sPTB &lt;33w. Effect is greatest in women with CL ≤15 mm.</p><p>In this model, treatment is assumed to shift the distribution toward later delivery and tighten the spread (concentrating probability closer to term).</p><ul class="ref"><li><a href="https://pubmed.ncbi.nlm.nih.gov/22284156/" target="_blank" rel="noopener">Romero, Roberto, et al. "Vaginal Progesterone in Women with an Asymptomatic Sonographic Short Cervix in the Midtrimester Decreases Preterm Delivery and Neonatal Morbidity: A Systematic Review and Metaanalysis of Individual Patient Data." <i>American Journal of Obstetrics and Gynecology</i>, vol. 206, no. 2, 2012, pp. 124.e1–19.</a></li><li>RANZCOG C-Obs 27 (2018)</li><li><a href="https://pubmed.ncbi.nlm.nih.gov/21472815/" target="_blank" rel="noopener">Hassan, S S, et al. "Vaginal Progesterone Reduces the Rate of Preterm Birth in Women with a Sonographic Short Cervix." <i>Ultrasound in Obstetrics &amp; Gynecology</i>, vol. 38, no. 1, 2011, pp. 18–31.</a></li></ul>`,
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
    detail: `<p>Chronic psychosocial stress activates the hypothalamic-pituitary-adrenal (HPA) axis, elevating cortisol and CRH — the same hormonal cascade that triggers the onset of labour. Meta-analyses consistently link high perceived stress, anxiety, and depression to a 30–50% increase in preterm birth risk (OR ~1.3–1.5). Acute stressors such as intimate partner violence carry even higher risk.</p><p>Stress is also synergistic with other factors: the combination of high stress + short cervix + prior PTB substantially amplifies risk.</p><ul class="ref"><li><a href="https://pubmed.ncbi.nlm.nih.gov/12505886/" target="_blank" rel="noopener">Dole, N, et al. "Maternal Stress and Preterm Birth." <i>American Journal of Epidemiology</i>, vol. 157, no. 1, 2003, pp. 14–24.</a></li><li><a href="https://pubmed.ncbi.nlm.nih.gov/11573837/" target="_blank" rel="noopener">Wadhwa, P D, et al. "Stress and Preterm Birth: Neuroendocrine, Immune/Inflammatory, and Vascular Mechanisms." <i>Maternal and Child Health Journal</i>, vol. 5, no. 2, 2001, pp. 119–25.</a></li><li><a href="https://pubmed.ncbi.nlm.nih.gov/24216160/" target="_blank" rel="noopener">Shapiro, Gabriel D, et al. "Psychosocial Stress in Pregnancy and Preterm Birth: Associations and Mechanisms." <i>Journal of Perinatal Medicine</i>, vol. 41, no. 6, 2013, pp. 631–45.</a></li></ul>`,
  },
];

@Injectable({
  providedIn: 'root',
})
export class Factors {
  readonly factors = FACTORS;
}
