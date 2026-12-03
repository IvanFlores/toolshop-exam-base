import { slipJointPliers } from '../../src/data/products';
import { formatPrice, parsePrice } from '../../src/utils/price';
import { expect, test } from '../fixtures';

// Requirement 1 - Search and cart (SUBMISSION.md -> Exercise 1.1, TC01).
// Expected price is NOT hardcoded: it is captured from the search result card ({unitPrice})
// and every later screen (product page, cart row, line total, cart total) is compared against it.
//
// AI-ADJUSTMENT: the AI first picked the result with `.card` + `.first()` and synchronised on the
// "Searched for" caption. Observing the live site showed that the first "Pliers" card is
// "Combination Pliers" (out of stock) and that the caption appears before the results list is
// replaced. I changed it to select the card by its exact heading (getByRole heading, exact) and to
// wait for the /products/search response plus the `search_completed` container. The suggested
// waitForResponse filtered on `method() === 'GET'` and timed out: the network trace showed Toolshop
// uses the HTTP `QUERY` method with the term in the JSON body, so I match on path + body `q`.
// I also replaced a suggested `#lblCartCount` id with the data-test contract (`cart-quantity`).

test.describe('Cart', () => {
  test('TC01 - user can search a product and add it to the cart', async ({
    page,
    homePage,
    productPage,
    navBar,
    cartPage,
  }) => {
    const { searchTerm, productName } = slipJointPliers;
    let unitPrice = 0;

    await test.step('1. Precondition: home page is loaded', async () => {
      const products = await homePage.open();
      expect(products.ok(), '/products should succeed').toBeTruthy();
      await expect(page).toHaveURL('/');
      await expect(homePage.searchInput).toBeVisible();
      await expect(homePage.productNames.first()).toBeVisible();
    });

    await test.step(`2. Search "${searchTerm}"`, async () => {
      const response = await homePage.search(searchTerm);
      expect(response.ok(), '/products/search should succeed').toBeTruthy();

      await expect(homePage.searchCaption).toHaveText(`Searched for: ${searchTerm}`);
      await expect(homePage.searchResults).toBeVisible();
      // Every result must match the search term (no stale cards from the unfiltered list).
      const names = await homePage.searchResults.getByTestId('product-name').allInnerTexts();
      expect(names.length, 'search should return at least one product').toBeGreaterThan(0);
      for (const name of names) {
        expect(name).toContain(searchTerm);
      }

      const cardPrice = homePage.productCardPrice(productName);
      await expect(cardPrice).toHaveText(/^\$\d+\.\d{2}$/);
      unitPrice = parsePrice(await cardPrice.textContent()); // captured value {unitPrice}
    });

    await test.step(`3. Open the product "${productName}"`, async () => {
      await homePage.openProduct(productName);
      await expect(page).toHaveURL(/\/product\/\w+/);
      await expect(productPage.name).toHaveText(productName);
      await expect(productPage.unitPrice).toHaveText(unitPrice.toFixed(2));
      await expect(productPage.quantity).toHaveValue('1');
    });

    await test.step('4. Add the product to the cart', async () => {
      await productPage.addToCart();
      await expect(productPage.addedToCartToast).toBeVisible();
      await expect(navBar.cartQuantity).toHaveText('1');
    });

    await test.step('5. Open the cart', async () => {
      await navBar.openCart();
      await expect(page).toHaveURL('/checkout');
      await expect(cartPage.rowTitles).toHaveCount(1);
    });

    await test.step('6. Cart shows the right product, quantity and price', async () => {
      await expect(cartPage.rowTitle(productName)).toHaveText(productName);
      await expect(cartPage.rowQuantity(productName)).toHaveValue('1');
      await expect(cartPage.rowPrice(productName)).toHaveText(formatPrice(unitPrice));
      await expect(cartPage.rowLineTotal(productName)).toHaveText(formatPrice(unitPrice * 1));
      await expect(cartPage.cartTotal).toHaveText(formatPrice(unitPrice));
    });
  });
});
