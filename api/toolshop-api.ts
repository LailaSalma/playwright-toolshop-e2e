import { type APIRequestContext, expect } from '@playwright/test';
import { type NewUser } from '../data/user-factory';
import { toolshopApiUrl } from '../config/env';


export type Product = {
  id: string;
  name: string;
  in_stock: boolean;
};

export type ProductList = { data: Product[] };

export class ToolshopApi {
  readonly request: APIRequestContext;
  readonly apiUrl: string;

  constructor(request: APIRequestContext) {
    this.request = request;
    this.apiUrl = toolshopApiUrl();
  }

  async login(email: string, password: string): Promise<string> {
    const response = await this.request.post(`${this.apiUrl}/users/login`, {
      data: { email, password },
    });
    expect(response.status()).toBe(200);
    const { access_token } = await response.json();
    return access_token;
  }

  async registerUser(user: NewUser): Promise<string> {
    const response = await this.request.post(`${this.apiUrl}/users/register`, { data: user });
    expect(response.status()).toBe(201);
    const registered = await response.json();
    return registered.id;
  }

  async deleteUser(userId: string, adminToken: string): Promise<void> {
    const response = await this.request.delete(`${this.apiUrl}/users/${userId}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(response.status()).toBe(204);
  }

  async getProducts(): Promise<ProductList> {
    const response = await this.request.get(`${this.apiUrl}/products`);
    expect(response.status()).toBe(200);
    return await response.json();
  }

  async findProduct(name: string): Promise<Product> {
    const product = (await this.getProducts()).data.find( (item) => item.name === name );
    expect(product).toBeDefined();
    return product;
  }

  async addFavorite(productId: string, token: string): Promise<string> {
    const response = await this.request.post(`${this.apiUrl}/favorites`, { data: { product_id: productId }, 
        headers: { Authorization: `Bearer ${token}` } });
    
    // The API returns 201 Created (the OpenAPI docs say 200)
    expect (response.status()).toBe(201);
    const favoriteId = (await response.json()).id;
    return favoriteId;
  }

  async deleteFavorite(id: string, token: string) {
    const response = await this.request.delete(`${this.apiUrl}/favorites/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(response.status()).toBe(204);
  }
}