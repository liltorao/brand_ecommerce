import { loadEnv, defineConfig } from '@medusajs/framework/utils'

loadEnv(process.env.NODE_ENV || 'development', process.cwd())

module.exports = defineConfig({
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
      jwtSecret: process.env.JWT_SECRET,
      cookieSecret: process.env.COOKIE_SECRET,
    }
  },
  modules: [
    // File module — env-gated provider:
    //   • S3_BUCKET set  → S3-compatible object storage (AWS S3, Cloudflare R2,
    //     DigitalOcean Spaces, MinIO…). Uploads persist across deploys + serve
    //     from a CDN. Recommended for any real deployment.
    //   • otherwise      → local disk (apps/backend/static). Fine for dev only —
    //     the wrong-port fix (default backend_url :9000, server runs :9001) is
    //     kept via MEDUSA_BACKEND_URL.
    // The admin upload UI keeps absolute (S3/R2) URLs as-is, so switching is a
    // config-only change (see src/admin/lib/upload.ts).
    process.env.S3_BUCKET
      ? {
          resolve: "@medusajs/medusa/file",
          options: {
            providers: [
              {
                resolve: "@medusajs/medusa/file-s3",
                id: "s3",
                options: {
                  file_url: process.env.S3_FILE_URL,
                  access_key_id: process.env.S3_ACCESS_KEY_ID,
                  secret_access_key: process.env.S3_SECRET_ACCESS_KEY,
                  region: process.env.S3_REGION,
                  bucket: process.env.S3_BUCKET,
                  endpoint: process.env.S3_ENDPOINT,
                  // R2/MinIO usually need path-style addressing.
                  additional_client_config:
                    process.env.S3_FORCE_PATH_STYLE === "true"
                      ? { forcePathStyle: true }
                      : undefined,
                },
              },
            ],
          },
        }
      : {
          resolve: "@medusajs/medusa/file",
          options: {
            providers: [
              {
                resolve: "@medusajs/medusa/file-local",
                id: "local",
                options: {
                  backend_url: `${process.env.MEDUSA_BACKEND_URL || "http://localhost:9001"}/static`,
                },
              },
            ],
          },
        },
    { resolve: "./src/modules/wishlist" },
    { resolve: "./src/modules/product-review" },
    { resolve: "./src/modules/home-banner" },
    { resolve: "./src/modules/newsletter" },
  ]
})
