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
  note?: (value: any, fullState: Record<string, number | boolean>) => string | null;
  detail: string;
}

function cervixRef(week: number): number {
  return 38 - (week - 16) / 2;
}

function cervixAttenuation(week: number): number {
  return week <= 24 ? 1 : Math.max(0.5, 1 - (week - 24) * 0.0625);
}

export const FACTORS: FactorDefinition[] = [
  {
    id: 'parity',
    name: 'Pregnancy number',
    type: 'slider',
    min: 1,
    max: 4,
    step: 1,
    default: 1,
    labels: ['1st', '2nd', '3rd', '4th+'],
    displayFn: (v: number) => ['1st', '2nd', '3rd', '4th+'][Math.round(v) - 1] || `${v}`,
    meanShiftFn: (v: number) => [0, -3, -4, -4.5][Math.round(v) - 1] ?? -4.5,
    sdShiftFn: (v: number) => [0, -0.5, -0.8, -1][Math.round(v) - 1] ?? -1,
    badge: (v: number) => (v > 1 ? 'earlier' : 'neutral'),
    badgeLabel: (v: number) =>
      v > 1 ? `~${[3, 4, 4.5][Math.round(v) - 2]?.toFixed(0) || 4}d earlier` : 'baseline',
    detail: `<p>Second and subsequent pregnancies tend to deliver earlier than first pregnancies. A time-to-event analysis found nulliparous women had a median gestation of 284 days vs 282 for multiparous women, with nulliparity independently prolonging pregnancy duration. A large Dutch population study (n=802,119) found nulliparity independently associated with spontaneous preterm birth &lt;37 weeks (OR 1.95, 95% CI 1.89–2.00).</p><ul class="ref"><li><a href="https://pubmed.ncbi.nlm.nih.gov/11425837/" target="_blank" rel="noopener">Smith, G C. "Use of Time to Event Analysis to Estimate the Normal Duration of Human Pregnancy." <i>Human Reproduction</i>, vol. 16, no. 7, 2001, pp. 1497–500.</a></li><li><a href="https://pubmed.ncbi.nlm.nih.gov/32316915/" target="_blank" rel="noopener">Koullali, Bouchra, et al. "The Association between Parity and Spontaneous Preterm Birth: A Population Based Study." <i>BMC Pregnancy Childbirth</i>, vol. 20, no. 1, 2020, p. 233.</a></li></ul>`,
  },
  {
    id: 'cervixLength',
    name: 'Cervical length',
    type: 'slider',
    min: 10,
    max: 45,
    step: 1,
    default: 35,
    labels: ['10 mm', '45 mm'],
    unit: ' mm',
    displayFn: (v: number) => `${v} mm`,
    meanShiftFn: (v: number, fullState: Record<string, number | boolean>) => {
      const week = (fullState['cervixMeasureWeek'] as number) ?? 22;
      const ref = cervixRef(week);
      if (v >= ref) return 0;
      return -0.18 * (ref - v) * cervixAttenuation(week);
    },
    sdShiftFn: (v: number, fullState: Record<string, number | boolean>) => {
      const week = (fullState['cervixMeasureWeek'] as number) ?? 22;
      const ref = cervixRef(week);
      if (v >= ref) return 0;
      return 0.08 * (ref - v) * cervixAttenuation(week);
    },
    badge: (v: number, state?: Record<string, number | boolean>) => {
      const week = (state?.['cervixMeasureWeek'] as number) ?? 22;
      const ref = cervixRef(week);
      return v < ref ? 'earlier' : 'neutral';
    },
    badgeLabel: (v: number, state?: Record<string, number | boolean>) => {
      const week = (state?.['cervixMeasureWeek'] as number) ?? 22;
      const ref = cervixRef(week);
      return v < ref - 20 ? 'high risk' : v < ref - 10 ? 'short' : v < ref ? 'below avg' : 'normal';
    },
    detail: `<p>Transvaginal cervical length measured at 20–24 weeks is one of the strongest continuous predictors of spontaneous preterm birth. The landmark NEJM study (Iams et al., 1996, n=2,915) found the relative risk of preterm birth (&lt;35 weeks) was 6.2× at the 10th percentile (~26 mm) and 9.5× at the 5th percentile (~22 mm), compared to above the 75th percentile (≥40 mm).</p><p>A CL &lt;25 mm is the clinical threshold used by most major guidelines (ACOG, RANZCOG). The reference value used by this model (default 35 mm) assumes measurement at 20–24 weeks. If measured at a different gestational age, use the "Week of cervix measurement" option to adjust the reference.</p><ul class="ref"><li><a href="https://pubmed.ncbi.nlm.nih.gov/8569824/" target="_blank" rel="noopener">Iams, J D, et al. "The Length of the Cervix and the Risk of Spontaneous Premature Delivery." <i>The New England Journal of Medicine</i>, vol. 334, no. 9, 1996, pp. 567–72.</a></li><li><a href="https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5029998/" target="_blank" rel="noopener">O'Hara, Sandra, et al. "Cervical Length for Predicting Preterm Birth and a Comparison of Ultrasonic Measurement Techniques." <i>Australasian Journal of Ultrasound in Medicine</i>, vol. 16, no. 3, 2013, pp. 124–134.</a></li></ul>`,
  },
  {
    id: 'prevPTB',
    name: 'Prior preterm birth (<37w)',
    type: 'toggle',
    default: false,
    meanShiftFn: () => 0,
    sdShiftFn: () => 0,
    badge: (v: boolean) => (v ? 'earlier' : 'neutral'),
    badgeLabel: (v: boolean) => (v ? '2.5× risk' : 'no history'),
    note: (v: any) => (v ? 'prevPTBGated' : null),
    detail: `<p>A history of spontaneous preterm birth is the single strongest individual risk factor for recurrence. A comprehensive review (Mazaki-Tovi et al., 2007) reports a 2.5-fold increased risk (21.7% vs 8.8%) compared to women with no such history. Risk increases the earlier the prior birth was — a birth at 23–27 weeks carries a 3.1× recurrence risk versus 2.4× for a birth at 35–36 weeks. A large Norwegian registry study (n=213,335) confirmed the dose–response relationship between prior gestational age and recurrence.</p><p>In this model, the prior preterm birth toggle activates the gestational age slider below, which determines the actual effect on the probability distribution.</p><ul class="ref"><li><a href="https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3500643/" target="_blank" rel="noopener">Mazaki-Tovi, Shali, et al. "Recurrent Preterm Birth." <i>Seminars in Perinatology</i>, vol. 31, no. 3, 2007, pp. 142–58.</a></li><li><a href="https://pubmed.ncbi.nlm.nih.gov/34775676/" target="_blank" rel="noopener">Tingleff, T, et al. "Risk of Preterm Birth in Relation to History of Preterm Birth: A Population-Based Registry Study of 213 335 Women in Norway." <i>BJOG</i>, vol. 129, no. 6, 2022, pp. 900–907.</a></li><li><a href="https://pubmed.ncbi.nlm.nih.gov/9609580/" target="_blank" rel="noopener">Iams, J D, et al. "The Preterm Prediction Study: Recurrence Risk of Spontaneous Preterm Birth." <i>American Journal of Obstetrics and Gynecology</i>, vol. 178, no. 5, 1998, pp. 1035–40.</a></li></ul>`,
  },
  {
    id: 'prevGestAge',
    name: 'Gestational age at prior birth',
    type: 'slider',
    min: 24,
    max: 42,
    step: 1,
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
    badge: (_v: number, state?: Record<string, number | boolean>) =>
      state?.['prevPTB'] ? 'earlier' : 'neutral',
    badgeLabel: (v: number, state?: Record<string, number | boolean>) =>
      !state?.['prevPTB']
        ? 'n/a'
        : v < 28
          ? 'very early'
          : v < 34
            ? 'early'
            : v < 37
              ? 'late preterm'
              : 'term',
    detail: `<p>The gestational age at a prior preterm birth modifies recurrence risk significantly. A review by Mazaki-Tovi et al. (2007) reports graduated recurrence risks: 3.1× for prior birth at 23–27 weeks, 2.7× at 28–34 weeks, and 2.4× at 35–36 weeks. Mercer et al. (1999) found an overall relative risk of 10.6 for recurrence of spontaneous preterm birth at &lt;28 weeks among women with any prior spontaneous preterm delivery. A prior term birth slightly protects against early recurrence in subsequent pregnancies.</p><ul class="ref"><li><a href="https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3500643/" target="_blank" rel="noopener">Mazaki-Tovi, Shali, et al. "Recurrent Preterm Birth." <i>Seminars in Perinatology</i>, vol. 31, no. 3, 2007, pp. 142–58.</a></li><li><a href="https://pubmed.ncbi.nlm.nih.gov/10561648/" target="_blank" rel="noopener">Mercer, B M, et al. "The Preterm Prediction Study: Effect of Gestational Age and Cause of Preterm Birth on Subsequent Obstetric Outcome." <i>American Journal of Obstetrics and Gynecology</i>, vol. 181, no. 5, 1999, pp. 1216–21.</a></li><li><a href="https://pubmed.ncbi.nlm.nih.gov/9609580/" target="_blank" rel="noopener">Iams, J D, et al. "The Preterm Prediction Study: Recurrence Risk of Spontaneous Preterm Birth." <i>American Journal of Obstetrics and Gynecology</i>, vol. 178, no. 5, 1998, pp. 1035–40.</a></li></ul>`,
  },
  {
    id: 'maternalAge',
    name: 'Maternal age',
    type: 'slider',
    min: 18,
    max: 45,
    step: 1,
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
    sdShiftFn: (v: number) => (v >= 35 ? 0.5 : 0),
    badge: (v: number) => (v < 18 || v > 35 ? 'earlier' : 'neutral'),
    badgeLabel: (v: number) => (v >= 40 ? 'AMA ≥40' : v >= 35 ? 'AMA' : v < 18 ? 'teen' : 'normal'),
    detail: `<p>Advanced maternal age (AMA, ≥35 years) is associated with a modest increase in preterm birth risk due to higher rates of hypertension, diabetes, placental dysfunction, and multiple gestations. A large cohort study (n=165,282, Fuchs et al. 2018) found a U-shaped relationship, with ages 30–34 at lowest risk, and ≥40 at significantly elevated risk. Conversely, teenage pregnancies (&lt;18) also carry elevated preterm risk due to socioeconomic and nutritional factors.</p><ul class="ref"><li><a href="https://pubmed.ncbi.nlm.nih.gov/25366100/" target="_blank" rel="noopener">Cavazos-Rehg, Patricia A, et al. "Maternal Age and Risk of Labor and Delivery Complications." <i>Maternal and Child Health Journal</i>, vol. 19, no. 6, 2015, pp. 1202–11.</a></li><li><a href="https://pubmed.ncbi.nlm.nih.gov/29385154/" target="_blank" rel="noopener">Fuchs, Florent, et al. "Effect of Maternal Age on the Risk of Preterm Birth: A Large Cohort Study." <i>PLoS One</i>, vol. 13, no. 1, 2018, p. e0191002.</a></li><li><a href="https://pubmed.ncbi.nlm.nih.gov/31337350/" target="_blank" rel="noopener">Londero, Ambrogio P, et al. "Maternal Age and the Risk of Adverse Pregnancy Outcomes: A Retrospective Cohort Study." <i>BMC Pregnancy Childbirth</i>, vol. 19, no. 1, 2019, p. 261.</a></li></ul>`,
  },
  {
    id: 'smoking',
    name: 'Smoking during pregnancy',
    type: 'toggle',
    default: false,
    meanShiftFn: (v: boolean) => (v ? -2.5 : 0),
    sdShiftFn: (v: boolean) => (v ? 1.5 : 0),
    badge: (v: boolean) => (v ? 'earlier' : 'neutral'),
    badgeLabel: (v: boolean) => (v ? 'OR ~1.4' : 'none'),
    detail: `<p>Maternal smoking during pregnancy is associated with a dose-dependent increase in preterm birth risk. A large analysis of 25 million U.S. births (Liu et al., PLOS Medicine 2020) found ORs ranging from 1.27 to 1.59 for preterm birth (&lt;37w) depending on dose and timing of exposure. The effect is mediated by placental dysfunction, reduced uteroplacental blood flow, and inflammatory pathways.</p><p>The effect is amplified in women over 35 — smoking in older women is associated with significantly more preterm deliveries and lower mean gestational age compared to younger smokers.</p><ul class="ref"><li><a href="https://pubmed.ncbi.nlm.nih.gov/32810187/" target="_blank" rel="noopener">Liu, Buyun, et al. "Maternal Cigarette Smoking before and during Pregnancy and the Risk of Preterm Birth: A Dose-Response Analysis of 25 Million Mother-Infant Pairs." <i>PLoS Medicine</i>, vol. 17, no. 8, 2020, p. e1003158.</a></li><li><a href="https://pubmed.ncbi.nlm.nih.gov/15203816/" target="_blank" rel="noopener">Cnattingius, Sven. "The Epidemiology of Smoking during Pregnancy: Smoking Prevalence, Maternal Characteristics, and Pregnancy Outcomes." <i>Nicotine &amp; Tobacco Research</i>, vol. 6, Suppl 2, 2004, pp. S125–40.</a></li><li><a href="https://pubmed.ncbi.nlm.nih.gov/3940309/" target="_blank" rel="noopener">Shiono, P H, et al. "Smoking and Drinking During Pregnancy. Their Effects on Preterm Birth." <i>JAMA</i>, vol. 255, no. 1, 1986, pp. 82–84.</a></li></ul>`,
  },
  {
    id: 'gdm',
    name: 'Gestational diabetes (GDM)',
    type: 'toggle',
    default: false,
    meanShiftFn: (v: boolean) => (v ? 1.5 : 0),
    sdShiftFn: (v: boolean) => (v ? -1.5 : 0),
    badge: (v: boolean) => (v ? 'later' : 'neutral'),
    badgeLabel: (v: boolean) => (v ? 'induction ~38w' : 'none'),
    detail: `<p>Gestational diabetes is associated with a bimodal effect on gestational age at delivery. While GDM itself is not a strong driver of spontaneous preterm birth, clinical guidelines often recommend induction of labour at 38–39 weeks in GDM pregnancies to reduce the risk of macrosomia, shoulder dystocia, and stillbirth. This reduces the probability of very preterm birth but concentrates delivery probability around 38–40 weeks. GDM with poor glycaemic control increases the risk of earlier induction.</p><p>This model assumes well-controlled GDM with planned induction. Poorly controlled or insulin-requiring GDM may carry additional spontaneous preterm risk not captured here.</p><ul class="ref"><li><a href="https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4934937/" target="_blank" rel="noopener">Berger, Howard, and Nir Melamed. "Timing of Delivery in Women with Diabetes in Pregnancy." <i>Obstetric Medicine</i>, vol. 7, no. 1, 2014, pp. 8–16.</a></li><li><a href="https://pubmed.ncbi.nlm.nih.gov/15951574/" target="_blank" rel="noopener">Crowther, Caroline A, et al. "Effect of Treatment of Gestational Diabetes Mellitus on Pregnancy Outcomes." <i>The New England Journal of Medicine</i>, vol. 352, no. 24, 2005, pp. 2477–86.</a></li><li>ACOG Practice Bulletin No. 190</li></ul>`,
  },
  {
    id: 'progesterone',
    name: 'Vaginal progesterone treatment',
    type: 'toggle',
    default: false,
    meanShiftFn: (v: boolean, state: Record<string, number | boolean>) => {
      if (!v) return 0;
      const cl = state['cervixLength'] as number;
      const week = (state['cervixMeasureWeek'] as number) ?? 22;
      const ref = cervixRef(week);
      return cl < ref - 10 ? 3 : 0;
    },
    sdShiftFn: (v: boolean, state: Record<string, number | boolean>) => {
      if (!v) return 0;
      const cl = state['cervixLength'] as number;
      const week = (state['cervixMeasureWeek'] as number) ?? 22;
      const ref = cervixRef(week);
      return cl < ref - 10 ? -1 : 0;
    },
    badge: (v: boolean, state?: Record<string, number | boolean>) => {
      if (!v) return 'neutral';
      const cl = (state?.['cervixLength'] as number) ?? 35;
      const week = (state?.['cervixMeasureWeek'] as number) ?? 22;
      const ref = cervixRef(week);
      return cl < ref - 10 ? 'later' : 'neutral';
    },
    badgeLabel: (v: boolean, state?: Record<string, number | boolean>) => {
      if (!v) return 'not used';
      const cl = (state?.['cervixLength'] as number) ?? 35;
      const week = (state?.['cervixMeasureWeek'] as number) ?? 22;
      const ref = cervixRef(week);
      return cl < ref - 10 ? 'RR ~0.6 PTB' : 'no effect';
    },
    note: (v: any, state: Record<string, number | boolean>) => {
      if (!v) return null;
      const cl = state['cervixLength'] as number;
      const week = (state['cervixMeasureWeek'] as number) ?? 22;
      const ref = cervixRef(week);
      return cl >= ref - 10 ? 'progesteroneNoEffect' : null;
    },
    detail: `<p>Vaginal progesterone in women with a short cervix (≤25 mm) significantly reduces spontaneous preterm birth. The Romero et al. (2012) individual-patient-data meta-analysis found a reduction in PTB &lt;33 weeks (RR 0.58, 95% CI 0.42–0.80). The Hassan et al. (2011) RCT found a reduction in PTB &lt;35 weeks (RR 0.62) in women with CL 10–20 mm. Effect is greatest in women with CL ≤15 mm.</p><p>In this model, the progesterone effect is only applied when cervical length is short (below the reference minus 10 mm, i.e. &lt;25 mm at the default 22-week measurement). There is no evidence that progesterone delays delivery in women with normal cervical length.</p><ul class="ref"><li><a href="https://pubmed.ncbi.nlm.nih.gov/22284156/" target="_blank" rel="noopener">Romero, Roberto, et al. "Vaginal Progesterone in Women with an Asymptomatic Sonographic Short Cervix in the Midtrimester Decreases Preterm Delivery and Neonatal Morbidity: A Systematic Review and Metaanalysis of Individual Patient Data." <i>American Journal of Obstetrics and Gynecology</i>, vol. 206, no. 2, 2012, pp. 124.e1–19.</a></li><li><a href="https://pubmed.ncbi.nlm.nih.gov/21472815/" target="_blank" rel="noopener">Hassan, S S, et al. "Vaginal Progesterone Reduces the Rate of Preterm Birth in Women with a Sonographic Short Cervix." <i>Ultrasound in Obstetrics &amp; Gynecology</i>, vol. 38, no. 1, 2011, pp. 18–31.</a></li><li>RANZCOG C-Obs 27 (2018)</li></ul>`,
  },
  {
    id: 'stressLevel',
    name: 'High psychosocial stress',
    type: 'toggle',
    default: false,
    meanShiftFn: (v: boolean) => (v ? -1.5 : 0),
    sdShiftFn: (v: boolean) => (v ? 1 : 0),
    badge: (v: boolean) => (v ? 'earlier' : 'neutral'),
    badgeLabel: (v: boolean) => (v ? 'OR ~1.3' : 'not elevated'),
    detail: `<p>Chronic psychosocial stress activates the hypothalamic-pituitary-adrenal (HPA) axis, elevating cortisol and CRH — the same hormonal cascade that triggers the onset of labour. Meta-analyses consistently link high perceived stress, anxiety, and depression to a 30–50% increase in preterm birth risk (OR ~1.3–1.5). Acute stressors such as intimate partner violence carry even higher risk.</p><p>Stress is also synergistic with other factors: the combination of high stress + short cervix + prior PTB substantially amplifies risk.</p><ul class="ref"><li><a href="https://pubmed.ncbi.nlm.nih.gov/12505886/" target="_blank" rel="noopener">Dole, N, et al. "Maternal Stress and Preterm Birth." <i>American Journal of Epidemiology</i>, vol. 157, no. 1, 2003, pp. 14–24.</a></li><li><a href="https://pubmed.ncbi.nlm.nih.gov/11573837/" target="_blank" rel="noopener">Wadhwa, P D, et al. "Stress and Preterm Birth: Neuroendocrine, Immune/Inflammatory, and Vascular Mechanisms." <i>Maternal and Child Health Journal</i>, vol. 5, no. 2, 2001, pp. 119–25.</a></li><li><a href="https://pubmed.ncbi.nlm.nih.gov/24216160/" target="_blank" rel="noopener">Shapiro, Gabriel D, et al. "Psychosocial Stress in Pregnancy and Preterm Birth: Associations and Mechanisms." <i>Journal of Perinatal Medicine</i>, vol. 41, no. 6, 2013, pp. 631–45.</a></li></ul>`,
  },
  // ── New factors (appended for URL backward-compatibility) ──
  {
    id: 'bmi',
    name: 'Pre-pregnancy BMI',
    type: 'slider',
    min: 16,
    max: 45,
    step: 1,
    default: 23,
    labels: ['16', '45'],
    displayFn: (v: number) => `${v}`,
    meanShiftFn: (v: number) => {
      if (v < 18.5) return -1;
      if (v < 25) return 0;
      if (v < 30) return 1;
      if (v < 35) return 1.5;
      return 2.5;
    },
    sdShiftFn: (v: number) => (v >= 35 ? 1 : v >= 30 ? 0.5 : 0),
    badge: (v: number) => (v >= 30 ? 'later' : v < 18.5 ? 'earlier' : 'neutral'),
    badgeLabel: (v: number) =>
      v < 18.5 ? 'underweight' : v < 25 ? 'normal' : v < 30 ? 'overweight' : 'obese',
    detail: `<p>Pre-pregnancy BMI is a significant predictor of gestational age at delivery. A large Swedish registry study (n=186,087 primiparous women) found that obese women had significantly longer mean gestational age and a 39–66% increased risk of post-term pregnancy (≥42 weeks). Underweight women (BMI &lt;18.5) have a modestly elevated risk of preterm birth.</p><p>At very high BMI (class II–III, ≥35), competing risks emerge: while obesity itself prolongs gestation, associated comorbidities (preeclampsia, GDM) increase the rate of medically indicated preterm delivery, widening the distribution.</p><ul class="ref"><li><a href="https://pubmed.ncbi.nlm.nih.gov/18410655/" target="_blank" rel="noopener">Denison, F C, et al. "Maternal Obesity, Length of Gestation, Risk of Postdates Pregnancy and Spontaneous Onset of Labour at Term." <i>BMC Pregnancy and Childbirth</i>, vol. 8, 2008, p. 27.</a></li></ul>`,
  },
  {
    id: 'fetalSex',
    name: 'Fetal sex',
    type: 'slider',
    min: 0,
    max: 2,
    step: 1,
    default: 0,
    labels: ['Unknown', 'Female', 'Male'],
    displayFn: (v: number) => ['Unknown', 'Female', 'Male'][Math.round(v)] || 'Unknown',
    meanShiftFn: (v: number) => (v === 2 ? 0.4 : v === 1 ? -0.4 : 0),
    sdShiftFn: () => 0,
    badge: (v: number) => (v === 2 ? 'later' : v === 1 ? 'earlier' : 'neutral'),
    badgeLabel: (v: number) =>
      v === 0 ? 'unknown' : v === 1 ? '♀ ~0.4d earlier' : '♂ ~0.4d later',
    detail: `<p>Male fetal sex is associated with slightly longer gestation. A Swedish study of 656,423 singleton deliveries found mean gestational age of 280.6 days for males vs 279.8 days for females — a 0.8-day difference. The effect amplifies post-term: by 43 weeks, there are 1.5 male deliveries for every female delivery.</p><ul class="ref"><li><a href="https://pubmed.ncbi.nlm.nih.gov/12389008/" target="_blank" rel="noopener">Divon, M Y, et al. "Male Gender Predisposes to Prolongation of Pregnancy." <i>American Journal of Obstetrics and Gynecology</i>, vol. 187, no. 4, 2002, pp. 1081–83.</a></li></ul>`,
  },
  {
    id: 'cervixMeasureWeek',
    name: 'Week of cervix measurement',
    type: 'slider',
    min: 16,
    max: 32,
    step: 1,
    default: 22,
    labels: ['16w', '32w'],
    unit: 'w',
    displayFn: (v: number) => `${v}w`,
    meanShiftFn: () => 0,
    sdShiftFn: () => 0,
    badge: () => 'neutral',
    badgeLabel: (v: number) => `ref ${Math.round(cervixRef(v))} mm`,
    detail: `<p>The clinical significance of cervical length depends on when it was measured. Normal cervical length decreases throughout pregnancy: approximately 38 mm at 16 weeks, 35 mm at 20–24 weeks, and 30 mm at 28 weeks. The standard screening window is 18–24 weeks, and the 25 mm clinical threshold (ACOG, RANZCOG) is calibrated for measurements in this range.</p><p>This slider adjusts the reference point used by the cervical length factor above. A cervix of 25 mm at 16 weeks is more concerning than the same measurement at 28 weeks. The predictive value of cervical length also diminishes with later measurement.</p><ul class="ref"><li><a href="https://pubmed.ncbi.nlm.nih.gov/8569824/" target="_blank" rel="noopener">Iams, J D, et al. "The Length of the Cervix and the Risk of Spontaneous Premature Delivery." <i>The New England Journal of Medicine</i>, vol. 334, no. 9, 1996, pp. 567–72.</a></li></ul>`,
  },
];

export interface FactorGroup {
  id: string;
  name: string;
  factorIds: string[];
}

export const FACTOR_GROUPS: FactorGroup[] = [
  { id: 'history', name: 'Pregnancy history', factorIds: ['parity', 'prevPTB', 'prevGestAge'] },
  {
    id: 'cervix',
    name: 'Cervical assessment',
    factorIds: ['cervixLength', 'cervixMeasureWeek', 'progesterone'],
  },
  { id: 'maternal', name: 'Mother & baby', factorIds: ['maternalAge', 'bmi', 'fetalSex'] },
  { id: 'lifestyle', name: 'Lifestyle & medical', factorIds: ['smoking', 'gdm', 'stressLevel'] },
];

@Injectable({
  providedIn: 'root',
})
export class Factors {
  readonly factors = FACTORS;
  readonly groups = FACTOR_GROUPS;
}
