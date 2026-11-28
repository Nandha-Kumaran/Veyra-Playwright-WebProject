import { test as setup, expect } from '@playwright/test';
import { STORAGE_STATE } from '../playwright.config';
import { LoginPage } from '@pages/LoginPage';
import { USERS } from '@data/users';

/**
 * Signs in once through the real UI and stores the session.
 * Every browser project reuses it, so specs start on a signed-in page
 * without paying for the login screen each time.
 */
setup('authenticate as standard_user', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(USERS.standard);
  await expect(page).toHaveURL(/inventory\.html$/);
  await page.context().storageState({ path: STORAGE_STATE });
});
