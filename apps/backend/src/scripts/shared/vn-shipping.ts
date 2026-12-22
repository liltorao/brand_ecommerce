// Free-shipping rule for Vietnam: an order whose items total at least this
// amount (VND, stored as-is) ships for free. The storefront advertises the
// same number — keep it equal to FREE_SHIPPING_THRESHOLD in
// apps/storefront/src/lib/constants.tsx.
export const FREE_SHIPPING_THRESHOLD_VND = 500000;

// Prices for one VN shipping option: the normal fee, plus a conditional 0₫
// price that Medusa picks once the cart's item total reaches the threshold.
export const vnShippingPrices = (regionId: string, amount: number) => [
  { region_id: regionId, amount },
  {
    region_id: regionId,
    amount: 0,
    rules: [
      {
        attribute: "item_total",
        operator: "gte" as const,
        value: FREE_SHIPPING_THRESHOLD_VND,
      },
    ],
  },
];
