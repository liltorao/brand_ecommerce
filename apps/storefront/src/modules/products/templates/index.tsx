import { Suspense } from "react"

import ImageGallery from "@modules/products/components/image-gallery"
import ProductActions from "@modules/products/components/product-actions"
import ProductOnboardingCta from "@modules/products/components/product-onboarding-cta"
import ProductTabs from "@modules/products/components/product-tabs"
import RelatedProducts from "@modules/products/components/related-products"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ProductInfo from "@modules/products/templates/product-info"
import SkeletonRelatedProducts from "@modules/skeletons/templates/skeleton-related-products"
import { notFound } from "next/navigation"
import { HttpTypes } from "@medusajs/types"

import { listProductReviews } from "@lib/data/reviews"
import { getBaseURL } from "@lib/util/env"
import { ROUTES } from "@lib/routes"
import { breadcrumbJsonLd, productJsonLd } from "@lib/util/structured-data"
import JsonLd from "@modules/common/components/json-ld"
import ProductActionsWrapper from "./product-actions-wrapper"

type ProductTemplateProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  countryCode: string
  images: HttpTypes.StoreProductImage[]
}

// PDP layout (design_handoff wireframe screen 03): breadcrumb → thumbnail
// rail + main image | sticky info panel (name/rating/price/swatch/size/CTA)
// → tab strip (Mô tả/Chất liệu/Đánh giá) → related products.
const ProductTemplate = async ({
  product,
  region,
  countryCode,
  images,
}: ProductTemplateProps) => {
  if (!product || !product.id) {
    return notFound()
  }

  const primaryCategory = product.categories?.[0]
  const reviewData = await listProductReviews(product.id)

  // SEO structured data (schema.org). AggregateRating is powered by the
  // productReview backend module; Offer price comes from the region variant price.
  const base = getBaseURL()
  const breadcrumbItems = [
    { name: "Trang chủ", url: `${base}/${countryCode}` },
    ...(primaryCategory
      ? [
          {
            name: primaryCategory.name,
            url: `${base}/${countryCode}/categories/${primaryCategory.handle}`,
          },
        ]
      : []),
    {
      name: product.title,
      url: `${base}/${countryCode}/products/${product.handle}`,
    },
  ]

  return (
    <>
      <JsonLd
        data={productJsonLd({
          product,
          countryCode,
          averageRating: reviewData.average_rating,
          reviewCount: reviewData.count,
        })}
      />
      <JsonLd data={breadcrumbJsonLd(breadcrumbItems)} />
      <ProductOnboardingCta />

      <div
        className="content-container py-6 small:py-10"
        data-testid="product-container"
      >
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs text-muted mb-6"
        >
          <LocalizedClientLink
            href="/"
            className="hover:text-ink transition-colors"
          >
            Trang chủ
          </LocalizedClientLink>
          {primaryCategory && (
            <>
              <span>/</span>
              <LocalizedClientLink
                href={ROUTES.category(primaryCategory.handle)}
                className="hover:text-ink transition-colors"
              >
                {primaryCategory.name}
              </LocalizedClientLink>
            </>
          )}
          <span>/</span>
          <span className="text-ink font-medium truncate">{product.title}</span>
        </nav>

        {/* Gallery column capped so a 3:4 image + the buy panel fit above the
            fold without scrolling; both columns centered for balance. */}
        <div className="grid gap-8 small:grid-cols-[minmax(0,545px)_400px] small:items-start small:justify-center small:gap-12">
          <ImageGallery images={images} title={product.title} />

          <div className="flex flex-col gap-y-6 small:sticky small:top-24">
            <ProductInfo
              product={product}
              averageRating={reviewData.average_rating}
              reviewCount={reviewData.count}
            />
            <Suspense
              fallback={
                <ProductActions
                  disabled={true}
                  product={product}
                  region={region}
                />
              }
            >
              <ProductActionsWrapper id={product.id} region={region} />
            </Suspense>
          </div>
        </div>

        <div className="mt-14 small:mt-20">
          <ProductTabs product={product} reviewData={reviewData} />
        </div>
      </div>

      <div
        className="content-container my-16 small:my-24"
        data-testid="related-products-container"
      >
        <Suspense fallback={<SkeletonRelatedProducts />}>
          <RelatedProducts product={product} countryCode={countryCode} />
        </Suspense>
      </div>
    </>
  )
}

export default ProductTemplate
