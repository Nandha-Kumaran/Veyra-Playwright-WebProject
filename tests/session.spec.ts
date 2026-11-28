import { test, expect, SIGNED_OUT } from '@fixtures/test';
import { PRODUCTS } from '@data/products';

const PROTECTED_PATHS = ['/inventory.html', '/cart.html', '/checkout-step-one.html', '/checkout-step-two.html'];

test.describe('Session and access control', () => {
  test('logout returns to the login page and ends the session @smoke', async ({ inventoryPage, loginPage, page }) => {
    await inventoryPage.goto();
    await inventoryPage.header.logout();
    await expect(loginPage.loginButton).toBeVisible();

    await page.goto('/inventory.html');
    await expect(loginPage.error).toContainText("You can only access '/inventory.html' when you are logged in");
  });

  test('reset app state empties the cart @regression', async ({ seedCart, inventoryPage }) => {
    await seedCart(PRODUCTS.backpack);
    await inventoryPage.header.expectCartCount(1);
    await inventoryPage.header.resetAppState();
    await inventoryPage.header.expectCartCount(0);
  });

  test.describe('when signed out', () => {
    test.use({ storageState: SIGNED_OUT });

    for (const path of PROTECTED_PATHS) {
      test(`deep link to ${path} is blocked @regression`, async ({ page, loginPage }) => {
        await page.goto(path);
        await expect(loginPage.loginButton).toBeVisible();
        await expect(loginPage.error).toContainText(`You can only access '${path}' when you are logged in`);
      });
    }
  });
});
