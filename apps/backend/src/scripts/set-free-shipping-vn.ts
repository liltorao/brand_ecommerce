import { ExecArgs } from "@medusajs/framework/types";
import { updateShippingOptionsWorkflow } from "@medusajs/medusa/core-flows";
import { FREE_SHIPPING_THRESHOLD_VND } from "./shared/vn-shipping";

// Adds the "free from 500.000₫" conditional price to the existing Vietnam
// shipping options, so the free-shipping promise shown on the storefront is
// actually applied at checkout. A fresh seed-fashion-vn.ts run creates the
// options with this price already. Idempotent.
//   npx medusa exec ./src/scripts/set-free-shipping-vn.ts
const VN_ZONE = "Việt Nam";

// Prices reach a shipping option through a module link, so the generated
// graph type does not list them; this is the shape the fields below return.
type OptionWithPrices = {
  id: string;
  name: string;
  service_zone?: { name?: string } | null;
  prices?: {
    id: string;
    price_rules?: { attribute?: string }[] | null;
  }[];
};

export default async function setFreeShippingVn({ container }: ExecArgs) {
  const query = container.resolve("query");

  const { data } = await query.graph({
    entity: "shipping_option",
    fields: [
      "id",
      "name",
      "service_zone.name",
      "prices.id",
      "prices.amount",
      "prices.price_rules.attribute",
    ],
  });
  const options = data as unknown as OptionWithPrices[];
  const { data: regions } = await query.graph({
    entity: "region",
    fields: ["id", "currency_code"],
  });
  const vnRegion = regions.find((r) => r.currency_code === "vnd");
  if (!vnRegion) {
    console.log("[set-free-shipping-vn] No VND region found.");
    return;
  }

  const updates = options
    .filter((o) => o.service_zone?.name === VN_ZONE)
    .filter(
      (o) =>
        !o.prices?.some((p) =>
          p.price_rules?.some((r) => r.attribute === "item_total")
        )
    )
    .map((o) => ({
      id: o.id,
      prices: [
        // Keep the existing fee as it is; passing its id updates in place.
        ...(o.prices ?? []).map((p) => ({ id: p.id })),
        {
          region_id: vnRegion.id,
          amount: 0,
          rules: [
            {
              attribute: "item_total",
              operator: "gte" as const,
              value: FREE_SHIPPING_THRESHOLD_VND,
            },
          ],
        },
      ],
    }));

  if (!updates.length) {
    console.log("[set-free-shipping-vn] Nothing to update.");
    return;
  }

  await updateShippingOptionsWorkflow(container).run({ input: updates });
  console.log(
    `[set-free-shipping-vn] Free shipping from ${FREE_SHIPPING_THRESHOLD_VND}₫ added to ${updates.length} option(s).`
  );
}
