import { expect, test } from '@playwright/test';

test.describe('Landing page', () => {
  test('renders the hero, theme chooser and features', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1, name: 'Material Theme UI' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Available Themes' })).toBeVisible();
    await expect(page.locator('.mt-chooser [data-mt-theme]')).toHaveCount(34);
    await expect(page.locator('.mt-features [role="tab"]')).toHaveCount(15);
    await expect(page.getByRole('heading', { name: 'Other Editions' })).toHaveCount(0);
    await expect(page.locator('.mt-sponsors')).toHaveCount(0);
    await expect(page.locator('.mt-companies')).toBeVisible();
    await expect(page.locator('.mt-companies li')).toHaveCount(6);
  });

  test('the hero shows actions and Marketplace stats', async ({ page }) => {
    await page.goto('/');

    const hero = page.locator('.mt-hero');

    await expect(hero.getByRole('link', { name: 'Get Started' })).toHaveAttribute(
      'href',
      '/docs/introduction/',
    );
    await expect(hero.getByRole('link', { name: 'Install for Free' })).toHaveAttribute(
      'href',
      'https://plugins.jetbrains.com/plugin/8006-material-theme-ui',
    );
    await expect(hero.locator('.mt-hero-stats')).toContainText(/\d+M\+/);
    await expect(hero.locator('.mt-hero-stats')).toContainText(/[1-5]\.\d★/);
    await expect(hero.locator('.mt-hero-stats')).toContainText('34');
  });

  test('the header and hero logos follow the theme', async ({ page }) => {
    await page.goto('/?theme=dracula');

    for (const selector of ['.mt-site-logo .mt-logo-img', '.mt-hero-logo']) {
      await expect(page.locator(selector)).toHaveCSS(
        'background-image',
        /\/img\/logo\/material-dracula\.svg/,
      );
    }
  });

  test('switching themes fades instead of snapping', async ({ page }) => {
    await page.goto('/');

    await page.locator('.mt-chooser [data-mt-theme="dracula"]').click();

    await expect(page.locator('html')).toHaveClass(/mt-theme-transition/);
    await expect(page.locator('html')).not.toHaveClass(/mt-theme-transition/);
  });

  test('clicking a theme switches the site theme and the screenshot', async ({ page }) => {
    await page.goto('/');

    await page.locator('.mt-chooser [data-mt-theme="dracula"]').click();

    await expect(page.locator('html')).toHaveAttribute('data-material-theme', 'dracula');
    await expect(page.locator('[data-mt-screenshot] img')).toHaveAttribute(
      'src',
      '/img/themes/dracula.webp',
    );
    await expect(page.locator('.mt-chooser [data-mt-theme="dracula"]')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('the screenshot also follows a theme set elsewhere', async ({ page }) => {
    await page.goto('/?theme=monokai');

    await expect(page.locator('[data-mt-screenshot] img')).toHaveAttribute(
      'src',
      '/img/themes/monokai.webp',
    );
  });

  test('feature tabs switch panels with click and keyboard', async ({ page }) => {
    await page.goto('/');

    const features = page.locator('.mt-features');
    const tabs = features.getByRole('tab');
    await expect(tabs).toHaveCount(15);

    const firstTab = tabs.nth(0);
    await expect(firstTab).toHaveAttribute('aria-selected', 'true');
    const activePanel = features.locator('[role="tabpanel"]:not([hidden])');
    await expect(activePanel).toHaveCount(1);
    await expect(activePanel.locator('.mt-feature-link')).toHaveAttribute(
      'href',
      '/docs/configuration/tab-settings/',
    );
    await expect(activePanel.locator('.mt-feature-badge')).toHaveCount(0);
    await expect(activePanel.locator('figure.mt-figure a')).toHaveAttribute(
      'href',
      '/img/screens/settingsv3/tabSettings.png',
    );

    const animationsTab = features.getByRole('tab', { name: /Animations/ });
    await animationsTab.click();
    await expect(animationsTab).toHaveAttribute('aria-selected', 'true');
    await expect(firstTab).toHaveAttribute('aria-selected', 'false');
    await expect(activePanel.locator('.mt-feature-link')).toHaveAttribute(
      'href',
      '/docs/configuration/animations/',
    );
    await expect(activePanel.locator('.mt-feature-badge')).toBeVisible();
    await expect(activePanel.locator('img')).toBeVisible();

    await animationsTab.focus();
    await page.keyboard.press('ArrowRight');
    const islandsTab = features.getByRole('tab', { name: /Islands/ });
    await expect(islandsTab).toBeFocused();
    await expect(islandsTab).toHaveAttribute('aria-selected', 'true');

    await page.keyboard.press('End');
    await expect(tabs.last()).toBeFocused();
    await expect(tabs.last()).toHaveAttribute('aria-selected', 'true');

    await page.keyboard.press('Home');
    await expect(firstTab).toBeFocused();
    await expect(firstTab).toHaveAttribute('aria-selected', 'true');
  });

  test('renders Free vs Premium comparison with trial info and pricing link', async ({ page }) => {
    await page.goto('/');

    const premium = page.locator('.mt-premium');
    await expect(premium).toBeVisible();
    await expect(premium).toContainText(/free trial/i);
    await expect(premium).toContainText('$0');
    await expect(premium).toContainText('$15');
    await expect(premium.getByRole('link', { name: /install for free/i })).toHaveAttribute(
      'href',
      /plugins\.jetbrains\.com\/plugin\/8006/,
    );
    await expect(premium.getByRole('link', { name: /pricing/i })).toHaveAttribute(
      'href',
      '/docs/pricing/',
    );
  });

  test('renders Marketplace reviews and closing install CTA', async ({ page }) => {
    await page.goto('/');

    const reviews = page.locator('.mt-reviews');
    await expect(reviews).toBeVisible();
    await expect(
      reviews.locator('.mt-review-card:not([aria-hidden="true"]) blockquote'),
    ).toHaveCount(8);
    await expect(reviews.getByRole('link', { name: /jetbrains marketplace/i })).toHaveAttribute(
      'href',
      /plugins\.jetbrains\.com\/plugin\/8006/,
    );

    const closingCta = page.locator('.mt-closing-cta');
    await expect(closingCta).toBeVisible();
    await expect(closingCta.getByRole('link', { name: /install for free/i })).toHaveAttribute(
      'href',
      /plugins\.jetbrains\.com\/plugin\/8006/,
    );
  });
});
