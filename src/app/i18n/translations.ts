export interface WellbeingLink {
  href: string;
  text: string;
}

export interface BadgeLabels {
  baseline: string;
  earlier: string;
  highRisk: string;
  short: string;
  belowAvg: string;
  normal: string;
  risk25: string;
  noHistory: string;
  na: string;
  veryEarly: string;
  early: string;
  latePreterm: string;
  term: string;
  ama40: string;
  ama: string;
  teen: string;
  or14: string;
  none: string;
  induction38w: string;
  rr062: string;
  notUsed: string;
  or13: string;
  notElevated: string;
}

export interface FactorNames {
  parity: string;
  cervixLength: string;
  prevPTB: string;
  prevGestAge: string;
  maternalAge: string;
  smoking: string;
  gdm: string;
  progesterone: string;
  stressLevel: string;
}

export interface Translations {
  subtitle: string;
  heading: string;
  headerNote: string;
  dueDate: string;
  emptyHeading: string;
  emptyHint: string;
  estDueDate: string;
  disclaimer: string;
  clinicalFactors: string;
  sliderHint: string;
  resetTitle: string;
  panelShow: string;
  panelHide: string;
  peakDay: string;
  expectedDay: string;
  window50: string;
  shiftBaseline: string;
  baseDist: string;
  stillPregnant: string;
  cutoffHintOff: string;
  cutoffHintOn: string;
  cutoffHintOffAlt: string;
  passed: string;
  today: string;
  dueDateLegend: string;
  howCalcWorks: string;
  explainerIntro: string;
  step1: string;
  step2: string;
  step3: string;
  step4: string;
  step5: string;
  explainerNote: string;
  shareView: string;
  linkCopied: string;
  wellbeingReminder: string;
  wellbeingResources: string;
  disclaimerFull: string;
  monthNames: string[];
  dayNames: string[];
  weekdaysShort: string[];
  dueDate40w: string;
  cutoffDay: string;
  alreadyPassed: string;
  probability: string;
  clickSetCutoff: string;
  yes: string;
  no: string;
  evidenceRef: string;
  factorNames: FactorNames;
  badgeLabels: BadgeLabels;
  sliderLabels: { parity: string[] };
  displayFns: { parity: string[] };
  wellbeingLinks: WellbeingLink[];
  pageTitle: string;
  weekLabel: string;
}

