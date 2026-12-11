import { test, expect } from '../fixtures/test-fixtures';
import { abortProductQueries } from '../mocks/product-mocks';

test.describe('Product list when the API fails', () => {
  test('shows an error message when the connection to the product API is lost', async ({ page, productsPage }) => {
    test.fail(true, 'Known bug: the first product load has no error handling, so a lost connection shows no error message');
    
    await abortProductQueries(page);
    await page.goto('/')

    await expect(productsPage.errorMessage).toBeVisible();
  })
});