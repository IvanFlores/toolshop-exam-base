import { BasePage } from './BasePage';

export class ProductPage extends BasePage {
  get name() {
    return this.page.getByTestId('product-name');
  }

  get unitPrice() {
    return this.page.getByTestId('unit-price');
  }

  get quantity() {
    return this.page.getByTestId('quantity');
  }

  get addToCartButton() {
    return this.page.getByTestId('add-to-cart');
  }

  /** Toast shown after a successful add-to-cart. */
  get addedToCartToast() {
    return this.page.getByRole('alert').filter({ hasText: 'Product added to shopping cart' });
  }

  async addToCart(): Promise<void> {
    await this.addToCartButton.click();
  }
}
