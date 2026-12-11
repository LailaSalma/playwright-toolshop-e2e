import { test, expect } from '../fixtures/test-fixtures';
import { delayProductQueries } from '../mocks/product-mocks';

test.describe('Product list loading', () => {
    test('shows loading placeholders until slow product data arrives', async ({ page, productsPage }) => {
        await delayProductQueries(page, 3_000);
        await page.goto('/');

        await expect(productsPage.loadingCards).toHaveCount(8);
        await expect(productsPage.productNames.first()).toBeVisible();
        await expect(productsPage.loadingCards).toHaveCount(0);
    });
})