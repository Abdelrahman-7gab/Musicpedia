/**
 * How a card is shown (styles in src/styles/_card.scss):
 * - grid: a tile in search results
 * - feature: the big card on an item's own page
 * - compact: an album tile on an artist page (cover and title only)
 */
export type CardVariant = 'grid' | 'feature' | 'compact';

/** Host bindings shared by every card: the variant becomes a class on the element. */
export const CARD_HOST = {
  '[class.grid]': "variant() === 'grid'",
  '[class.feature]': "variant() === 'feature'",
  '[class.compact]': "variant() === 'compact'",
};
