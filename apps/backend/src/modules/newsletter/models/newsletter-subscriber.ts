import { model } from "@medusajs/framework/utils";

// A newsletter opt-in captured from the storefront (home "Đăng ký nhận ưu đãi"
// form). Email is unique so re-subscribing is idempotent; source records where
// the signup came from (e.g. "home") for basic attribution.
const NewsletterSubscriber = model
  .define("newsletter_subscriber", {
    id: model.id().primaryKey(),
    email: model.text(),
    source: model.text().nullable(),
  })
  .indexes([
    {
      on: ["email"],
      unique: true,
    },
  ]);

export default NewsletterSubscriber;
