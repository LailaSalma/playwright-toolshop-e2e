import { type Locator } from '@playwright/test';

export class FavoriteCard {
  readonly root: Locator;
  readonly name: Locator;
  readonly delete: Locator;

  constructor(root: Locator) {
    this.root = root;
    this.name = root.getByTestId('product-name');
    this.delete = root.getByTestId('delete');
  }
}