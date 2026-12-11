import { test, expect } from '../fixtures/test-fixtures';
import { markAllProductsOutOfStock } from '../mocks/product-mocks';

test.describe('Product stock', () => {
    test('labels every product as out of stock when the API says so', async ({ page, productsPage }) => {
        await markAllProductsOutOfStock(page);
        await productsPage.goto();
        const cardCount = await productsPage.productNames.count();

        await expect(productsPage.outOfStockLabels).toHaveCount(cardCount);
    });
});