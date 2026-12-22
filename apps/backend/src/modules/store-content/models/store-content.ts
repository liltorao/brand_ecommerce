import { model } from "@medusajs/framework/utils";

// Operator-editable storefront copy, stored as one JSON document per key so a
// new block of content needs no migration. The only key today is "storefront"
// (see ../content.ts for its shape and defaults).
const StoreContent = model.define("store_content", {
  id: model.id().primaryKey(),
  key: model.text().unique(),
  value: model.json(),
});

export default StoreContent;
