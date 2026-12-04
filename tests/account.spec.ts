import { test, expect } from '../fixtures/test-fixtures';

test.describe('Logged in (storage state from setup)', () => {
    test('Opens My Account screen directly without logging in', async ({ accountPage }) => {
        await accountPage.goto();
        await expect(accountPage.heading).toBeVisible();
    });
});