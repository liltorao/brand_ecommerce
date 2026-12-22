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
    // File module: the default local provider's backend_url is :9000, but this
    // server runs on :9001 — configure it so uploaded file URLs (banner images)
    // point at the right origin. Override MEDUSA_BACKEND_URL in prod.
    {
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
    { resolve: "./src/modules/store-content" },
    { resolve: "./src/modules/social-post" },
  ]
})
