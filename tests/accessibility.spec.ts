import { test, expect, SIGNED_OUT } from '@fixtures/test';
import type { Page } from '@playwright/test';
import type AxeBuilder from '@axe-core/playwright';
import { PRODUCTS } from '@data/products';
import { buildCustomer } from '@data/customers';

/**
 * Automated WCAG 2.1 A/AA scans with axe-core.
 *
 * The target site is third-party, so we cannot fix what it gets wrong.
 * Instead we keep a reviewed BASELINE of known rule violations per page:
 *   - anything new fails the build (a regression),
 *   - the full axe report is attached to the HTML report for every page.
 */
const BASELINE: Record<string, string[]> = {
  login: [],
  inventory: [],
  cart: [],
  'checkout-info': [],
};

async function scan(page: Page, name: string, makeAxeBuilder: () => AxeBuilder) {
  const results = await makeAxeBuilder().analyze();
  await test.info().attach(`axe-${name}.json`, {
    body: JSON.stringify(results.violations, null, 2),
    contentType: 'application/json',
  });

  const known = new Set(BASELINE[name] ?? []);
  const newViolations = results.violations
    .filter((v) => !known.has(v.id))
    .map((v) => `${v.impact ?? 'unknown'}: ${v.id} (${v.nodes.length} node(s)) - ${v.help}`);

  expect(newViolations, `New accessibility violations on ${name} (${page.url()})`).toEqual([]);
}

test.describe('Accessibility', () => {
  test.describe('signed out', () => {
    test.use({ storageState: SIGNED_OUT });

    test('login page has no new WCAG violations @a11y', async ({ loginPage, page, makeAxeBuilder }) => {
      await loginPage.goto();
      await scan(page, 'login', makeAxeBuilder);
    });
  });

  test('inventory page has no new WCAG violations @a11y', async ({ inventoryPage, page, makeAxeBuilder }) => {
    await inventoryPage.goto();
    await scan(page, 'inventory', makeAxeBuilder);
  });

  test('cart page has no new WCAG violations @a11y', async ({ seedCart, cartPage, page, makeAxeBuilder }) => {
    await seedCart(PRODUCTS.backpack);
    await cartPage.goto();
    await scan(page, 'cart', makeAxeBuilder);
  });

  test('checkout form has no new WCAG violations @a11y', async ({
    seedCart,
    cartPage,
    checkoutInfoPage,
    page,
    makeAxeBuilder,
  }) => {
    await seedCart(PRODUCTS.backpack);
    await cartPage.goto();
    await cartPage.checkout();
    await checkoutInfoPage.expectLoaded();
    await checkoutInfoPage.fill(buildCustomer());
    await scan(page, 'checkout-info', makeAxeBuilder);
  });
});
