import { test as base, expect } from '@playwright/test';
import { CartPage } from '../src/pages/CartPage';
import { CheckoutPage } from '../src/pages/CheckoutPage';
import { HomePage } from '../src/pages/HomePage';
import { LoginPage } from '../src/pages/LoginPage';
import { NavBar } from '../src/pages/NavBar';
import { ProductPage } from '../src/pages/ProductPage';

type Pages = {
  homePage: HomePage;
  productPage: ProductPage;
  cartPage: CartPage;
  loginPage: LoginPage;
  checkoutPage: CheckoutPage;
  navBar: NavBar;
};

/**
 * Page Objects injected as fixtures: specs never call `new XxxPage(page)`.
 * Each test gets its own browser context (fresh cookies/storage, so an empty cart),
 * which keeps the tests independent and parallel-safe.
 */
export const test = base.extend<Pages>({
  homePage: async ({ page }, use) => use(new HomePage(page)),
  productPage: async ({ page }, use) => use(new ProductPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  navBar: async ({ page }, use) => use(new NavBar(page)),
});

export { expect };
