import { test, expect } from '../fixtures/test-fixtures';
import { type ProductList } from '../api/toolshop-api';

test.describe('Product sorting', () => {
    test('shows the products the API returned for name Z to A', { tag: '@smoke' }, async ({ productsPage }) => {
        await productsPage.goto();
        const respose = await productsPage.sortBy('name,desc');

        expect(respose.status()).toBe(200);
        const body: ProductList = await respose.json();
        const apiNames = body.data.map((product) => product.name);

        expect(apiNames.length).toBeGreaterThan(0);
        await expect(productsPage.productNames).toHaveText(apiNames);
    });

});