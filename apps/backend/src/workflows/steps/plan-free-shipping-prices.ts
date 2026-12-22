import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk";

export type PlanFreeShippingPricesInput = { threshold: number };

const VN_ZONE = "Việt Nam";

// Prices reach a shipping option through a module link, so the generated
// graph type does not list them; this is the shape the fields below return.
type OptionWithPrices = {
  id: string;
  service_zone?: { name?: string } | null;
  prices?: {
    id: string;
    amount?: number | string | null;
    price_rules?: { attribute?: string; value?: string | number }[] | null;
  }[];
};

// Works out which Vietnam shipping options need their "free from X" price
// moved to a new threshold. Read-only: the returned list is the input for
// Medusa's updateShippingOptionsWorkflow, which does the write (and the
// rollback). Options already at the threshold are left out.
//
// The free price is replaced, not edited: updateShippingOptionsWorkflow
// drops any price left out of the list and creates the ones without an id.
// Passing `rules` on an existing price id stores them malformed, so that
// route must not be used.
export const planFreeShippingPricesStep = createStep(
  "plan-free-shipping-prices",
  async ({ threshold }: PlanFreeShippingPricesInput, { container }) => {
    const query = container.resolve("query");
    const { data } = await query.graph({
      entity: "shipping_option",
      fields: [
        "id",
        "service_zone.name",
        "prices.id",
        "prices.amount",
        "prices.price_rules.attribute",
        "prices.price_rules.value",
      ],
    });
    const options = data as unknown as OptionWithPrices[];

    const { data: regions } = await query.graph({
      entity: "region",
      fields: ["id", "currency_code"],
    });
    const vnRegion = regions.find((r) => r.currency_code === "vnd");
    if (!vnRegion) {
      return new StepResponse([]);
    }

    const updates = options
      .filter((o) => o.service_zone?.name === VN_ZONE)
      .flatMap((o) => {
        const prices = o.prices ?? [];
        // The paid fee is the only non-zero price; every 0₫ price is a
        // free-shipping price (there should be exactly one).
        const paid = prices.filter((p) => Number(p.amount) > 0);
        const free = prices.filter((p) => Number(p.amount) === 0);
        const upToDate =
          free.length === 1 &&
          free[0].price_rules?.some(
            (r) =>
              r.attribute === "item_total" && Number(r.value) === threshold
          );
        if (upToDate) {
          return [];
        }
        return [
          {
            id: o.id,
            prices: [
              ...paid.map((p) => ({ id: p.id })),
              {
                region_id: vnRegion.id,
                amount: 0,
                rules: [
                  {
                    attribute: "item_total",
                    operator: "gte" as const,
                    value: threshold,
                  },
                ],
              },
            ],
          },
        ];
      });

    return new StepResponse(updates);
  }
);
