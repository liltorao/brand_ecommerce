import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework";
import {
  revalidateStorefront,
  StorefrontCacheTag,
} from "../lib/revalidate-storefront";

// Catalog edits made anywhere in the admin (native pages included) refresh the
// storefront straight away. Listing pages embed category and collection data
// in product reads, so those changes refresh "products" as well.
const TAGS_BY_ENTITY: Record<string, StorefrontCacheTag[]> = {
  product: ["products"],
  "product-variant": ["products"],
  "product-category": ["categories", "products"],
  "product-collection": ["collections", "products"],
};

export default async function storefrontRevalidateHandler({
  event,
  container,
}: SubscriberArgs<unknown>) {
  const entity = event.name.slice(0, event.name.lastIndexOf("."));
  const tags = TAGS_BY_ENTITY[entity];
  if (!tags) {
    return;
  }
  await revalidateStorefront(tags, container.resolve("logger"));
}

export const config: SubscriberConfig = {
  event: Object.keys(TAGS_BY_ENTITY).flatMap((entity) => [
    `${entity}.created`,
    `${entity}.updated`,
    `${entity}.deleted`,
  ]),
};
