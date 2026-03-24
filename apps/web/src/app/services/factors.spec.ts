import { describe, it, expect } from 'vitest';
import { FACTORS, FactorDefinition } from './factors';

function factor(id: string): FactorDefinition {
  return FACTORS.find((f) => f.id === id)!;
}

const defaults: Record<string, number | boolean> = {};
for (const f of FACTORS) {
  defaults[f.id] = f.default;
}

describe('parity', () => {
  const f = factor('parity');

  it('1st pregnancy: no mean shift', () => {
    expect(f.meanShiftFn(1, defaults)).toBe(0);
  });

  it('2nd pregnancy: -3 days mean shift', () => {
    expect(f.meanShiftFn(2, defaults)).toBe(-3);
  });

  it('3rd pregnancy: -4 days mean shift', () => {
    expect(f.meanShiftFn(3, defaults)).toBe(-4);
  });

  it('4+ pregnancy: -4.5 days mean shift', () => {
    expect(f.meanShiftFn(4, defaults)).toBe(-4.5);
  });

  it('1st pregnancy: no SD shift', () => {
    expect(f.sdShiftFn(1, defaults)).toBe(0);
  });

  it('2nd pregnancy: -0.5 SD shift', () => {
    expect(f.sdShiftFn(2, defaults)).toBe(-0.5);
  });

  it('3rd pregnancy: -0.8 SD shift', () => {
    expect(f.sdShiftFn(3, defaults)).toBe(-0.8);
  });

  it('4+ pregnancy: -1 SD shift', () => {
    expect(f.sdShiftFn(4, defaults)).toBe(-1);
  });
});

describe('cervixLength', () => {
  const f = factor('cervixLength');

  it('35mm (reference): no mean shift', () => {
    expect(f.meanShiftFn(35, defaults)).toBe(0);
  });

  it('above reference: no mean shift', () => {
    expect(f.meanShiftFn(45, defaults)).toBe(0);
  });

  it('25mm: shifts earlier by -1.8 days', () => {
    expect(f.meanShiftFn(25, defaults)).toBeCloseTo(-1.8);
  });

  it('10mm: shifts earlier by -4.5 days', () => {
    expect(f.meanShiftFn(10, defaults)).toBeCloseTo(-4.5);
  });

  it('35mm (reference): no SD shift', () => {
    expect(f.sdShiftFn(35, defaults)).toBe(0);
  });

  it('above reference: no SD shift', () => {
    expect(f.sdShiftFn(45, defaults)).toBe(0);
  });

  it('25mm: +0.8 SD shift', () => {
    expect(f.sdShiftFn(25, defaults)).toBeCloseTo(0.8);
  });

  it('10mm: +2.0 SD shift', () => {
    expect(f.sdShiftFn(10, defaults)).toBeCloseTo(2.0);
  });
});

describe('prevPTB', () => {
  const f = factor('prevPTB');

  it('no prior preterm: no mean shift', () => {
    expect(f.meanShiftFn(false, defaults)).toBe(0);
  });

  it('prior preterm: no own shift (delegated to prevGestAge)', () => {
    expect(f.meanShiftFn(true, defaults)).toBe(0);
  });

  it('no prior preterm: no SD shift', () => {
    expect(f.sdShiftFn(false, defaults)).toBe(0);
  });

  it('prior preterm: no own SD shift (delegated to prevGestAge)', () => {
    expect(f.sdShiftFn(true, defaults)).toBe(0);
  });
});

describe('prevGestAge', () => {
  const f = factor('prevGestAge');
  const withPTB = { ...defaults, prevPTB: true };
  const withoutPTB = { ...defaults, prevPTB: false };

  it('no prior preterm: no mean shift regardless of value', () => {
    expect(f.meanShiftFn(28, withoutPTB)).toBe(0);
    expect(f.meanShiftFn(24, withoutPTB)).toBe(0);
  });

  it('with prior preterm, >=37w: -2 days', () => {
    expect(f.meanShiftFn(37, withPTB)).toBe(-2);
    expect(f.meanShiftFn(40, withPTB)).toBe(-2);
    expect(f.meanShiftFn(42, withPTB)).toBe(-2);
  });

  it('with prior preterm, 34-36w: -5 days', () => {
    expect(f.meanShiftFn(34, withPTB)).toBe(-5);
    expect(f.meanShiftFn(36, withPTB)).toBe(-5);
  });

  it('with prior preterm, 28-33w: -7 days', () => {
    expect(f.meanShiftFn(28, withPTB)).toBe(-7);
    expect(f.meanShiftFn(33, withPTB)).toBe(-7);
  });

  it('with prior preterm, <28w: -10 days', () => {
    expect(f.meanShiftFn(24, withPTB)).toBe(-10);
    expect(f.meanShiftFn(27, withPTB)).toBe(-10);
  });

  it('no prior preterm: no SD shift', () => {
    expect(f.sdShiftFn(24, withoutPTB)).toBe(0);
  });

  it('with prior preterm, <34w: +3 SD shift', () => {
    expect(f.sdShiftFn(24, withPTB)).toBe(3);
    expect(f.sdShiftFn(33, withPTB)).toBe(3);
  });

  it('with prior preterm, >=34w: +1.5 SD shift', () => {
    expect(f.sdShiftFn(34, withPTB)).toBe(1.5);
    expect(f.sdShiftFn(40, withPTB)).toBe(1.5);
  });
});

