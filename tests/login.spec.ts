import { test, expect, SIGNED_OUT } from '@fixtures/test';
import { InventoryPage } from '@pages/InventoryPage';
import { LOGIN_CAPABLE_USERS, LOGIN_ERRORS, PASSWORD, USERS } from '@data/users';

test.use({ storageState: SIGNED_OUT });

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('standard user signs in and lands on Products @smoke', async ({ loginPage, inventoryPage }) => {
    await loginPage.login(USERS.standard);
    await inventoryPage.expectLoaded();
    await expect(inventoryPage.items).toHaveCount(6);
  });

  // Data-driven: one generated test per demo account that should be able to sign in.
  for (const username of LOGIN_CAPABLE_USERS) {
    test(`${username} can sign in @regression`, async ({ loginPage, page }) => {
      test.slow(username === USERS.performanceGlitch, 'This account adds deliberate latency');
      await loginPage.login(username);
      await new InventoryPage(page).expectLoaded();
    });
  }

  const negativeCases = [
    { name: 'locked-out user is rejected', user: USERS.lockedOut, pass: PASSWORD, error: LOGIN_ERRORS.lockedOut },
    { name: 'wrong password is rejected', user: USERS.standard, pass: 'not-the-password', error: LOGIN_ERRORS.badCredentials },
    { name: 'unknown user is rejected', user: 'nobody_user', pass: PASSWORD, error: LOGIN_ERRORS.badCredentials },
    { name: 'empty username is required', user: '', pass: PASSWORD, error: LOGIN_ERRORS.usernameRequired },
    { name: 'empty password is required', user: USERS.standard, pass: '', error: LOGIN_ERRORS.passwordRequired },
  ];

  for (const { name, user, pass, error } of negativeCases) {
    test(`${name} @regression`, async ({ loginPage, page }) => {
      await loginPage.login(user, pass);
      await loginPage.expectError(error);
      await expect(page).not.toHaveURL(/inventory/);
    });
  }

  test('error banner can be dismissed @regression', async ({ loginPage }) => {
    await loginPage.login('', '');
    await expect(loginPage.error).toBeVisible();
    await loginPage.page.getByTestId('error-button').click();
    await expect(loginPage.error).toBeHidden();
  });

  test('password field masks input @regression', async ({ loginPage }) => {
    await expect(loginPage.password).toHaveAttribute('type', 'password');
  });
});
