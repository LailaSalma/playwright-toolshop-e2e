import { type Locator, type Page } from "@playwright/test";

export class ContactPage {
    readonly page: Page;
    readonly form: Locator;
    readonly header : Locator;

    constructor (page: Page) {
        this.page = page;
        this.form = page.locator('.auth-form');
        this.header = page.getByRole('heading', { name: 'Contact' });
    }

    async goto() {
        await this.page.goto('/contact');
    }
}