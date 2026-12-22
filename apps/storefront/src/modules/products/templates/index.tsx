import { getStorefrontContent } from "@lib/data/store-content"
import { Suspense } from "react"

import ImageGallery from "@modules/products/components/image-gallery"
import ProductActions from "@modules/products/components/product-actions"
import ProductOnboardingCta from "@modules/products/components/product-onboarding-cta"
import ProductDetails from "@modules/products/components/product-details"
import ReviewsSection from "@modules/products/components/reviews-section"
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

// PDP layout: breadcrumb → wide photo grid (scrolls with the page) | narrow
// pinned buy panel (name, rating, price, options, CTA, detail panels) →
// reviews → related products.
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
  const [reviewData, { free_shipping_label }] = await Promise.all([
    listProductReviews(product.id),
    getStorefrontContent(),
  ])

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
        className="content-container pt-5 pb-6 small:pb-10"
        data-testid="product-container"
      >
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-[11px] uppercase tracking-[0.1em] text-muted mb-5 whitespace-nowrap overflow-hidden"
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
          <span className="text-ink truncate">{product.title}</span>
        </nav>

        {/* The gallery takes the wide column and scrolls; the buy panel is
            pinned beside it until the photos run out. */}
        <div className="grid gap-8 small:grid-cols-[minmax(0,1fr)_minmax(340px,31%)] small:items-start small:gap-x-10 large:gap-x-16">
          <ImageGallery images={images} title={product.title} />

          <div className="flex flex-col gap-y-6 small:sticky small:top-28">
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
                  freeShippingLabel={free_shipping_label}
                />
              }
            >
              <ProductActionsWrapper
                id={product.id}
                region={region}
                freeShippingLabel={free_shipping_label}
              />
            </Suspense>
            <ProductDetails product={product} />
          </div>
        </div>

        <section
          id="reviews"
          aria-labelledby="reviews-heading"
          className="mt-16 small:mt-24 border-t border-line pt-10 scroll-mt-28"
        >
          <h2
            id="reviews-heading"
            className="font-display text-2xl small:text-[32px] font-normal uppercase text-ink mb-6"
          >
            Đánh giá
          </h2>
          <ReviewsSection reviewData={reviewData} />
        </section>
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
