import { type Locator, type Page } from "@playwright/test";

export class FavoritePage {
    readonly page: Page;
    readonly heading: Locator;
    readonly productName: Locator;

    constructor (page: Page) {
        this.page = page;
        this.heading = page.getByRole('heading', {name: 'Favorites'});
        this.productName = page.getByTestId('product-name');
    }

    async goto() {
        await this.page.goto('/account/favorites');
    }
}