describe('maternalAge', () => {
  const f = factor('maternalAge');

  it('18-34: no mean shift', () => {
    expect(f.meanShiftFn(18, defaults)).toBe(0);
    expect(f.meanShiftFn(28, defaults)).toBe(0);
    expect(f.meanShiftFn(34, defaults)).toBe(0);
  });

  it('35-39: -1 day mean shift', () => {
    expect(f.meanShiftFn(35, defaults)).toBe(-1);
    expect(f.meanShiftFn(39, defaults)).toBe(-1);
  });

  it('>=40: -2 days mean shift', () => {
    expect(f.meanShiftFn(40, defaults)).toBe(-2);
    expect(f.meanShiftFn(45, defaults)).toBe(-2);
  });

  it('>=35: +0.5 SD shift', () => {
    expect(f.sdShiftFn(35, defaults)).toBe(0.5);
    expect(f.sdShiftFn(45, defaults)).toBe(0.5);
  });

  it('<35: no SD shift', () => {
    expect(f.sdShiftFn(34, defaults)).toBe(0);
    expect(f.sdShiftFn(18, defaults)).toBe(0);
  });
});

describe('smoking', () => {
  const f = factor('smoking');

  it('not smoking: no shifts', () => {
    expect(f.meanShiftFn(false, defaults)).toBe(0);
    expect(f.sdShiftFn(false, defaults)).toBe(0);
  });

  it('smoking: -2.5 days mean, +1.5 SD', () => {
    expect(f.meanShiftFn(true, defaults)).toBe(-2.5);
    expect(f.sdShiftFn(true, defaults)).toBe(1.5);
  });
});

describe('gdm', () => {
  const f = factor('gdm');

  it('no GDM: no shifts', () => {
    expect(f.meanShiftFn(false, defaults)).toBe(0);
    expect(f.sdShiftFn(false, defaults)).toBe(0);
  });

  it('GDM: +1.5 days mean, -1.5 SD', () => {
    expect(f.meanShiftFn(true, defaults)).toBe(1.5);
    expect(f.sdShiftFn(true, defaults)).toBe(-1.5);
  });
});

describe('progesterone', () => {
  const f = factor('progesterone');

  it('not used: no shifts', () => {
    expect(f.meanShiftFn(false, defaults)).toBe(0);
    expect(f.sdShiftFn(false, defaults)).toBe(0);
  });

  it('used with normal cervix: no effect (requires short cervix)', () => {
    expect(f.meanShiftFn(true, defaults)).toBe(0);
    expect(f.sdShiftFn(true, defaults)).toBe(0);
  });

  it('used with short cervix: +3 days mean, -1 SD', () => {
    const shortCervix = { ...defaults, cervixLength: 20 };
    expect(f.meanShiftFn(true, shortCervix)).toBe(3);
    expect(f.sdShiftFn(true, shortCervix)).toBe(-1);
  });
});

describe('stressLevel', () => {
  const f = factor('stressLevel');

  it('no stress: no shifts', () => {
    expect(f.meanShiftFn(false, defaults)).toBe(0);
    expect(f.sdShiftFn(false, defaults)).toBe(0);
  });

  it('high stress: -1.5 days mean, +1 SD', () => {
    expect(f.meanShiftFn(true, defaults)).toBe(-1.5);
    expect(f.sdShiftFn(true, defaults)).toBe(1);
  });
});

