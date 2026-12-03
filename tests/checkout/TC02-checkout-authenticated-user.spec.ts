import { env } from '../../src/config/env';
import { billingAddress, paymentMethod } from '../../src/data/checkout';
import { slipJointPliers } from '../../src/data/products';
import { formatPrice, parsePrice } from '../../src/utils/price';
import { expect, test } from '../fixtures';

// Requirement 2 - Checkout (SUBMISSION.md -> Exercise 1.1, TC02).
// Credentials come from .env through src/config/env.ts; nothing secret is written in code.
//
// AI-ADJUSTMENT: the AI's course material listed the billing form as `address` / `postcode`; the
// live DOM (inspected before coding) has `country` (a <select>), `postal_code`, `house_number`,
// `street`, `city`, `state`, so CheckoutPage and src/data/checkout.ts were written against the
// observed ids. This spec reuses HomePage.search(), whose network wait had to be fixed for TC01
// (Toolshop uses the HTTP `QUERY` method, not GET). The flow needs two clicks on `finish`
// (payment check -> "Payment was successful", then order -> "Thanks for your order! ... INV-"),
// so each state is asserted in its own step.
// AI-ADJUSTMENT 2: the AI typed street/city/state right after postal code + house number, and asserted
// only the confirmation text. Under parallel load the order failed with "Thanks for your order!" not
// found. Waiting on the APIs exposed the real error: POST /invoices -> 422 "city does not belong to the
// selected country". GET /postcode-lookup overwrites street/city/state when its responses arrive, and
// the server only accepts the address that lookup returns. Now the lookup is stubbed with the test
// address (equal to the real lookup), both `finish` clicks wait for their API response, and the spec
// checks the address sent and that the UI invoice number equals the API one.

test.describe('Checkout', () => {
  test('TC02 - authenticated user can complete the checkout', async ({
    page,
    loginPage,
    homePage,
    productPage,
    navBar,
    cartPage,
    checkoutPage,
  }) => {
    const { searchTerm, productName } = slipJointPliers;
    let unitPrice = 0;

    await test.step('1. Precondition: user is authenticated', async () => {
      await loginPage.open();
      await expect(loginPage.emailInput).toBeVisible();
      await loginPage.login(env.customerEmail, env.customerPassword);
      await expect(page).toHaveURL(/\/account$/);
      await expect(navBar.userMenu).toBeVisible();
    });

    await test.step(`2. Add "${productName}" to the cart`, async () => {
      await homePage.open();
      const response = await homePage.search(searchTerm);
      expect(response.ok(), 'product search should succeed').toBeTruthy();
      await homePage.openProduct(productName);
      await expect(productPage.name).toHaveText(productName);
      await expect(productPage.unitPrice).toHaveText(/^\d+\.\d{2}$/);
      unitPrice = parsePrice(await productPage.unitPrice.textContent()); // captured {unitPrice}

      await productPage.addToCart();
      await expect(productPage.addedToCartToast).toBeVisible();
      await expect(navBar.cartQuantity).toHaveText('1');
    });

    await test.step('3. Cart: proceed to checkout', async () => {
      await checkoutPage.stubPostcodeLookup(billingAddress);
      await navBar.openCart();
      await expect(page).toHaveURL('/checkout');
      await expect(cartPage.rowQuantity(productName)).toHaveValue('1');
      await expect(cartPage.cartTotal).toHaveText(formatPrice(unitPrice));
      await cartPage.proceedToCheckout();
    });

    await test.step('4. Sign in step: user is already logged in', async () => {
      await expect(checkoutPage.proceedFromSignInButton).toBeVisible();
      await checkoutPage.proceedFromSignIn();
    });

    await test.step('5. Billing address', async () => {
      await expect(checkoutPage.streetInput).toBeVisible();
      await checkoutPage.fillBillingAddress(billingAddress);
      // The postcode lookup must not have replaced the typed address.
      await expect(checkoutPage.streetInput).toHaveValue(billingAddress.street);
      await expect(checkoutPage.cityInput).toHaveValue(billingAddress.city);
      await expect(checkoutPage.stateInput).toHaveValue(billingAddress.state);
      await expect(checkoutPage.proceedFromAddressButton).toBeEnabled();
      await checkoutPage.proceedFromAddress();
    });

    await test.step(`6. Payment with "${paymentMethod}"`, async () => {
      await expect(checkoutPage.paymentMethodSelect).toBeVisible();
      await checkoutPage.selectPaymentMethod(paymentMethod);
      const payment = await checkoutPage.confirmPayment();
      expect(payment.ok(), 'POST /payment/check should accept the payment').toBeTruthy();
      await expect(checkoutPage.paymentSuccessMessage).toHaveText('Payment was successful');
    });

    await test.step('7. Order confirmation', async () => {
      // Synchronise on the order API, so a slow or failed order is reported as such instead of as a
      // missing confirmation text (TC02 timed out here when run with 3 workers on the shared demo).
      const order = await checkoutPage.placeOrder();
      expect(order.request().postDataJSON(), 'the order should carry the typed address').toMatchObject({
        billing_street: billingAddress.street,
        billing_city: billingAddress.city,
        billing_state: billingAddress.state,
        billing_postal_code: billingAddress.postalCode,
      });
      const orderError = order.ok() ? '' : ` -> ${order.status()} ${await order.text()}`;
      expect(order.ok(), `POST /invoices should create the order${orderError}`).toBeTruthy();
      const { invoice_number: invoiceNumber } = (await order.json()) as { invoice_number: string };
      expect(invoiceNumber).toMatch(/^INV-\d+$/);

      await expect(checkoutPage.orderConfirmation).toBeVisible();
      await expect(checkoutPage.orderConfirmation).toContainText(`Your invoice number is ${invoiceNumber}`);
    });
  });
});
