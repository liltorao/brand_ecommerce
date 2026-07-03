import { HttpTypes } from "@medusajs/types";

export const isSimpleProduct = (product: HttpTypes.StoreProduct): boolean => {
    return product.options?.length === 1 && product.options[0].values?.length === 1;
}

// A product is purchasable in the active region only when a variant carries a
// calculated price — used to keep unpriced demo seed products off VN listings.
export const hasPrice = (product: HttpTypes.StoreProduct): boolean =>
    (product.variants ?? []).some(
        (v) => v.calculated_price?.calculated_amount != null
    );