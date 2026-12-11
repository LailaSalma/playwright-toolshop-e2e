import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/login-page';
import { AccountPage } from '../pages/account-page';
import { FavoritePage } from '../pages/favorites-page';
import { ProductsPage } from '../pages/products-page';

type MyFixture = {
    loginPage: LoginPage;
    accountPage: AccountPage;
    favoritePage: FavoritePage;
    productsPage: ProductsPage;
};


export const test = base.extend<MyFixture>({
    loginPage: async ({page}, use) => {
        await use(new LoginPage(page));
    },

    accountPage: async ({ page }, use) => {
        await use (new AccountPage(page));
    },

    favoritePage: async ({ page }, use) => {
        await use (new FavoritePage(page));
    },

    productsPage: async({ page }, use) => {
        await use(new ProductsPage(page));
    },
});

export { expect } from '@playwright/test';