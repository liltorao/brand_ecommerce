import { model } from "@medusajs/framework/utils";

// A single home-page hero/campaign banner configured from the admin dashboard
// (e.g. a "Sale 20%" campaign). The image is uploaded via the File module and
// stored here as a URL; link_url is a free-form storefront path/URL so a banner
// can point at a collection, category, the store, or any page. Scheduling
// (is_active + optional starts_at/ends_at) lets time-bound sales auto show/hide.
const HomeBanner = model.define("home_banner", {
  id: model.id().primaryKey(),
  title: model.text(),
  eyebrow: model.text().nullable(),
  subtitle: model.text().nullable(),
  cta_label: model.text().nullable(),
  image_url: model.text(),
  // Optional muted loop played over the image on the storefront hero.
  video_url: model.text().nullable(),
  link_url: model.text(),
  rank: model.number().default(0),
  is_active: model.boolean().default(true),
  starts_at: model.dateTime().nullable(),
  ends_at: model.dateTime().nullable(),
});

export default HomeBanner;
