import { MedusaService } from "@medusajs/framework/utils";
import StoreContent from "./models/store-content";
import {
  DEFAULT_STOREFRONT_CONTENT,
  STOREFRONT_CONTENT_KEY,
  StorefrontContent,
} from "./content";

// Auto-generates CRUD for StoreContent. Writes go through a workflow; the one
// extra method here is a read helper shared by the store and admin routes.
class StoreContentModuleService extends MedusaService({
  StoreContent,
}) {
  // The saved storefront copy, with defaults filling any block not saved yet.
  // The story block is merged field by field so a field added after the
  // document was saved (such as its video) still gets its default.
  async retrieveStorefrontContent(): Promise<StorefrontContent> {
    const [row] = await this.listStoreContents({ key: STOREFRONT_CONTENT_KEY });
    const saved = (row?.value ?? {}) as Partial<StorefrontContent>;
    return {
      ...DEFAULT_STOREFRONT_CONTENT,
      ...saved,
      story: { ...DEFAULT_STOREFRONT_CONTENT.story, ...(saved.story ?? {}) },
      social: { ...DEFAULT_STOREFRONT_CONTENT.social, ...(saved.social ?? {}) },
    };
  }
}

export default StoreContentModuleService;
