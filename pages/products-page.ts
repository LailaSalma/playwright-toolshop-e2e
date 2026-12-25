import { type Locator, type Page, type Response } from '@playwright/test';

export class ProductsPage {
  readonly page: Page;
  readonly sortInput: Locator;
  readonly productNames: Locator;
  readonly outOfStockLabels: Locator;
  readonly loadingCards: Locator;
  readonly errorMessage: Locator;
  readonly filtersButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.sortInput = page.getByRole('combobox', { name: 'sort' });
    this.productNames = page.getByTestId('product-name');
    this.outOfStockLabels = page.getByTestId('out-of-stock');
    this.loadingCards = page.locator('.card.skeleton');
    this.errorMessage = page.getByRole('alert');
    this.filtersButton = page.getByRole('button', { name: 'Filters' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
    await this.productNames.first().waitFor();
  }

  async openFilters(): Promise<void> {
    await this.filtersButton.click();
  }

  async sortBy(option: string): Promise<Response> {
    const responsePromise = this.page.waitForResponse((response) => {
        const request = response.request();
        return (
            request.method() === 'QUERY' &&
            new URL(response.url()).pathname.endsWith('/products') &&
            request.postDataJSON()?.sort === option
        );
    });

    await this.sortInput.selectOption(option);
    const response = await responsePromise;
    return response;
  }
}