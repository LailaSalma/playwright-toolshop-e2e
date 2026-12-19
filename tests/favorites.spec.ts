import { test, expect } from '../fixtures/data-fixtures';

test.describe('Favorites for a fresh user', () => {
    test.use({ storageState: { cookies: [], origins: [] } });

    test('product favorited through the API is shown on the favorites page', { tag: '@smoke' }, async ({newUser, favoriteProduct, loginPage, accountPage, favoritePage}) => {
        await loginPage.goto();
        await loginPage.login(newUser.email, newUser.password);
        await expect(accountPage.heading).toBeVisible();

        await favoritePage.goto();

        const card = favoritePage.favoriteCard(favoriteProduct.name);
        await expect(card.root).toBeVisible();
        await expect(card.delete).toBeVisible();
        await expect(card.name).toHaveText(favoriteProduct.name);
    });
});