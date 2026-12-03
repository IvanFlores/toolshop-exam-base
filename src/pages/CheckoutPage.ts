import type { BillingAddress } from '../data/checkout';
import { BasePage } from './BasePage';

/** Steps 2-4 of /checkout: sign in, billing address, payment and confirmation. */
export class CheckoutPage extends BasePage {
  // Step 2 - sign in (user already authenticated)
  get proceedFromSignInButton() {
    return this.page.getByTestId('proceed-2');
  }

  // Step 3 - billing address
  get countrySelect() {
    return this.page.getByTestId('country');
  }

  get postalCodeInput() {
    return this.page.getByTestId('postal_code');
  }

  get houseNumberInput() {
    return this.page.getByTestId('house_number');
  }

  get streetInput() {
    return this.page.getByTestId('street');
  }

  get cityInput() {
    return this.page.getByTestId('city');
  }

  get stateInput() {
    return this.page.getByTestId('state');
  }

  get proceedFromAddressButton() {
    return this.page.getByTestId('proceed-3');
  }

  // Step 4 - payment
  get paymentMethodSelect() {
    return this.page.getByTestId('payment-method');
  }

  get confirmButton() {
    return this.page.getByTestId('finish');
  }

  get paymentSuccessMessage() {
    return this.page.getByTestId('payment-success-message');
  }

  get orderConfirmation() {
    return this.page.getByText(/Thanks for your order!/);
  }

  async proceedFromSignIn(): Promise<void> {
    await this.proceedFromSignInButton.click();
  }

  async fillBillingAddress(address: BillingAddress): Promise<void> {
    await this.countrySelect.selectOption({ label: address.country });
    await this.postalCodeInput.fill(address.postalCode);
    await this.houseNumberInput.fill(address.houseNumber);
    await this.streetInput.fill(address.street);
    await this.cityInput.fill(address.city);
    await this.stateInput.fill(address.state);
  }

  async proceedFromAddress(): Promise<void> {
    await this.proceedFromAddressButton.click();
  }

  async selectPaymentMethod(method: string): Promise<void> {
    await this.paymentMethodSelect.selectOption({ label: method });
  }

  async confirm(): Promise<void> {
    await this.confirmButton.click();
  }
}
