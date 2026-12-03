/**
 * Reference data: products that exist in the Toolshop catalogue.
 * Only the search input and the exact product name live here. Prices are NOT stored:
 * the expected price is captured at runtime from the catalogue (search result card).
 */
export interface ProductSearch {
  searchTerm: string;
  productName: string;
}

export const pliers: ProductSearch = {
  searchTerm: 'Pliers',
  productName: 'Pliers',
};
