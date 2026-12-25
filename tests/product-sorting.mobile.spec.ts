import { test, expect } from '../fixtures/test-fixtures';
import { type ProductList } from '../api/toolshop-api';

test.describe('Product sorting on a phone', () => {
    test('sorts the products by name Z to A from the filters panel', async ({ productsPage }) => {
        await productsPage.goto();
        await expect(productsPage.filtersButton).toBeVisible();
        await expect(productsPage.sortInput).toBeHidden();

        await productsPage.openFilters();
        const respose = await productsPage.sortBy('name,desc');

        expect(respose.status()).toBe(200);
        const body: ProductList = await respose.json();
        const apiNames = body.data.map((product) => product.name);

        expect(apiNames.length).toBeGreaterThan(0);
        await expect(productsPage.productNames).toHaveText(apiNames);
    });

});