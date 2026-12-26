import { test } from '@playwright/test';

export async function attachJson(name: string, value: unknown): Promise<void> {
  await test.info().attach(name, {
    body: JSON.stringify(value, null, 2),
    contentType: 'application/json',
  });
}