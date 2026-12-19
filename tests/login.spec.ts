import { test, expect } from '../fixtures/test-fixtures';
import { customerCredentials } from '../config/env';

test.describe('Login as customer to ToolShop', () => {
    test.use({ storageState: { cookies: [], origins: [] } });

    test.beforeEach('Navigate to Login Page', async ({ loginPage }) => {
        await loginPage.goto();
        await expect(loginPage.heading).toBeVisible();
    });

    test('Login to ToolShop with valid customer credentials', { tag: '@smoke' }, async ({loginPage, accountPage}) => {
        const { email, password } = customerCredentials();
        await loginPage.login(email, password);
        await expect(accountPage.heading).toBeVisible();
    });
});