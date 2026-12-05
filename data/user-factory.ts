import { randomUUID } from 'node:crypto';

export type NewUser = {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  dob: string;
  phone: string;
  address: {
    street: string;
    house_number: string;
    city: string;
    state: string;
    country: string;
    postal_code: string;
  };
};

export function buildUser(overrides: Partial<NewUser> = {}): NewUser {
  const id = randomUUID().slice(0, 8);

  const defaults: NewUser = {
    first_name: 'Test',
    last_name: `User-${id}`,
    email: `test.user.${id}@example.com`,
    password: `Pw-${id}-Aa1!`,
    dob: '1990-05-15',
    phone: '0123456789',
    address: {
      street: 'Test Street',
      house_number: '12',
      city: 'Cairo',
      state: 'Cairo',
      country: 'Egypt',
      postal_code: '11511',
    },
  };

  return { ...defaults, ...overrides };
}