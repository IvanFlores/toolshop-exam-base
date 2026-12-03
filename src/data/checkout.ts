/** Checkout test data (no secrets). The payment method is chosen so no card data is needed. */
export interface BillingAddress {
  country: string;
  postalCode: string;
  houseNumber: string;
  street: string;
  city: string;
  state: string;
}

// POST /invoices rejects (422) an address that differs from what Toolshop's own
// GET /postcode-lookup returns for country + postal code + house number (observed 2026-12-03:
// "Vienna" and "Wien" were rejected for AT 1160). These values are that lookup's answer for AT 1160 / 98.
export const billingAddress: BillingAddress = {
  country: 'Austria',
  postalCode: '1160',
  houseNumber: '98',
  street: 'Sophie-Zauner-Straße',
  city: 'Linz',
  state: 'Salzburg',
};

export const paymentMethod = 'Cash on Delivery';