describe('bmi', () => {
  const f = factor('bmi');

  it('underweight (<18.5): -1 day mean shift', () => {
    expect(f.meanShiftFn(16, defaults)).toBe(-1);
    expect(f.meanShiftFn(18, defaults)).toBe(-1);
  });

  it('normal (18.5-24): no mean shift', () => {
    expect(f.meanShiftFn(19, defaults)).toBe(0);
    expect(f.meanShiftFn(23, defaults)).toBe(0);
    expect(f.meanShiftFn(24, defaults)).toBe(0);
  });

  it('overweight (25-29): +1 day mean shift', () => {
    expect(f.meanShiftFn(25, defaults)).toBe(1);
    expect(f.meanShiftFn(29, defaults)).toBe(1);
  });

  it('obese class I (30-34): +1.5 days mean shift', () => {
    expect(f.meanShiftFn(30, defaults)).toBe(1.5);
    expect(f.meanShiftFn(34, defaults)).toBe(1.5);
  });

  it('obese class II+ (>=35): +2.5 days mean shift', () => {
    expect(f.meanShiftFn(35, defaults)).toBe(2.5);
    expect(f.meanShiftFn(45, defaults)).toBe(2.5);
  });

  it('obese class II+ (>=35): +1 SD shift', () => {
    expect(f.sdShiftFn(35, defaults)).toBe(1);
    expect(f.sdShiftFn(45, defaults)).toBe(1);
  });

  it('obese class I (30-34): +0.5 SD shift', () => {
    expect(f.sdShiftFn(30, defaults)).toBe(0.5);
    expect(f.sdShiftFn(34, defaults)).toBe(0.5);
  });

  it('normal/overweight (<30): no SD shift', () => {
    expect(f.sdShiftFn(23, defaults)).toBe(0);
    expect(f.sdShiftFn(29, defaults)).toBe(0);
  });
});

describe('fetalSex', () => {
  const f = factor('fetalSex');

  it('unknown (0): no mean shift', () => {
    expect(f.meanShiftFn(0, defaults)).toBe(0);
  });

  it('female (1): -0.4 days mean shift', () => {
    expect(f.meanShiftFn(1, defaults)).toBe(-0.4);
  });

  it('male (2): +0.4 days mean shift', () => {
    expect(f.meanShiftFn(2, defaults)).toBe(0.4);
  });

  it('all values: no SD shift', () => {
    expect(f.sdShiftFn(0, defaults)).toBe(0);
    expect(f.sdShiftFn(1, defaults)).toBe(0);
    expect(f.sdShiftFn(2, defaults)).toBe(0);
  });
});

describe('cervixMeasureWeek', () => {
  const f = factor('cervixMeasureWeek');

  it('no own mean shift (affects cervixLength reference)', () => {
    expect(f.meanShiftFn(16, defaults)).toBe(0);
    expect(f.meanShiftFn(22, defaults)).toBe(0);
    expect(f.meanShiftFn(32, defaults)).toBe(0);
  });

  it('no own SD shift', () => {
    expect(f.sdShiftFn(16, defaults)).toBe(0);
    expect(f.sdShiftFn(22, defaults)).toBe(0);
    expect(f.sdShiftFn(32, defaults)).toBe(0);
  });
});

describe('cervixLength with different measurement weeks', () => {
  const cl = factor('cervixLength');

  it('week 16: reference is 38mm, so 30mm is below ref', () => {
    const state = { ...defaults, cervixMeasureWeek: 16 };
    // ref = 38 - (16-16)/2 = 38, diff = 38-30 = 8, attenuation = 1
    expect(cl.meanShiftFn(30, state)).toBeCloseTo(-0.18 * 8 * 1);
  });

  it('week 28: reference is 32mm, attenuation reduces effect', () => {
    const state = { ...defaults, cervixMeasureWeek: 28 };
    // ref = 38 - (28-16)/2 = 32, diff = 32-25 = 7
    // attenuation = max(0.5, 1 - (28-24)*0.0625) = max(0.5, 0.75) = 0.75
    expect(cl.meanShiftFn(25, state)).toBeCloseTo(-0.18 * 7 * 0.75);
  });

  it('week 32: attenuation at minimum 0.5', () => {
    const state = { ...defaults, cervixMeasureWeek: 32 };
    // ref = 38 - (32-16)/2 = 30, diff = 30-20 = 10
    // attenuation = max(0.5, 1 - (32-24)*0.0625) = max(0.5, 0.5) = 0.5
    expect(cl.meanShiftFn(20, state)).toBeCloseTo(-0.18 * 10 * 0.5);
  });

  it('progesterone effective threshold depends on measurement week', () => {
    const prog = factor('progesterone');
    // Week 16: ref=38, threshold = ref-10 = 28. CL=25 is < 28, so effect applies.
    const state16 = { ...defaults, cervixMeasureWeek: 16, cervixLength: 25 };
    expect(prog.meanShiftFn(true, state16)).toBe(3);

    // Week 28: ref=32, threshold = ref-10 = 22. CL=25 is >= 22, so no effect.
    const state28 = { ...defaults, cervixMeasureWeek: 28, cervixLength: 25 };
    expect(prog.meanShiftFn(true, state28)).toBe(0);
  });
});

describe('all factors at defaults produce zero shift', () => {
  it('total mean shift is 0 when all factors at defaults', () => {
    let totalMean = 0;
    let totalSD = 0;
    for (const f of FACTORS) {
      totalMean += f.meanShiftFn(f.default, defaults);
      totalSD += f.sdShiftFn(f.default, defaults);
    }
    expect(totalMean).toBe(0);
    expect(totalSD).toBe(0);
  });
});
