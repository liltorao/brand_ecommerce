import { model } from "@medusajs/framework/utils";

// A customer review for a product. product_id/customer_id are text references
// (no module link needed — reviews are queried by product_id within this
// module). `status` drives admin moderation; only "approved" reviews are
// exposed on the storefront.
const ProductReview = model.define("product_review", {
  id: model.id().primaryKey(),
  product_id: model.text(),
  customer_id: model.text().nullable(),
  customer_name: model.text().nullable(),
  rating: model.number(),
  title: model.text().nullable(),
  content: model.text().nullable(),
  images: model.json().nullable(),
  is_anonymous: model.boolean().default(false),
  status: model
    .enum(["pending", "approved", "rejected"])
    .default("pending"),
});

export default ProductReview;
