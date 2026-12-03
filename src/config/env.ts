/**
 * Typed access to environment variables (loaded from .env by playwright.config.ts).
 * Getters are lazy: a spec that does not need credentials (TC01) does not fail when they are missing.
 */
function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable ${name}. Copy .env.example to .env and fill it in.`);
  }
  return value;
}

export const env = {
  get customerEmail(): string {
    return required('CUSTOMER_EMAIL');
  },
  get customerPassword(): string {
    return required('CUSTOMER_PASSWORD');
  },
};
