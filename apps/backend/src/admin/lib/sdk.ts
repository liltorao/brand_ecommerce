import Medusa from "@medusajs/js-sdk";

// Admin dashboard SDK client (session auth). Used by custom admin UI routes to
// call custom backend API routes via sdk.client.fetch().
export const sdk = new Medusa({
  baseUrl: import.meta.env.VITE_BACKEND_URL || "/",
  debug: import.meta.env.DEV,
  auth: {
    type: "session",
  },
});
