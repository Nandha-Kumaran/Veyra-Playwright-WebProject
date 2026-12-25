import { test, expect, SIGNED_OUT } from '@fixtures/test';
import { USERS } from '@data/users';
import { PRODUCTS } from '@data/products';
import { buildCustomer } from '@data/customers';

/**
 * Swag Labs ships accounts with deliberate bugs. These tests describe the
 * CORRECT behaviour and are marked `test.fail()`, so they:
 *   - stay green while the bug exists (an expected failure), and
 *   - turn red the moment the bug is fixed, prompting someone to remove the marker.
 * This is how Nivrelo tracks known defects without muting the suite.
 */
test.use({ storageState: SIGNED_OUT });

test.describe('Known defects: problem_user', () => {
  test.beforeEach(async ({ loginPage, inventoryPage }) => {
    await loginPage.goto();
    await loginPage.login(USERS.problem);
    await inventoryPage.expectLoaded();
  });

  test('every product shows its own image @regression', async ({ inventoryPage }) => {
    test.fail(true, 'DEFECT: problem_user sees the same placeholder image on every product');
    const sources = await inventoryPage.imageSources();
    expect(new Set(sources).size).toBe(sources.length);
  });

  test('last name field keeps what the customer types @regression', async ({
    seedCart,
    cartPage,
    checkoutInfoPage,
  }) => {
    test.fail(true, 'DEFECT: typing in Last Name for problem_user overwrites First Name instead');
    const customer = buildCustomer();
    await seedCart(PRODUCTS.backpack);
    await cartPage.goto();
    await cartPage.checkout();
    await checkoutInfoPage.fill(customer);

    await expect(checkoutInfoPage.firstName).toHaveValue(customer.firstName);
    await expect(checkoutInfoPage.lastName).toHaveValue(customer.lastName, { timeout: 2_000 });
  });
});
