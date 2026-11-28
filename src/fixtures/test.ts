import { test as base, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {
  CartPage,
  CheckoutCompletePage,
  CheckoutInfoPage,
  CheckoutOverviewPage,
  InventoryPage,
  LoginPage,
  ProductDetailsPage,
} from '@pages/index';
import type { Product } from '@data/products';

interface Pages {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  productPage: ProductDetailsPage;
  cartPage: CartPage;
  checkoutInfoPage: CheckoutInfoPage;
  checkoutOverviewPage: CheckoutOverviewPage;
  checkoutCompletePage: CheckoutCompletePage;
}

interface Helpers {
  /**
   * Puts products straight into the cart through the app's own storage,
   * skipping the UI. Use it when the cart is a precondition, not the subject.
   */
  seedCart: (...products: Product[]) => Promise<void>;
  /** Preconfigured axe-core scanner for WCAG 2.1 A/AA rules. */
  makeAxeBuilder: () => AxeBuilder;
}

export const test = base.extend<Pages & Helpers>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  inventoryPage: async ({ page }, use) => use(new InventoryPage(page)),
  productPage: async ({ page }, use) => use(new ProductDetailsPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutInfoPage: async ({ page }, use) => use(new CheckoutInfoPage(page)),
  checkoutOverviewPage: async ({ page }, use) => use(new CheckoutOverviewPage(page)),
  checkoutCompletePage: async ({ page }, use) => use(new CheckoutCompletePage(page)),

  seedCart: async ({ page }, use) => {
    await use(async (...products: Product[]) => {
      await page.goto('/inventory.html');
      await page.evaluate(
        (ids) => window.localStorage.setItem('cart-contents', JSON.stringify(ids)),
        products.map((p) => p.id),
      );
      await page.reload();
    });
  },

  makeAxeBuilder: async ({ page }, use) => {
    await use(() => new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']));
  },
});

export { expect };

/** Use in specs that must start signed out (login, access control). */
export const SIGNED_OUT = { cookies: [], origins: [] };
