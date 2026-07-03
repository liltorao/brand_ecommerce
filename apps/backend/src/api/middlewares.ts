import {
  defineMiddlewares,
  authenticate,
  validateAndTransformBody,
} from "@medusajs/framework/http";
import { AddWishlistItemSchema } from "./store/customers/me/wishlist/validators";
import { CreateReviewSchema } from "./store/products/[id]/reviews/validators";
import { SetReviewStatusSchema } from "./admin/product-reviews/[id]/status/validators";

export default defineMiddlewares({
  routes: [
    // Wishlist add — route is already auth-protected (/store/customers/me/*),
    // just validate the body.
    {
      matcher: "/store/customers/me/wishlist",
      method: "POST",
      middlewares: [validateAndTransformBody(AddWishlistItemSchema)],
    },
    // Product review create — /store/products/* is NOT auto-protected, so
    // require an authenticated customer, then validate the body.
    {
      matcher: "/store/products/:id/reviews",
      method: "POST",
      middlewares: [
        authenticate("customer", ["session", "bearer"]),
        validateAndTransformBody(CreateReviewSchema),
      ],
    },
    // Admin review moderation — /admin/* is auto-protected, validate body.
    {
      matcher: "/admin/product-reviews/:id/status",
      method: "POST",
      middlewares: [validateAndTransformBody(SetReviewStatusSchema)],
    },
  ],
});
