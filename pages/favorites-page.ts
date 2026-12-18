import { type Locator, type Page } from "@playwright/test";
import { FavoriteCard } from "../components/favorite-card";

export class FavoritePage {
    readonly page: Page;
    readonly heading: Locator;

    constructor (page: Page) {
        this.page = page;
        this.heading = page.getByRole('heading', {name: 'Favorites'});
    }

    async goto() {
        await this.page.goto('/account/favorites');
    }

    favoriteCard(name: string): FavoriteCard {
        const root = this.page
            .locator('.card')
            .filter({ has: this.page.getByRole('heading', { name, exact: true }) });
        return new FavoriteCard(root);
    }
}