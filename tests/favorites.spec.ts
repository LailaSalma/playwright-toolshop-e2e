import { test, expect } from '../fixtures/data-fixtures';
import { attachJson } from '../reporting/attach-json';

test.describe('Favorites for a fresh user', () => {
    test.use({ storageState: { cookies: [], origins: [] } });

    test('product favorited through the API is shown on the favorites page', { tag: '@smoke' }, async ({newUser, favoriteProduct, loginPage, accountPage, favoritePage}) => {
        await attachJson('test-data.json', { 
            user: { id: newUser.id, email: newUser.email }, 
            product: favoriteProduct ,
        });

        await test.step('login as a newly registered user', async () => {
            await loginPage.goto();
            await loginPage.login(newUser.email, newUser.password);
            await expect(accountPage.heading).toBeVisible();
        });
        
        await test.step('navigate to favorite screen', async () => {
            await favoritePage.goto();
            await expect(favoritePage.heading).toBeVisible();
        })

        await test.step('verify favorited product is reflected in Favorites screen', async () => {
            const card = favoritePage.favoriteCard(favoriteProduct.name);
            await expect(card.root).toBeVisible();
            await expect(card.delete).toBeVisible();
            await expect(card.name).toHaveText(favoriteProduct.name);
        })
    });
});