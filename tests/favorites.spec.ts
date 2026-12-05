import { test, expect } from '../fixtures/data-fixtures';

test.describe('Favorites for a fresh user', () => {
    test.use({ storageState: { cookies: [], origins: [] } });

    test('product favorited through the API is shown on the favorites page', async ({newUser, favoriteProduct, loginPage, accountPage, favoritePage}) => {
        await loginPage.goto();
        await loginPage.login(newUser.email, newUser.password);
        await expect(accountPage.heading).toBeVisible();

        await favoritePage.goto();
        await expect(favoritePage.productName).toHaveText(favoriteProduct.name);
    });
});