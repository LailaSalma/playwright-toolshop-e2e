export type Credentials = {
  email: string;
  password: string;
};

export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing environment variable ${name}. Copy .env.example to .env and fill it in, or set it in the shell.`,
    );
  }
  return value;
}

export function customerCredentials(): Credentials {
  return {
    email: requireEnv('TOOLSHOP_CUSTOMER_EMAIL'),
    password: requireEnv('TOOLSHOP_CUSTOMER_PASSWORD'),
  };
}