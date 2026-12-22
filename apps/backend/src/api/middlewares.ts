import {
  defineMiddlewares,
  authenticate,
  validateAndTransformBody,
} from "@medusajs/framework/http";
import { AddWishlistItemSchema } from "./store/customers/me/wishlist/validators";
import { CreateReviewSchema } from "./store/products/[id]/reviews/validators";
import { SetReviewStatusSchema } from "./admin/product-reviews/[id]/status/validators";
import {
  CreateHomeBannerSchema,
  UpdateHomeBannerSchema,
} from "./admin/home-banners/validators";
import {
  CreateSocialPostSchema,
  UpdateSocialPostSchema,
} from "./admin/social-posts/validators";
import { SubscribeNewsletterSchema } from "./store/newsletter/validators";
import { SaveStorefrontContentSchema } from "./admin/store-content/validators";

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
    // Home banner create/update — /admin/* is auto-protected, validate body.
    {
      matcher: "/admin/home-banners",
      method: "POST",
      middlewares: [validateAndTransformBody(CreateHomeBannerSchema)],
    },
    {
      matcher: "/admin/home-banners/:id",
      method: "POST",
      middlewares: [validateAndTransformBody(UpdateHomeBannerSchema)],
    },
    // Customer outfit posts create/update — /admin/* is auto-protected.
    {
      matcher: "/admin/social-posts",
      method: "POST",
      middlewares: [validateAndTransformBody(CreateSocialPostSchema)],
    },
    {
      matcher: "/admin/social-posts/:id",
      method: "POST",
      middlewares: [validateAndTransformBody(UpdateSocialPostSchema)],
    },
    // Storefront copy — /admin/* is auto-protected, validate body.
    {
      matcher: "/admin/store-content",
      method: "POST",
      middlewares: [validateAndTransformBody(SaveStorefrontContentSchema)],
    },
    // Newsletter opt-in — public route, only validate the body.
    {
      matcher: "/store/newsletter",
      method: "POST",
      middlewares: [validateAndTransformBody(SubscribeNewsletterSchema)],
    },
  ],
});
