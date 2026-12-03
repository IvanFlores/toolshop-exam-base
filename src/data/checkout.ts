/** Checkout test data (no secrets). The payment method is chosen so no card data is needed. */
export interface BillingAddress {
  country: string;
  postalCode: string;
  houseNumber: string;
  street: string;
  city: string;
  state: string;
}

export const billingAddress: BillingAddress = {
  country: 'Austria',
  postalCode: '1160',
  houseNumber: '98',
  street: 'Test street',
  city: 'Vienna',
  state: 'Vienna',
};

export const paymentMethod = 'Cash on Delivery';
