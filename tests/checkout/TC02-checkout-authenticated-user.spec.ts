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
      await expect(checkoutPage.proceedFromAddressButton).toBeEnabled();
      await checkoutPage.proceedFromAddress();
    });

    await test.step(`6. Payment with "${paymentMethod}"`, async () => {
      await expect(checkoutPage.paymentMethodSelect).toBeVisible();
      await checkoutPage.selectPaymentMethod(paymentMethod);
      await checkoutPage.confirm();
      await expect(checkoutPage.paymentSuccessMessage).toHaveText('Payment was successful');
    });

    await test.step('7. Order confirmation', async () => {
      await checkoutPage.confirm();
      await expect(checkoutPage.orderConfirmation).toBeVisible();
      await expect(checkoutPage.orderConfirmation).toContainText(/Your invoice number is INV-\d+/);
    });
  });
});
