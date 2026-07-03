import {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http";
import { ContainerRegistrationKeys } from "@medusajs/framework/utils";
import { addWishlistItemWorkflow } from "../../../../../workflows/add-wishlist-item";
import { AddWishlistItemSchema } from "./validators";

// GET /store/customers/me/wishlist — returns the authenticated customer's
// wishlisted product ids. The storefront hydrates full priced products via the
// existing product list API (keeps pricing/region logic in one place).
export async function GET(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) {
  const customerId = req.auth_context.actor_id;
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY);

  const { data } = await query.graph({
    entity: "wishlist_item",
    fields: ["product_id"],
    filters: { customer_id: customerId },
  });

  const productIds = data.map((item: { product_id: string }) => item.product_id);

  return res.json({ product_ids: productIds });
}

// POST /store/customers/me/wishlist — add a product to the wishlist.
export async function POST(
  req: AuthenticatedMedusaRequest<AddWishlistItemSchema>,
  res: MedusaResponse
) {
  const customerId = req.auth_context.actor_id;
  const { product_id } = req.validatedBody;

  const { result } = await addWishlistItemWorkflow(req.scope).run({
    input: { customer_id: customerId, product_id },
  });

  return res.json({ item: result.item });
}
