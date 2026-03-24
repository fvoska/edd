import { test, expect, Page } from '@playwright/test';

// Helper: calculate a future EDD (30 days from now)
function futureEDD(): { date: Date; iso: string } {
  const d = new Date();
  d.setDate(d.getDate() + 30);
  const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return { date: d, iso };
}

// Helper: clear all app state
async function clearState(page: Page) {
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
}

// Helper: set EDD by filling the date picker input
async function setEDD(page: Page, iso: string) {
  await page.locator('app-empty-state input[type="date"]').fill(iso);
}

// Helper: set up app with tour already marked as done, so it never interferes
async function setupApp(page: Page) {
  const { iso } = futureEDD();
  await page.goto('/');
  await clearState(page);
  // Mark onboarding as done so tour doesn't start
  await page.evaluate(() => localStorage.setItem('birthCalendar_onboarding_done', '1'));
  await page.goto('/');
  await setEDD(page, iso);
  // Wait for layout to be rendered
  await expect(page.locator('.layout')).toBeVisible();
}

// Helper: set a slider value and trigger Angular's (input) event
async function setSliderValue(page: Page, slider: ReturnType<Page['locator']>, value: string) {
  await slider.evaluate((el: HTMLInputElement, v: string) => {
    el.value = v;
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }, value);
}

// Helper: ensure factors panel is expanded
async function expandFactorsPanel(page: Page) {
  const panel = page.locator('.layout-factors');
  const collapsed = panel.locator('[aria-expanded="false"]');
  if (await collapsed.isVisible({ timeout: 500 }).catch(() => false)) {
    await collapsed.click();
  }
}

test.describe('Empty state', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await clearState(page);
    await page.goto('/');
  });

  test('shows empty state when no EDD is set', async ({ page }) => {
    await expect(page.locator('app-empty-state')).toBeVisible();
    await expect(page.locator('app-empty-state h2')).toBeVisible();
    await expect(page.locator('app-empty-state input[type="date"]')).toBeVisible();
  });

  test('does not show the main layout', async ({ page }) => {
    await expect(page.locator('.layout')).not.toBeVisible();
    await expect(page.locator('app-stats-bar')).not.toBeVisible();
  });

  test('shows disclaimer text', async ({ page }) => {
    await expect(page.locator('.empty-disclaimer')).toBeVisible();
  });

  test('selecting an EDD shows the main layout', async ({ page }) => {
    // Mark tour as done to avoid interference
    await page.evaluate(() => localStorage.setItem('birthCalendar_onboarding_done', '1'));
    const { iso } = futureEDD();
    await setEDD(page, iso);
    await expect(page.locator('.layout')).toBeVisible();
    await expect(page.locator('app-empty-state')).not.toBeVisible();
  });

  test('tour button is not visible without EDD', async ({ page }) => {
    await expect(page.locator('.tour-btn')).not.toBeVisible();
  });
});

