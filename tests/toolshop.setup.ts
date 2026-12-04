import { test as setup, expect } from '../fixtures/test-fixtures';

const authFile = 'playwright/.auth/customer.json';

setup('log in as customer Jane Doe', async ({ loginPage, accountPage, page }) => {
    await loginPage.goto();
    await loginPage.login('customer@practicesoftwaretesting.com', 'welcome01');
    await expect(page).toHaveURL('/account');
    await page.context().storageState({ path: authFile });
});