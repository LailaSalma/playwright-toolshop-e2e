import { test as setup, expect } from '../fixtures/test-fixtures';
import { customerCredentials } from '../config/env';

const authFile = 'playwright/.auth/customer.json';

setup('log in as customer Jane Doe', async ({ loginPage, accountPage, page }) => {
    const { email, password } = customerCredentials();
    await loginPage.goto();
    await loginPage.login(email, password);
    await expect(accountPage.heading).toBeVisible();
    await expect(page).toHaveURL('/account');
    await page.context().storageState({ path: authFile });
});