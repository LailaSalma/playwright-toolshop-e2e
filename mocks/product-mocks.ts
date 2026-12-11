import { type Page, type Route } from '@playwright/test';
import { type ProductList } from '../api/toolshop-api';


async function routeProductQueries(page: Page, handle: (route: Route) => Promise<void>): Promise<void> {
  await page.route('**/products', async (route) => {
    if (route.request().method() !== 'QUERY') {
      await route.continue();
      return;
    }
    await handle(route);
  });
}

export async function markAllProductsOutOfStock(page: Page): Promise<void> {
    await routeProductQueries(page, async (route) => {
        const response = await route.fetch();
        const body: ProductList = await response.json();
        body.data = body.data.map( (product) => ({ ...product, in_stock: false }) );
        await route.fulfill({ response, json: body });
  });
}

export async function abortProductQueries(page: Page): Promise<void> {
    await routeProductQueries(page, async (route) => {
        await route.abort();
    });
}

export async function delayProductQueries(page: Page, milliseconds: number): Promise<void> {
    await routeProductQueries(page, async(route) => {
        await new Promise( (resolve) => setTimeout(resolve, milliseconds) );
        await route.continue();
    });
}