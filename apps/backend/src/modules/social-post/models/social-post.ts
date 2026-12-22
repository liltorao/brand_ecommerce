import { model } from "@medusajs/framework/utils";

// One outfit photo a customer posted on social media wearing the brand,
// picked by an operator for the "outfit feed" on the storefront home page.
// The photo is uploaded through the File module and stored as a URL;
// post_url points back to the original post and author_handle credits its
// owner. product_handles lists the products worn (storefront product handles,
// kept as text like the wishlist and review modules — no module link).
// permission_confirmed records that the owner agreed to the photo being shown.
const SocialPost = model.define("social_post", {
  id: model.id().primaryKey(),
  image_url: model.text(),
  platform: model.enum(["instagram", "tiktok", "facebook"]).default("instagram"),
  post_url: model.text().nullable(),
  author_handle: model.text().nullable(),
  caption: model.text().nullable(),
  product_handles: model.array().default([]),
  permission_confirmed: model.boolean().default(false),
  rank: model.number().default(0),
  is_active: model.boolean().default(true),
});

export default SocialPost;
