import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk";
import { STORE_CONTENT_MODULE } from "../../modules/store-content";
import {
  STOREFRONT_CONTENT_KEY,
  StorefrontContent,
} from "../../modules/store-content/content";

export type SaveStorefrontContentInput = StorefrontContent;

type Undo = { id: string; previous: Record<string, unknown> | null };

// Creates or replaces the single "storefront" content document. On rollback
// the previous document is restored, or the row removed if it was new.
export const saveStorefrontContentStep = createStep(
  "save-storefront-content",
  async (input: SaveStorefrontContentInput, { container }) => {
    const service = container.resolve(STORE_CONTENT_MODULE);
    const [existing] = await service.listStoreContents({
      key: STOREFRONT_CONTENT_KEY,
    });

    if (existing) {
      await service.updateStoreContents({ id: existing.id, value: input });
      return new StepResponse(input, {
        id: existing.id,
        previous: existing.value,
      } as Undo);
    }

    const created = await service.createStoreContents({
      key: STOREFRONT_CONTENT_KEY,
      value: input,
    });
    return new StepResponse(input, { id: created.id, previous: null } as Undo);
  },
  async (undo: Undo | undefined, { container }) => {
    if (!undo) {
      return;
    }
    const service = container.resolve(STORE_CONTENT_MODULE);
    if (undo.previous) {
      await service.updateStoreContents({ id: undo.id, value: undo.previous });
    } else {
      await service.deleteStoreContents(undo.id);
    }
  }
);
