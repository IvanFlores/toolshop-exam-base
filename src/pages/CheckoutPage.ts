import type { Response } from '@playwright/test';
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

  /**
   * Observed: Toolshop calls `GET /postcode-lookup` whenever country, postal code or house number
   * change (also when the shared account's profile pre-fills them) and overwrites street, city and
   * state with every response, in arrival order. A late response for the profile's postcode (which
   * other users can change) could replace the typed address, and `POST /invoices` rejects (422) an
   * address that does not match the lookup. The lookup is answered with the test's own address
   * (which equals the real lookup for it, see src/data/checkout.ts) so whatever fires, the
   * submitted address is deterministic. Call before opening /checkout.
   */
  async stubPostcodeLookup(address: BillingAddress): Promise<void> {
    await this.page.route('**/postcode-lookup*', (route) =>
      route.fulfill({
        json: {
          street: address.street,
          house_number: address.houseNumber,
          city: address.city,
          state: address.state,
          postcode: address.postalCode,
        },
      }),
    );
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

  /** First click on `finish`: validates the payment. Returns the `POST /payment/check` response. */
  async confirmPayment(): Promise<Response> {
    return this.clickFinishAndWaitFor('/payment/check');
  }

  /**
   * Second click on `finish`: creates the order. Returns the `POST /invoices` response
   * (its JSON body carries `invoice_number`, e.g. "INV-2026000055").
   */
  async placeOrder(): Promise<Response> {
    return this.clickFinishAndWaitFor('/invoices');
  }

  private async clickFinishAndWaitFor(path: string): Promise<Response> {
    const response = this.page.waitForResponse(
      (r) => r.request().method() === 'POST' && new URL(r.url()).pathname.endsWith(path),
    );
    await this.confirmButton.click();
    return response;
  }
}
