import { BasePage } from './BasePage';

/** Step 1 of /checkout: the cart table. */
export class CartPage extends BasePage {
  /** One product-title per cart row. */
  get rowTitles() {
    return this.page.getByTestId('product-title');
  }

  row(productName: string) {
    return this.page
      .getByRole('row')
      .filter({ has: this.page.getByTestId('product-title').filter({ hasText: productName }) });
  }

  rowTitle(productName: string) {
    return this.row(productName).getByTestId('product-title');
  }

  rowQuantity(productName: string) {
    return this.row(productName).getByTestId('product-quantity');
  }

  rowPrice(productName: string) {
    return this.row(productName).getByTestId('product-price');
  }

  rowLineTotal(productName: string) {
    return this.row(productName).getByTestId('line-price');
  }

  get cartTotal() {
    return this.page.getByTestId('cart-total');
  }

  get proceedButton() {
    return this.page.getByTestId('proceed-1');
  }

  async proceedToCheckout(): Promise<void> {
    await this.proceedButton.click();
  }
}