export const TRANSLATIONS: Record<string, Translations> = {
  en: {
    subtitle: 'Estimated Birth Window',
    heading: 'When will she <em>arrive</em>?',
    headerNote: 'Adjust the due date and clinical factors to personalise the probability distribution.',
    dueDate: 'Due date',
    emptyHeading: 'When is your <em>due date</em>?',
    emptyHint: 'Enter your estimated due date to see a personalised birth probability calendar.',
    estDueDate: 'Estimated due date',
    disclaimer: 'Statistical visualisation only \u2014 not medical advice.',
    clinicalFactors: 'Clinical Factors',
    sliderHint: 'Each slider updates the calendar live',
    resetTitle: 'Reset to defaults',
    panelShow: 'Show \u25BE',
    panelHide: 'Hide \u25B4',
    peakDay: 'Peak day',
    expectedDay: 'Expected day',
    window50: '50% window',
    shiftBaseline: 'Shift vs baseline',
    baseDist: 'Base distribution',
    stillPregnant: 'Still pregnant as of',
    cutoffHintOff: 'Toggle on to zero out past days and redistribute probability. Click any day to change the cutoff.',
    cutoffHintOn: 'Zeroed through end of {date}. Click any day to change.',
    cutoffHintOffAlt: 'Toggle on to recalculate given she hasn\'t given birth yet.',
    passed: 'Passed',
    today: 'Today',
    dueDateLegend: 'Due date',
    howCalcWorks: 'How the calculation works',
    explainerIntro: 'The calendar models the probability that birth occurs on each specific day, using a <strong>modified asymmetric Gaussian distribution</strong> centred on your due date \u2014 then adjusting it based on the clinical factors you configure.',
    step1: '<strong>Baseline curve.</strong> A bell curve is centred 3 days before the EDD (reflecting that spontaneous labour rarely waits for the exact due date). The left tail (early birth) is intentionally wider than the right \u2014 preterm risk is asymmetric. Hard cutoffs are applied below 37w and beyond 41w\u00a06d.',
    step2: '<strong>Factor shifts.</strong> Each clinical factor contributes a <em>mean shift</em> (moving the peak earlier or later) and a <em>spread shift</em> (widening or narrowing the curve). These are summed across all active factors and applied to the baseline.',
    step3: '<strong>Taper after 41w.</strong> Probability decays exponentially beyond 41w\u00a00d to reflect the increasing clinical likelihood of induction as post-dates risk rises.',
    step4: '<strong>Normalisation.</strong> All per-day values are scaled so that the total probability across the entire birth window sums to 100%.',
    step5: '<strong>Conditional mode.</strong> When "Still pregnant as of" is active, any day on or before the cutoff is zeroed out, and the remaining probabilities are renormalised \u2014 a simple application of Bayes\' theorem.',
    explainerNote: 'Factor magnitudes are calibrated to published odds ratios and mean gestational age shifts from peer-reviewed studies (cited in each factor\'s detail panel). The model is a deliberate simplification \u2014 it captures the direction and rough magnitude of each risk factor, but does not model interaction effects between factors, and should not be used as a clinical tool.',
    shareView: 'Share this view',
    linkCopied: 'Link copied!',
    wellbeingReminder: '<strong>A gentle reminder</strong> \u2014 this is a statistical picture, not a prediction. Most babies arrive in their own time, and there is no "right" day. Please don\'t use this tool to set expectations, and try not to feel pressure or disappointment if things unfold differently. The waiting is hard, and that\'s completely normal.',
    wellbeingResources: 'If the uncertainty feels overwhelming, these resources may help:',
    disclaimerFull: 'Statistical visualisation only \u2014 not medical advice. Always follow the guidance of your midwife or OB/GYN.',
    monthNames: ['January','February','March','April','May','June','July','August','September','October','November','December'],
    dayNames: ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],
    weekdaysShort: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
    dueDate40w: '40w 0d \u2014 Due Date \u2726',
    cutoffDay: 'Cutoff day',
    alreadyPassed: 'Already passed',
    probability: 'probability',
    clickSetCutoff: 'Click to set cutoff',
    yes: 'Yes',
    no: 'No',
    evidenceRef: 'Evidence & references',
    factorNames: {
      parity: 'Pregnancy number',
      cervixLength: 'Cervical length',
      prevPTB: 'Prior preterm birth (<37w)',
      prevGestAge: 'Gestational age at prior birth',
      maternalAge: 'Maternal age',
      smoking: 'Smoking during pregnancy',
      gdm: 'Gestational diabetes (GDM)',
      progesterone: 'Vaginal progesterone treatment',
      stressLevel: 'High psychosocial stress',
    },
    badgeLabels: {
      baseline: 'baseline', earlier: '~{n}d earlier',
      highRisk: 'high risk', short: 'short', belowAvg: 'below avg', normal: 'normal',
      risk25: '2.5\u00d7 risk', noHistory: 'no history',
      na: 'n/a', veryEarly: 'very early', early: 'early', latePreterm: 'late preterm', term: 'term',
      ama40: 'AMA \u226540', ama: 'AMA', teen: 'teen',
      or14: 'OR ~1.4', none: 'none',
      induction38w: 'induction ~38w',
      rr062: 'RR 0.62 PTB', notUsed: 'not used',
      or13: 'OR ~1.3', notElevated: 'not elevated',
    },
    sliderLabels: { parity: ['1st','2nd','3rd','4+'] },
    displayFns: { parity: ['1st','2nd','3rd','4th+'] },
    wellbeingLinks: [
      { href: 'https://www.nct.org.uk/pregnancy/worries-and-discomforts/common-concerns/overdue-baby-feelings-and-emotions', text: 'NCT \u2014 Coping emotionally when you go overdue' },
      { href: 'https://www.pregnancybirthbaby.org.au/mental-health-in-late-pregnancy', text: 'Pregnancy Birth & Baby \u2014 Mental health in late pregnancy' },
      { href: 'https://www.mind.org.uk/information-support/tips-for-everyday-living/mindfulness/mindfulness-exercises-tips/', text: 'Mind \u2014 Mindfulness exercises for anxiety' },
      { href: 'https://www.pandasfoundation.org.uk', text: 'PANDAS Foundation \u2014 Perinatal mental health support' },
    ],
    pageTitle: 'Birth Probability Calendar',
    weekLabel: 'w',
  },
  hr: {
    subtitle: 'Procijenjeni Termin Poroda',
    heading: 'Kada \u0107e <em>sti\u0107i</em>?',
    headerNote: 'Prilagodite termin poroda i klini\u010dke \u010dimbenike kako biste personalizirali distribuciju vjerojatnosti.',
    dueDate: 'Termin poroda',
    emptyHeading: 'Kada vam je <em>termin poroda</em>?',
    emptyHint: 'Unesite procijenjeni termin poroda za prikaz personaliziranog kalendara vjerojatnosti poroda.',
    estDueDate: 'Procijenjeni termin poroda',
    disclaimer: 'Samo statisti\u010dka vizualizacija \u2014 nije medicinski savjet.',
    clinicalFactors: 'Klini\u010dki \u010cimbenici',
    sliderHint: 'Svaki kliza\u010d a\u017eurira kalendar u\u017eivo',
    resetTitle: 'Vrati na zadano',
    panelShow: 'Prika\u017ei \u25BE',
    panelHide: 'Sakrij \u25B4',
    peakDay: 'Najvjerojatniji dan',
    expectedDay: 'O\u010dekivani dan',
    window50: '50% prozor',
    shiftBaseline: 'Pomak od baznog',
    baseDist: 'Bazna distribucija',
    stillPregnant: 'Jo\u0161 trudna od',
    cutoffHintOff: 'Uklju\u010dite za nuliranje pro\u0161lih dana i preraspodjelu vjerojatnosti. Kliknite bilo koji dan za promjenu.',
    cutoffHintOn: 'Nulirano do kraja {date}. Kliknite bilo koji dan za promjenu.',
    cutoffHintOffAlt: 'Uklju\u010dite za ponovni izra\u010dun s obzirom da jo\u0161 nije rodila.',
    passed: 'Pro\u0161lo',
    today: 'Danas',
    dueDateLegend: 'Termin poroda',
    howCalcWorks: 'Kako izra\u010dun funkcionira',
    explainerIntro: 'Kalendar modelira vjerojatnost da se porod dogodi odre\u0111enog dana, koriste\u0107i <strong>modificiranu asimetri\u010dnu Gaussovu distribuciju</strong> centriranu na va\u0161 termin poroda \u2014 zatim je prilago\u0111ava na temelju klini\u010dkih \u010dimbenika koje konfigurirate.',
    step1: '<strong>Bazna krivulja.</strong> Zvonolika krivulja centrirana je 3 dana prije termina (jer spontani porod rijetko \u010deka to\u010dan termin). Lijevi rep (rani porod) namjerno je \u0161iri od desnog \u2014 rizik prijevremenog poroda je asimetri\u010dan. \u010cvrsti limiti primijenjeni su ispod 37. i iznad 41. tjedna i\u00a06\u00a0dana.',
    step2: '<strong>Pomaci \u010dimbenika.</strong> Svaki klini\u010dki \u010dimbenik doprinosi <em>pomaku srednje vrijednosti</em> (pomicanje vrha ranije ili kasnije) i <em>pomaku \u0161irine</em> (\u0161irenje ili su\u017eavanje krivulje). Ovi se zbrajaju preko svih aktivnih \u010dimbenika i primjenjuju na baznu krivulju.',
    step3: '<strong>Smanjenje nakon 41. tj.</strong> Vjerojatnost eksponencijalno opada nakon 41.\u00a0tj.\u00a00\u00a0d kako bi odrazila rastu\u0107u klini\u010dku vjerojatnost indukcije poroda.',
    step4: '<strong>Normalizacija.</strong> Sve dnevne vrijednosti skalirane su tako da ukupna vjerojatnost kroz cijeli prozor poroda iznosi 100%.',
    step5: '<strong>Uvjetni na\u010din.</strong> Kada je "Jo\u0161 trudna od" aktivno, svi dani do grani\u010dne to\u010dke se nuliraju, a preostale vjerojatnosti se renormaliziraju \u2014 jednostavna primjena Bayesovog teorema.',
    explainerNote: 'Veli\u010dine \u010dimbenika kalibrirane su prema objavljenim omjerima izgleda i pomacima srednje gestacijske dobi iz recenziranih studija (citirane u detaljnom panelu svakog \u010dimbenika). Model je namjerno pojednostavljen \u2014 obuhva\u0107a smjer i grubu veli\u010dinu svakog \u010dimbenika rizika, ali ne modelira interakcijske efekte izme\u0111u \u010dimbenika i ne smije se koristiti kao klini\u010dki alat.',
    shareView: 'Podijeli ovaj prikaz',
    linkCopied: 'Link kopiran!',
    wellbeingReminder: '<strong>Nje\u017ean podsjetnik</strong> \u2014 ovo je statisti\u010dka slika, ne predvi\u0111anje. Ve\u0107ina beba dolazi u svoje vrijeme i ne postoji "pravi" dan. Molimo ne koristite ovaj alat za postavljanje o\u010dekivanja i poku\u0161ajte ne osje\u0107ati pritisak ili razo\u010daranje ako se stvari odvijaju druga\u010dije. \u010cekanje je te\u0161ko, i to je potpuno normalno.',
    wellbeingResources: 'Ako vas neizvjesnost previ\u0161e optere\u0107uje, ovi resursi mogu pomo\u0107i:',
    disclaimerFull: 'Samo statisti\u010dka vizualizacija \u2014 nije medicinski savjet. Uvijek slijedite smjernice svoje primalje ili ginekologa.',
    monthNames: ['Sije\u010danj','Velja\u010da','O\u017eujak','Travanj','Svibanj','Lipanj','Srpanj','Kolovoz','Rujan','Listopad','Studeni','Prosinac'],
    dayNames: ['Nedjelja','Ponedjeljak','Utorak','Srijeda','\u010cetvrtak','Petak','Subota'],
    weekdaysShort: ['Pon','Uto','Sri','\u010cet','Pet','Sub','Ned'],
    dueDate40w: '40tj 0d \u2014 Termin \u2726',
    cutoffDay: 'Grani\u010dni dan',
    alreadyPassed: 'Ve\u0107 pro\u0161lo',
    probability: 'vjerojatnost',
    clickSetCutoff: 'Kliknite za postavljanje granice',
    yes: 'Da',
    no: 'Ne',
    evidenceRef: 'Dokazi i reference',
    factorNames: {
      parity: 'Broj trudno\u0107e',
      cervixLength: 'Duljina cerviksa',
      prevPTB: 'Prethodni prijevremeni porod (<37tj)',
      prevGestAge: 'Gestacijska dob prethodnog poroda',
      maternalAge: 'Dob majke',
      smoking: 'Pu\u0161enje tijekom trudno\u0107e',
      gdm: 'Gestacijski dijabetes (GDM)',
      progesterone: 'Vaginalni progesteron',
      stressLevel: 'Visoki psihosocijalni stres',
    },
    badgeLabels: {
      baseline: 'bazno', earlier: '~{n}d ranije',
      highRisk: 'visoki rizik', short: 'kratki', belowAvg: 'ispod prosjeka', normal: 'normalno',
      risk25: '2.5\u00d7 rizik', noHistory: 'bez povijesti',
      na: 'n/p', veryEarly: 'vrlo rano', early: 'rano', latePreterm: 'kasni prematurni', term: 'termin',
      ama40: 'AMA \u226540', ama: 'AMA', teen: 'tinejd\u017eer',
      or14: 'OR ~1.4', none: 'ni\u0161ta',
      induction38w: 'indukcija ~38tj',
      rr062: 'RR 0.62 PTB', notUsed: 'ne koristi se',
      or13: 'OR ~1.3', notElevated: 'nije povi\u0161eno',
    },
    sliderLabels: { parity: ['1.','2.','3.','4.+'] },
    displayFns: { parity: ['1.','2.','3.','4.+'] },
    wellbeingLinks: [
      { href: 'https://www.nct.org.uk/pregnancy/worries-and-discomforts/common-concerns/overdue-baby-feelings-and-emotions', text: 'NCT \u2014 Emocionalno suo\u010davanje s prekora\u010denjem termina' },
      { href: 'https://www.pregnancybirthbaby.org.au/mental-health-in-late-pregnancy', text: 'Mentalno zdravlje u kasnoj trudno\u0107i' },
      { href: 'https://www.mind.org.uk/information-support/tips-for-everyday-living/mindfulness/mindfulness-exercises-tips/', text: 'Mind \u2014 Vje\u017ebe svjesnosti za anksioznost' },
      { href: 'https://www.pandasfoundation.org.uk', text: 'PANDAS Foundation \u2014 Podr\u0161ka za perinatalno mentalno zdravlje' },
    ],
    pageTitle: 'Kalendar Vjerojatnosti Poroda',
    weekLabel: 'tj',
  },
  sr: {
    subtitle: 'Procenjeni Termin Poro\u0111aja',
    heading: 'Kada \u0107e <em>sti\u0107i</em>?',
    headerNote: 'Prilagodite termin poro\u0111aja i klini\u010dke faktore kako biste personalizovali distribuciju verovatno\u0107e.',
    dueDate: 'Termin poro\u0111aja',
    emptyHeading: 'Kada vam je <em>termin poro\u0111aja</em>?',
    emptyHint: 'Unesite procenjeni termin poro\u0111aja za prikaz personalizovanog kalendara verovatno\u0107e poro\u0111aja.',
    estDueDate: 'Procenjeni termin poro\u0111aja',
    disclaimer: 'Samo statisti\u010dka vizualizacija \u2014 nije medicinski savet.',
    clinicalFactors: 'Klini\u010dki Faktori',
    sliderHint: 'Svaki kliza\u010d a\u017eurira kalendar u\u017eivo',
    resetTitle: 'Vrati na podrazumevano',
    panelShow: 'Prika\u017ei \u25BE',
    panelHide: 'Sakrij \u25B4',
    peakDay: 'Najverovatniji dan',
    expectedDay: 'O\u010dekivani dan',
    window50: '50% prozor',
    shiftBaseline: 'Pomak od baznog',
    baseDist: 'Bazna distribucija',
    stillPregnant: 'Jo\u0161 trudna od',
    cutoffHintOff: 'Uklju\u010dite za nuliranje pro\u0161lih dana i preraspodelu verovatno\u0107e. Kliknite bilo koji dan za promenu.',
    cutoffHintOn: 'Nulirano do kraja {date}. Kliknite bilo koji dan za promenu.',
    cutoffHintOffAlt: 'Uklju\u010dite za ponovni prora\u010dun s obzirom da jo\u0161 nije rodila.',
    passed: 'Pro\u0161lo',
    today: 'Danas',
    dueDateLegend: 'Termin poro\u0111aja',
    howCalcWorks: 'Kako prora\u010dun funkcioni\u0161e',
    explainerIntro: 'Kalendar modelira verovatno\u0107u da se poro\u0111aj dogodi odre\u0111enog dana, koriste\u0107i <strong>modifikovanu asimetri\u010dnu Gausovu distribuciju</strong> centriranu na va\u0161 termin poro\u0111aja \u2014 zatim je prilago\u0111ava na osnovu klini\u010dkih faktora koje konfiguri\u0161ete.',
    step1: '<strong>Bazna kriva.</strong> Zvonolika kriva centrirana je 3 dana pre termina (jer spontani poro\u0111aj retko \u010deka ta\u010dan termin). Levi rep (rani poro\u0111aj) namerno je \u0161iri od desnog \u2014 rizik prevremenog poro\u0111aja je asimetri\u010dan. \u010cvrsti limiti primenjeni su ispod 37. i iznad 41. nedelje i\u00a06\u00a0dana.',
    step2: '<strong>Pomaci faktora.</strong> Svaki klini\u010dki faktor doprinosi <em>pomaku srednje vrednosti</em> (pomeranje vrha ranije ili kasnije) i <em>pomaku \u0161irine</em> (\u0161irenje ili su\u017eavanje krive). Ovi se sabiraju preko svih aktivnih faktora i primenjuju na baznu krivu.',
    step3: '<strong>Smanjenje posle 41. ned.</strong> Verovatno\u0107a eksponencijalno opada posle 41.\u00a0ned.\u00a00\u00a0d kako bi odrazila rastu\u0107u klini\u010dku verovatno\u0107u indukcije poro\u0111aja.',
    step4: '<strong>Normalizacija.</strong> Sve dnevne vrednosti skalirane su tako da ukupna verovatno\u0107a kroz ceo prozor poro\u0111aja iznosi 100%.',
    step5: '<strong>Uslovni re\u017eim.</strong> Kada je "Jo\u0161 trudna od" aktivno, svi dani do grani\u010dne ta\u010dke se nuliraju, a preostale verovatno\u0107e se renormalizuju \u2014 jednostavna primena Bajesove teoreme.',
    explainerNote: 'Veli\u010dine faktora kalibrisane su prema objavljenim odnosima izgleda i pomacima srednje gestacijske dobi iz recenziranih studija (citirane u detaljnom panelu svakog faktora). Model je namerno pojednostavljen \u2014 obuhvata smer i grubu veli\u010dinu svakog faktora rizika, ali ne modelira interakcione efekte izme\u0111u faktora i ne sme se koristiti kao klini\u010dki alat.',
    shareView: 'Podeli ovaj prikaz',
    linkCopied: 'Link kopiran!',
    wellbeingReminder: '<strong>Ne\u017ean podsetnik</strong> \u2014 ovo je statisti\u010dka slika, ne predvi\u0111anje. Ve\u0107ina beba dolazi u svoje vreme i ne postoji "pravi" dan. Molimo ne koristite ovaj alat za postavljanje o\u010dekivanja i poku\u0161ajte da ne ose\u0107ate pritisak ili razo\u010daranje ako se stvari odvijaju druga\u010dije. \u010cekanje je te\u0161ko, i to je potpuno normalno.',
    wellbeingResources: 'Ako vas neizvesnost previ\u0161e optere\u0107uje, ovi resursi mogu pomo\u0107i:',
    disclaimerFull: 'Samo statisti\u010dka vizualizacija \u2014 nije medicinski savet. Uvek sledite smernice svog ginekologa ili aku\u0161era.',
    monthNames: ['Januar','Februar','Mart','April','Maj','Jun','Jul','Avgust','Septembar','Oktobar','Novembar','Decembar'],
    dayNames: ['Nedelja','Ponedeljak','Utorak','Sreda','\u010cetvrtak','Petak','Subota'],
    weekdaysShort: ['Pon','Uto','Sre','\u010cet','Pet','Sub','Ned'],
    dueDate40w: '40n 0d \u2014 Termin \u2726',
    cutoffDay: 'Grani\u010dni dan',
    alreadyPassed: 'Ve\u0107 pro\u0161lo',
    probability: 'verovatno\u0107a',
    clickSetCutoff: 'Kliknite za postavljanje granice',
    yes: 'Da',
    no: 'Ne',
    evidenceRef: 'Dokazi i reference',
    factorNames: {
      parity: 'Broj trudno\u0107e',
      cervixLength: 'Du\u017eina grli\u0107a materice',
      prevPTB: 'Prethodni prevremeni poro\u0111aj (<37n)',
      prevGestAge: 'Gestacijska starost prethodnog poro\u0111aja',
      maternalAge: 'Starost majke',
      smoking: 'Pu\u0161enje tokom trudno\u0107e',
      gdm: 'Gestacijski dijabetes (GDM)',
      progesterone: 'Vaginalni progesteron',
      stressLevel: 'Visoki psihosocijalni stres',
    },
    badgeLabels: {
      baseline: 'bazno', earlier: '~{n}d ranije',
      highRisk: 'visoki rizik', short: 'kratak', belowAvg: 'ispod proseka', normal: 'normalno',
      risk25: '2.5\u00d7 rizik', noHistory: 'bez istorije',
      na: 'n/p', veryEarly: 'vrlo rano', early: 'rano', latePreterm: 'kasni prematurni', term: 'termin',
      ama40: 'AMA \u226540', ama: 'AMA', teen: 'tinejd\u017eer',
      or14: 'OR ~1.4', none: 'ni\u0161ta',
      induction38w: 'indukcija ~38n',
      rr062: 'RR 0.62 PTB', notUsed: 'ne koristi se',
      or13: 'OR ~1.3', notElevated: 'nije povi\u0161eno',
    },
    sliderLabels: { parity: ['1.','2.','3.','4.+'] },
    displayFns: { parity: ['1.','2.','3.','4.+'] },
    wellbeingLinks: [
      { href: 'https://www.nct.org.uk/pregnancy/worries-and-discomforts/common-concerns/overdue-baby-feelings-and-emotions', text: 'NCT \u2014 Emocionalno suo\u010davanje sa prekora\u010denjem termina' },
      { href: 'https://www.pregnancybirthbaby.org.au/mental-health-in-late-pregnancy', text: 'Mentalno zdravlje u kasnoj trudno\u0107i' },
      { href: 'https://www.mind.org.uk/information-support/tips-for-everyday-living/mindfulness/mindfulness-exercises-tips/', text: 'Mind \u2014 Ve\u017ebe svesnosti za anksioznost' },
      { href: 'https://www.pandasfoundation.org.uk', text: 'PANDAS Foundation \u2014 Podr\u0161ka za perinatalno mentalno zdravlje' },
    ],
    pageTitle: 'Kalendar Verovatno\u0107e Poro\u0111aja',
    weekLabel: 'n',
  },
  sl: {
    subtitle: 'Ocenjeni Termin Poroda',
    heading: 'Kdaj bo <em>pri\u0161la</em>?',
    headerNote: 'Prilagodite termin poroda in klini\u010dne dejavnike za personalizacijo porazdelitve verjetnosti.',
    dueDate: 'Termin poroda',
    emptyHeading: 'Kdaj imate <em>termin poroda</em>?',
    emptyHint: 'Vnesite ocenjeni termin poroda za prikaz personaliziranega koledarja verjetnosti poroda.',
    estDueDate: 'Ocenjeni termin poroda',
    disclaimer: 'Samo statisti\u010dna vizualizacija \u2014 ni medicinski nasvet.',
    clinicalFactors: 'Klini\u010dni Dejavniki',
    sliderHint: 'Vsak drsnik posodobi koledar v \u017eivo',
    resetTitle: 'Ponastavi na privzeto',
    panelShow: 'Prika\u017ei \u25BE',
    panelHide: 'Skrij \u25B4',
    peakDay: 'Najverjetnej\u0161i dan',
    expectedDay: 'Pri\u010dakovani dan',
    window50: '50% okno',
    shiftBaseline: 'Premik od baznega',
    baseDist: 'Bazna porazdelitev',
    stillPregnant: '\u0160e nose\u010da od',
    cutoffHintOff: 'Vklju\u010dite za ni\u010dlanje preteklih dni in prerazporeditev verjetnosti. Kliknite kateri koli dan za spremembo.',
    cutoffHintOn: 'Ni\u010dlano do konca {date}. Kliknite kateri koli dan za spremembo.',
    cutoffHintOffAlt: 'Vklju\u010dite za ponovni izra\u010dun glede na to, da \u0161e ni rodila.',
    passed: 'Preteklo',
    today: 'Danes',
    dueDateLegend: 'Termin poroda',
    howCalcWorks: 'Kako izra\u010dun deluje',
    explainerIntro: 'Koledar modelira verjetnost, da se porod zgodi na dolo\u010den dan, z uporabo <strong>modificirane asimetri\u010dne Gaussove porazdelitve</strong>, centrirane na va\u0161 termin poroda \u2014 nato jo prilagodi na podlagi klini\u010dnih dejavnikov, ki jih nastavite.',
    step1: '<strong>Bazna krivulja.</strong> Zvonasta krivulja je centrirana 3 dni pred terminom (ker spontani porod redko \u010daka na natan\u010den termin). Levi rep (zgodnji porod) je namenoma \u0161ir\u0161i od desnega \u2014 tveganje prezgodnjega poroda je asimetri\u010dno. Trde meje so postavljene pod 37. in nad 41. tednom in\u00a06\u00a0dnevi.',
    step2: '<strong>Premiki dejavnikov.</strong> Vsak klini\u010dni dejavnik prispeva <em>premik srednje vrednosti</em> (premik vrha prej ali pozneje) in <em>premik \u0161irine</em> (\u0161irjenje ali zo\u017eanje krivulje). Ti se se\u0161tevajo \u010dez vse aktivne dejavnike in se uporabijo na bazni krivulji.',
    step3: '<strong>Zmanj\u0161anje po 41. ted.</strong> Verjetnost eksponentno upada po 41.\u00a0ted.\u00a00\u00a0d, da odra\u017ea nara\u0161\u010dajo\u010do klini\u010dno verjetnost indukcije poroda.',
    step4: '<strong>Normalizacija.</strong> Vse dnevne vrednosti so skalirane tako, da celotna verjetnost \u010dez celotno okno poroda zna\u0161a 100%.',
    step5: '<strong>Pogojni na\u010din.</strong> Ko je "\u0160e nose\u010da od" aktivno, se vsi dnevi do mejne to\u010dke ni\u010dlajo, preostale verjetnosti pa se renormalizirajo \u2014 preprosta uporaba Bayesovega izreka.',
    explainerNote: 'Velikosti dejavnikov so kalibrirane glede na objavljene razmerja obetov in premike povpre\u010dne gestacijske starosti iz recenziranih \u0161tudij (navedene v podrobnem panelu vsakega dejavnika). Model je namerno poenostavljen \u2014 zajema smer in grobo velikost vsakega dejavnika tveganja, vendar ne modelira interakcijskih u\u010dinkov med dejavniki in se ne sme uporabljati kot klini\u010dno orodje.',
    shareView: 'Deli ta pogled',
    linkCopied: 'Povezava kopirana!',
    wellbeingReminder: '<strong>Ne\u017een opomnik</strong> \u2014 to je statisti\u010dna slika, ne napoved. Ve\u010dina dojen\u010dkov pride ob svojem \u010dasu in ni "pravega" dne. Prosimo, ne uporabljajte tega orodja za postavljanje pri\u010dakovanj in poskusite ne \u010dutiti pritiska ali razo\u010daranja, \u010de se stvari odvijajo druga\u010de. \u010cakanje je te\u017eko, in to je popolnoma normalno.',
    wellbeingResources: '\u010ce vas negotovost preve\u010d obremenjuje, vam lahko pomagajo ti viri:',
    disclaimerFull: 'Samo statisti\u010dna vizualizacija \u2014 ni medicinski nasvet. Vedno sledite navodilom va\u0161e babice ali ginekologa.',
    monthNames: ['Januar','Februar','Marec','April','Maj','Junij','Julij','Avgust','September','Oktober','November','December'],
    dayNames: ['Nedelja','Ponedeljek','Torek','Sreda','\u010cetrtek','Petek','Sobota'],
    weekdaysShort: ['Pon','Tor','Sre','\u010cet','Pet','Sob','Ned'],
    dueDate40w: '40t 0d \u2014 Termin \u2726',
    cutoffDay: 'Mejni dan',
    alreadyPassed: '\u017de preteklo',
    probability: 'verjetnost',
    clickSetCutoff: 'Kliknite za nastavitev meje',
    yes: 'Da',
    no: 'Ne',
    evidenceRef: 'Dokazi in reference',
    factorNames: {
      parity: 'Zaporedna nose\u010dnost',
      cervixLength: 'Dol\u017eina materni\u010dnega vratu',
      prevPTB: 'Predhodni prezgodnji porod (<37t)',
      prevGestAge: 'Gestacijska starost predhodnega poroda',
      maternalAge: 'Starost matere',
      smoking: 'Kajenje med nose\u010dnostjo',
      gdm: 'Gestacijski diabetes (GDM)',
      progesterone: 'Vaginalni progesteron',
      stressLevel: 'Visok psihosocialni stres',
    },
    badgeLabels: {
      baseline: 'bazno', earlier: '~{n}d prej',
      highRisk: 'visoko tveganje', short: 'kratek', belowAvg: 'pod povpre\u010djem', normal: 'normalno',
      risk25: '2.5\u00d7 tveganje', noHistory: 'brez zgodovine',
      na: 'n/r', veryEarly: 'zelo zgodaj', early: 'zgodaj', latePreterm: 'pozno prematurno', term: 'termin',
      ama40: 'AMA \u226540', ama: 'AMA', teen: 'najstnica',
      or14: 'OR ~1.4', none: 'ni\u010d',
      induction38w: 'indukcija ~38t',
      rr062: 'RR 0.62 PTB', notUsed: 'ni v uporabi',
      or13: 'OR ~1.3', notElevated: 'ni povi\u0161eno',
    },
    sliderLabels: { parity: ['1.','2.','3.','4.+'] },
    displayFns: { parity: ['1.','2.','3.','4.+'] },
    wellbeingLinks: [
      { href: 'https://www.nct.org.uk/pregnancy/worries-and-discomforts/common-concerns/overdue-baby-feelings-and-emotions', text: 'NCT \u2014 \u010custveno spopadanje s prekora\u010ditvijo termina' },
      { href: 'https://www.pregnancybirthbaby.org.au/mental-health-in-late-pregnancy', text: 'Du\u0161evno zdravje v pozni nose\u010dnosti' },
      { href: 'https://www.mind.org.uk/information-support/tips-for-everyday-living/mindfulness/mindfulness-exercises-tips/', text: 'Mind \u2014 Vaje \u010due\u010dnosti za anksioznost' },
      { href: 'https://www.pandasfoundation.org.uk', text: 'PANDAS Foundation \u2014 Podpora za perinatalno du\u0161evno zdravje' },
    ],
    pageTitle: 'Koledar Verjetnosti Poroda',
    weekLabel: 't',
  },
};