test.describe('Onboarding tour', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await clearState(page);
    await page.goto('/');
  });

  test('tour starts automatically on first EDD selection', async ({ page }) => {
    const { iso } = futureEDD();
    await setEDD(page, iso);
    await expect(page.locator('.shepherd-element')).toBeVisible({ timeout: 5000 });
  });

  test('can skip the tour', async ({ page }) => {
    const { iso } = futureEDD();
    await setEDD(page, iso);
    await expect(page.locator('.shepherd-element')).toBeVisible({ timeout: 5000 });
    await page.locator('.shepherd-button-skip').click();
    await expect(page.locator('.shepherd-element')).not.toBeVisible();
    await expect(page.locator('.layout')).toBeVisible();
  });

  test('can navigate through all tour steps', async ({ page }) => {
    const { iso } = futureEDD();
    await setEDD(page, iso);

    // Shepherd keeps old step dialogs in DOM with hidden attr.
    // Use :not([hidden]) to target only the active step.
    const activeStep = page.locator('.shepherd-element:not([hidden])');

    await expect(activeStep).toBeVisible({ timeout: 5000 });

    // Step 1: Welcome
    await expect(activeStep).toContainText('1/7');
    await activeStep.locator('.shepherd-button:not(.shepherd-button-skip):not(.shepherd-button-secondary)').click();

    // Step 2: Factors panel
    await expect(activeStep).toContainText('2/7');
    await activeStep.locator('.shepherd-button:not(.shepherd-button-secondary)').click();

    // Step 3: Stats shifted
    await expect(activeStep).toContainText('3/7');
    await activeStep.locator('.shepherd-button:not(.shepherd-button-secondary)').click();

    // Step 4: Calendar updated
    await expect(activeStep).toContainText('4/7');
    await activeStep.locator('.shepherd-button:not(.shepherd-button-secondary)').click();

    // Step 5: Timeline (involves view switch, needs longer timeout)
    await expect(activeStep).toContainText('5/7', { timeout: 10_000 });
    await activeStep.locator('.shepherd-button:not(.shepherd-button-secondary)').click();

    // Step 6: Conditional toggle (view switches back to calendar, allow extra time)
    await expect(activeStep).toContainText('6/7', { timeout: 10_000 });
    await activeStep.locator('.shepherd-button:not(.shepherd-button-secondary)').click();

    // Step 7: Done
    await expect(activeStep).toContainText('7/7', { timeout: 10_000 });
    await activeStep.locator('.shepherd-button:not(.shepherd-button-secondary)').click();

    // Tour should be gone
    await expect(activeStep).not.toBeVisible();
  });

  test('tour does not start on second EDD selection', async ({ page }) => {
    // Mark onboarding as done
    await page.evaluate(() => localStorage.setItem('birthCalendar_onboarding_done', '1'));
    const { iso } = futureEDD();
    await setEDD(page, iso);
    // Tour should NOT start
    await expect(page.locator('.shepherd-element')).not.toBeVisible({ timeout: 2000 });
  });

  test('tour button restarts the tour', async ({ page }) => {
    // Set up with tour done
    await page.evaluate(() => localStorage.setItem('birthCalendar_onboarding_done', '1'));
    const { iso } = futureEDD();
    await setEDD(page, iso);
    await expect(page.locator('.layout')).toBeVisible();

    await page.locator('.tour-btn').click();
    await expect(page.locator('.shepherd-element')).toBeVisible({ timeout: 5000 });
  });
});

test.describe('Main layout', () => {
  test.beforeEach(async ({ page }) => {
    await setupApp(page);
  });

  test('shows all main sections', async ({ page }) => {
    await expect(page.locator('.layout-stats')).toBeVisible();
    await expect(page.locator('.layout-factors')).toBeVisible();
    await expect(page.locator('.layout-toggle')).toBeVisible();
    await expect(page.locator('app-view-toggle')).toBeVisible();
  });

  test('shows stats bar with four stat cards', async ({ page }) => {
    await expect(page.locator('.stat-card')).toHaveCount(4);
  });

  test('calendar view is shown by default', async ({ page }) => {
    await expect(page.locator('.layout-calendar')).toBeVisible();
    await expect(page.locator('.layout-timeline')).not.toBeVisible();
  });

  test('shows footer', async ({ page }) => {
    await expect(page.locator('.footer')).toBeVisible();
  });
});

