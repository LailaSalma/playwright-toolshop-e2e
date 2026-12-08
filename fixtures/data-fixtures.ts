import { test as base, expect } from './test-fixtures';
import { buildUser, type NewUser } from '../data/user-factory';
import { ToolshopApi } from '../api/toolshop-api';
import { adminCredentials } from '../config/env';

type CreatedUser = NewUser & { id: string };

type DataFixtures = {
  toolshopApi: ToolshopApi;
  newUser: CreatedUser;
  favoriteProduct: {
    id: string;
    name: string;
  };
};

export const test = base.extend<DataFixtures>({
  toolshopApi: async ({ request }, use) => {
    await use(new ToolshopApi(request));
  },

  newUser: async ({ toolshopApi }, use) => {
    const admin = adminCredentials();

    // Setup: register a unique user through the API
    const user = buildUser();
    const id = await toolshopApi.registerUser(user);

    await use({ ...user, id });

    // Teardown: log in as admin through the API and delete the user
    const adminToken = await toolshopApi.login(admin.email, admin.password);
    await toolshopApi.deleteUser(id, adminToken);
  },

  favoriteProduct: async ({ toolshopApi, newUser }, use) => {
    // Setup: Create a favorite
    const token = await toolshopApi.login(newUser.email, newUser.password);

    const product = await toolshopApi.findProduct('Bolt Cutters');
    const favoriteId = await toolshopApi.addFavorite(product.id, token);

    await use({ id: product.id, name: product.name });

    // Teardown: Delete created favorite
    await toolshopApi.deleteFavorite(favoriteId, token);
  },
});

export { expect };