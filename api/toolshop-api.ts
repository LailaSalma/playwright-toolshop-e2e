import { type APIRequestContext, expect } from '@playwright/test';
import { type NewUser } from '../data/user-factory';

export const API_URL = 'https://api.practicesoftwaretesting.com';

export type Product = {
  id: string;
  name: string;
};

export class ToolshopApi {
  readonly request: APIRequestContext;

  constructor(request: APIRequestContext) {
    this.request = request;
  }

  async login(email: string, password: string): Promise<string> {
    const response = await this.request.post(`${API_URL}/users/login`, {
      data: { email, password },
    });
    expect(response.status()).toBe(200);
    const { access_token } = await response.json();
    return access_token;
  }

  async registerUser(user: NewUser): Promise<string> {
    const response = await this.request.post(`${API_URL}/users/register`, { data: user });
    expect(response.status()).toBe(201);
    const registered = await response.json();
    return registered.id;
  }

  async deleteUser(userId: string, adminToken: string): Promise<void> {
    const response = await this.request.delete(`${API_URL}/users/${userId}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(response.status()).toBe(204);
  }

  async getProducts(): Promise<{ data: Product[] }> {
    const response = await this.request.get(`${API_URL}/products`);
    expect(response.status()).toBe(200);
    return await response.json();
  }

  async findProduct(name: string): Promise<Product> {
    const product = (await this.getProducts()).data.find( (item) => item.name === name );
    expect(product).toBeDefined();
    return product;
  }

  async addFavorite(productId: string, token: string): Promise<string> {
    const response = await this.request.post(`${API_URL}/favorites`, { data: { product_id: productId }, 
        headers: { Authorization: `Bearer ${token}` } });
    
    // The API returns 201 Created (the OpenAPI docs say 200)
    expect (response.status()).toBe(201);
    const favoriteId = (await response.json()).id;
    return favoriteId;
  }

  async deleteFavorite(id: string, token: string) {
    const response = await this.request.delete(`${API_URL}/favorites/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(response.status()).toBe(204);
  }
}