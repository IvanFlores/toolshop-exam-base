import type { Response } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  get searchInput() {
    return this.page.getByTestId('search-query');
  }

  get searchButton() {
    return this.page.getByTestId('search-submit');
  }

  get searchCaption() {
    return this.page.getByTestId('search-caption');
  }

  /** Results container once the search has finished (it is "search_started" while loading). */
  get searchResults() {
    return this.page.getByTestId('search_completed');
  }

  get noResults() {
    return this.page.getByTestId('no-results');
  }

  get productNames() {
    return this.page.getByTestId('product-name');
  }

  /** Product cards are links; the card is identified by its exact product-name heading. */
  productCard(productName: string) {
    return this.searchResults
      .getByRole('link')
      .filter({ has: this.page.getByRole('heading', { name: productName, exact: true }) });
  }

  productCardPrice(productName: string) {
    return this.productCard(productName).getByTestId('product-price');
  }

  /**
   * Opens the home page and waits for the product list API (cards render empty until it answers).
   * Toolshop sends it as an HTTP `QUERY` request (not GET), so the match is on the path only.
   */
  async open(): Promise<Response> {
    const products = this.page.waitForResponse(
      (r) => new URL(r.url()).pathname.endsWith('/products'),
    );
    await this.navigate('/');
    return products;
  }

  /**
   * Types the term and submits it. Returns the /products/search response for that term so the
   * caller synchronises on the network result instead of on time.
   * Observed: `QUERY /products/search` with the term in the JSON body ({"q":"Pliers"}).
   */
  async search(term: string): Promise<Response> {
    const response = this.page.waitForResponse(
      (r) =>
        new URL(r.url()).pathname.endsWith('/products/search') &&
        (r.request().postDataJSON() as { q?: string } | null)?.q === term,
    );
    await this.searchInput.fill(term);
    await this.searchButton.click();
    return response;
  }

  async openProduct(productName: string): Promise<void> {
    await this.productCard(productName).click();
  }
}
