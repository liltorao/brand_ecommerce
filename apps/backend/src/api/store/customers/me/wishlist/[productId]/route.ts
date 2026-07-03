import {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http";
import { removeWishlistItemWorkflow } from "../../../../../../workflows/remove-wishlist-item";

// DELETE /store/customers/me/wishlist/:productId — remove a product from the
// authenticated customer's wishlist.
export async function DELETE(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) {
  const customerId = req.auth_context.actor_id;
  const { productId } = req.params;

  await removeWishlistItemWorkflow(req.scope).run({
    input: { customer_id: customerId, product_id: productId },
  });

  return res.json({ success: true });
}
