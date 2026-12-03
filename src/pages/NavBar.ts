import { BasePage } from './BasePage';

/** Top navigation, present on every page. */
export class NavBar extends BasePage {
  get cartLink() {
    return this.page.getByTestId('nav-cart');
  }

  get cartQuantity() {
    return this.page.getByTestId('cart-quantity');
  }

  get userMenu() {
    return this.page.getByTestId('nav-menu');
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }
}
