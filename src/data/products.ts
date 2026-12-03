/**
 * Reference data: products that exist in the Toolshop catalogue.
 * Only the search input and the exact product name live here. Prices are NOT stored:
 * the expected price is captured at runtime from the catalogue (search result card).
 */
export interface ProductSearch {
  searchTerm: string;
  productName: string;
}

// "Pliers" was used first; on 2026-12-03 it ran out of stock on the shared demo (every TC02 run
// places a real order), so the in-stock "Slip Joint Pliers" from the same search is used instead.
export const slipJointPliers: ProductSearch = {
  searchTerm: 'Pliers',
  productName: 'Slip Joint Pliers',
};