test.describe('View toggle', () => {
  test.beforeEach(async ({ page }) => {
    await setupApp(page);
  });

  test('switches to timeline view', async ({ page }) => {
    await page.locator('.toggle-btn:has-text("Timeline")').click();
    await expect(page.locator('.layout-timeline')).toBeVisible();
    await expect(page.locator('.layout-calendar')).not.toBeVisible();
  });

  test('switches back to calendar view', async ({ page }) => {
    await page.locator('.toggle-btn:has-text("Timeline")').click();
    await expect(page.locator('.layout-timeline')).toBeVisible();
    await page.locator('.toggle-btn:has-text("Calendar")').click();
    await expect(page.locator('.layout-calendar')).toBeVisible();
  });

  test('active toggle button has active styling', async ({ page }) => {
    const calBtn = page.locator('.toggle-btn:has-text("Calendar")');
    await expect(calBtn).toHaveAttribute('aria-pressed', 'true');

    await page.locator('.toggle-btn:has-text("Timeline")').click();
    const timeBtn = page.locator('.toggle-btn:has-text("Timeline")');
    await expect(timeBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(calBtn).toHaveAttribute('aria-pressed', 'false');
  });
});

test.describe('Factors panel', () => {
  test.beforeEach(async ({ page }) => {
    await setupApp(page);
  });

  test('factor panel is visible', async ({ page }) => {
    await expect(page.locator('.layout-factors')).toBeVisible();
  });

  test('shows factor groups', async ({ page }) => {
    await expandFactorsPanel(page);
    await expect(page.locator('.factor-group')).toHaveCount(4);
  });

  test('slider factor can be adjusted', async ({ page }) => {
    await expandFactorsPanel(page);

    const parityItem = page.locator('app-factor-item').filter({ hasText: /Pregnancy number/ });
    const paritySlider = parityItem.locator('input[type="range"]');
    await expect(paritySlider).toBeVisible();

    // Change the value using evaluate to trigger Angular's event
    await setSliderValue(page, paritySlider, '3');

    // The badge should update to show "earlier"
    const badge = parityItem.locator('.factor-badge');
    await expect(badge).toHaveClass(/badge-earlier/);
  });

  test('toggle factor can be switched', async ({ page }) => {
    await expandFactorsPanel(page);

    const smokingItem = page.locator('app-factor-item').filter({ hasText: /Smoking/ });

    // Click "Yes"
    await smokingItem.locator('.toggle-btn:has-text("Yes")').click();

    // Badge should show "earlier" style
    const badge = smokingItem.locator('.factor-badge');
    await expect(badge).toHaveClass(/badge-earlier/);
  });

  test('factor can be disabled via checkbox', async ({ page }) => {
    await expandFactorsPanel(page);

    const parityItem = page.locator('app-factor-item').filter({ hasText: /Pregnancy number/ });

    // Uncheck the factor
    await parityItem.locator('.factor-checkbox').uncheck();

    // Slider should not be visible when disabled
    await expect(parityItem.locator('input[type="range"]')).not.toBeVisible();
  });

  test('reset button resets all factors to defaults', async ({ page }) => {
    await expandFactorsPanel(page);

    const paritySlider = page.locator('app-factor-item')
      .filter({ hasText: /Pregnancy number/ })
      .locator('input[type="range"]');

    await setSliderValue(page, paritySlider, '4');
    await expect(paritySlider).toHaveValue('4');

    // Click reset
    await page.locator('.panel-reset-btn').click();

    // Parity should be back to default (1)
    await expect(paritySlider).toHaveValue('1');
  });

  test('factor detail (evidence) can be expanded', async ({ page }) => {
    await expandFactorsPanel(page);

    const parityItem = page.locator('app-factor-item').filter({ hasText: /Pregnancy number/ });

    // Click the evidence button
    await parityItem.locator('.factor-info-btn').click();

    // Detail should be visible
    await expect(parityItem.locator('.factor-detail')).toBeVisible();

    // Click again to collapse
    await parityItem.locator('.factor-info-btn').click();
    await expect(parityItem.locator('.factor-detail')).not.toBeVisible();
  });

  test('changing factors updates stats bar', async ({ page }) => {
    await expandFactorsPanel(page);

    // Get initial shift value
    const shiftText = page.locator('.stat-card').last().locator('.stat-value');
    const initialShift = await shiftText.textContent();

    // Change parity to 3rd pregnancy
    const paritySlider = page.locator('app-factor-item')
      .filter({ hasText: /Pregnancy number/ })
      .locator('input[type="range"]');

    await setSliderValue(page, paritySlider, '3');

    // Shift should change
    await expect(shiftText).not.toHaveText(initialShift!);
  });
});

test.describe('Calendar', () => {
  test.beforeEach(async ({ page }) => {
    await setupApp(page);
  });

  test('shows month calendars', async ({ page }) => {
    const count = await page.locator('app-month-calendar').count();
    expect(count).toBeGreaterThanOrEqual(2);
  });

  test('shows day cells with probabilities', async ({ page }) => {
    const count = await page.locator('.day-cell.has-prob').count();
    expect(count).toBeGreaterThan(0);
  });

  test('marks the due date with a star', async ({ page }) => {
    await expect(page.locator('.due-star').first()).toBeVisible();
  });

  test('shows legend below calendar', async ({ page }) => {
    await expect(page.locator('app-legend')).toBeVisible();
  });
});

test.describe('Timeline', () => {
  test.beforeEach(async ({ page }) => {
    await setupApp(page);
    await page.locator('.toggle-btn:has-text("Timeline")').click();
    await expect(page.locator('.layout-timeline')).toBeVisible();
  });

  test('shows SVG chart', async ({ page }) => {
    await expect(page.locator('.chart-svg')).toBeVisible();
  });

  test('shows EDD line in SVG', async ({ page }) => {
    // SVG elements may not pass visibility checks; check they exist in DOM
    const eddLine = page.locator('.edd-line');
    await expect(eddLine).toBeAttached();
  });

  test('shows probability curve', async ({ page }) => {
    await expect(page.locator('.curve-line')).toBeAttached();
    await expect(page.locator('.area-fill')).toBeAttached();
  });

  test('shows tooltip on hover over chart area', async ({ page }) => {
    const svg = page.locator('.chart-svg');
    const box = await svg.boundingBox();
    expect(box).not.toBeNull();
    // Dispatch a mousemove event directly on the SVG for reliable triggering
    await svg.dispatchEvent('mousemove', {
      clientX: box!.x + box!.width * 0.4,
      clientY: box!.y + box!.height * 0.4,
      offsetX: box!.width * 0.4,
      offsetY: box!.height * 0.4,
    });
    // The tooltip renders via Angular signal; wait for it
    await expect(page.locator('.tooltip')).toBeVisible({ timeout: 3000 });
  });
});

test.describe('Conditional mode', () => {
  test.beforeEach(async ({ page }) => {
    await setupApp(page);
  });

  test('toggle switch activates conditional mode', async ({ page }) => {
    // The checkbox is hidden by CSS; click the visible .switch label instead
    await page.locator('.layout-toggle .switch').click();
    // Cutoff badge should become an active button
    await expect(page.locator('.cutoff-badge.active')).toBeVisible();
  });

  test('shows hint text when activated', async ({ page }) => {
    await page.locator('.layout-toggle .switch').click();
    const hint = page.locator('.toggle-hint');
    await expect(hint).toBeVisible();
    const text = await hint.textContent();
    expect(text!.length).toBeGreaterThan(0);
  });

  test('set to today button not visible when cutoff is already today', async ({ page }) => {
    await page.locator('.layout-toggle .switch').click();
    // Default cutoff is today, so "set to today" should NOT appear
    await expect(page.locator('.today-btn')).not.toBeVisible();
  });

  test('deactivating clears conditional mode', async ({ page }) => {
    await page.locator('.layout-toggle .switch').click();
    await expect(page.locator('.cutoff-badge.active')).toBeVisible();
    await page.locator('.layout-toggle .switch').click();
    await expect(page.locator('.cutoff-badge.active')).not.toBeVisible();
  });

  test('calendar shows zeroed-out cells in conditional mode', async ({ page }) => {
    await page.locator('.layout-toggle .switch').click();
    await expect(page.locator('.cutoff-badge.active')).toBeVisible();
    // Some cells before cutoff should have the .zeroed class
    const count = await page.locator('.day-cell.zeroed').count();
    expect(count).toBeGreaterThan(0);
  });
});

test.describe('Share button', () => {
  test.beforeEach(async ({ page }) => {
    await setupApp(page);
  });

  test('share button is visible', async ({ page }) => {
    await expect(page.locator('.share-btn')).toBeVisible();
  });

  test('clicking share opens dialog', async ({ page }) => {
    await page.locator('.share-btn').click();
    await expect(page.locator('.share-dialog')).toBeVisible();
  });

  test('dialog shows URL input and copy button', async ({ page }) => {
    await page.locator('.share-btn').click();
    await expect(page.locator('.url-input')).toBeVisible();
    await expect(page.locator('.copy-btn')).toBeVisible();
  });

  test('dialog has personalized/app-only toggle', async ({ page }) => {
    await page.locator('.share-btn').click();
    await expect(page.locator('.toggle-option')).toHaveCount(2);
  });

  test('dialog shows social share buttons', async ({ page }) => {
    await page.locator('.share-btn').click();
    const count = await page.locator('.channel-btn').count();
    expect(count).toBeGreaterThanOrEqual(5);
  });

  test('close button closes the dialog', async ({ page }) => {
    await page.locator('.share-btn').click();
    await expect(page.locator('.share-dialog')).toBeVisible();
    await page.locator('.close-btn').click();
    await expect(page.locator('.share-dialog')).not.toBeVisible();
  });

  test('switching share mode changes URL content', async ({ page }) => {
    await page.locator('.share-btn').click();

    // Get the personalized URL (default)
    const personalizedUrl = await page.locator('.url-input').inputValue();
    // Personalized URL should contain state hash (s=)
    expect(personalizedUrl).toContain('#');

    // Switch to app-only
    await page.locator('.toggle-option:has-text("App only")').click();
    const appOnlyUrl = await page.locator('.url-input').inputValue();

    // App-only URL should NOT contain state hash with s= param
    expect(appOnlyUrl).not.toContain('s=');
  });
});

test.describe('Explainer', () => {
  test.beforeEach(async ({ page }) => {
    await setupApp(page);
  });

  test('explainer section is visible and collapsible', async ({ page }) => {
    const explainer = page.locator('.layout-explainer');
    await expect(explainer).toBeVisible();
    // Click to expand
    await explainer.locator('.collapsible-header').click();
    await expect(explainer.locator('.collapsible-body.open')).toBeVisible();
    // Click to collapse
    await explainer.locator('.collapsible-header').click();
    await expect(explainer.locator('.collapsible-body.open')).not.toBeVisible();
  });
});

test.describe('Language picker', () => {
  test.beforeEach(async ({ page }) => {
    await setupApp(page);
  });

  test('language picker is visible', async ({ page }) => {
    await expect(page.locator('app-language-picker')).toBeVisible();
  });
});

test.describe('Wellbeing section', () => {
  test.beforeEach(async ({ page }) => {
    await setupApp(page);
  });

  test('wellbeing section is visible', async ({ page }) => {
    await expect(page.locator('app-wellbeing')).toBeVisible();
  });
});

test.describe('State persistence', () => {
  test('factor changes persist across page reloads', async ({ page }) => {
    await setupApp(page);
    await expandFactorsPanel(page);

    // Change parity to 3 via evaluate to trigger Angular event
    const paritySlider = page.locator('app-factor-item')
      .filter({ hasText: /Pregnancy number/ })
      .locator('input[type="range"]');

    await setSliderValue(page, paritySlider, '3');
    await expect(paritySlider).toHaveValue('3');

    // Reload the page
    await page.reload();
    await page.waitForLoadState('networkidle');

    // The layout should still be visible (EDD persisted)
    await expect(page.locator('.layout')).toBeVisible();

    await expandFactorsPanel(page);

    const reloadedSlider = page.locator('app-factor-item')
      .filter({ hasText: /Pregnancy number/ })
      .locator('input[type="range"]');

    await expect(reloadedSlider).toHaveValue('3');
  });

  test('EDD persists across page reloads', async ({ page }) => {
    await setupApp(page);
    // Layout should be visible
    await expect(page.locator('.layout')).toBeVisible();

    await page.reload();
    await page.waitForLoadState('networkidle');

    // Layout should still be visible (EDD was persisted)
    await expect(page.locator('.layout')).toBeVisible();
  });
});

test.describe('Responsive layout', () => {
  test('mobile viewport still shows core components', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await setupApp(page);
    await expect(page.locator('.layout-stats')).toBeVisible();
    await expect(page.locator('.layout-toggle')).toBeVisible();
  });
});
