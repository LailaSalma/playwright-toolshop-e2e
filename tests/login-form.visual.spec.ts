import { test, expect } from '../fixtures/test-fixtures';

test.describe('Login form appearance', () => {
    test.use({ storageState: { cookies: [], origins: [] } });

    test.beforeEach('Navigate to Login Page', async ({ loginPage }) => {
        await loginPage.goto();
        await expect(loginPage.heading).toBeVisible();
    });

    test('matches the approved baseline', async ({loginPage}) => {
        await expect(loginPage.loginForm).toHaveScreenshot('login-form.png');
    });
});