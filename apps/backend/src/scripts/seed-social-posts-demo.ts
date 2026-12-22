import { ExecArgs } from "@medusajs/framework/types";
import { SOCIAL_POST_MODULE } from "../modules/social-post";
import { createSocialPostWorkflow } from "../workflows/create-social-post";
import { deleteSocialPostWorkflow } from "../workflows/delete-social-post";
import { revalidateStorefront } from "../lib/revalidate-storefront";

// Sample posts for reviewing the customer outfit strip on the home page
// before any real customer post exists. The photos are royalty-free Unsplash
// placeholders (apps/storefront/public/social/, see CREDITS.txt there): they
// are not customers and do not show the store's products, so the posts carry
// no account name and no link, and the tagged products only demonstrate the
// layout. REMOVE THEM BEFORE LAUNCH.
//
// Add:    npx medusa exec ./src/scripts/seed-social-posts-demo.ts
// Remove: the same command with the env var SOCIAL_DEMO=remove
// Idempotent both ways; posts an operator added are never touched.

const DEMO_PREFIX = "/social/demo-outfit-";

const DEMO_POSTS: { n: number; products: string[] }[] = [
  { n: 1, products: ["blazer-oversize-be-nu"] },
  { n: 2, products: ["cardigan-len-kem-nu", "so-mi-lua-nu"] },
  { n: 3, products: ["ao-polo-cotton-cao-cap"] },
  { n: 4, products: ["ao-khoac-da-dang-dai-nam"] },
  { n: 5, products: ["so-mi-oxford-dai-tay-nam"] },
  { n: 6, products: ["hoodie-ni-bong-unisex"] },
  { n: 7, products: ["hoodie-zip-basic", "ao-thun-cotton-basic-nam"] },
  { n: 8, products: ["ao-thun-oversize-nu"] },
];

export default async function seedSocialPostsDemo({ container }: ExecArgs) {
  const logger = container.resolve("logger");
  const log = (message: string) => logger.info(`[seed-social-demo] ${message}`);
  const service = container.resolve(SOCIAL_POST_MODULE);

  const existing = (await service.listSocialPosts({})).filter((p) =>
    p.image_url.startsWith(DEMO_PREFIX)
  );

  if (process.env.SOCIAL_DEMO === "remove") {
    for (const post of existing) {
      await deleteSocialPostWorkflow(container).run({ input: { id: post.id } });
    }
    log(`Đã xoá ${existing.length} bài mẫu.`);
  } else {
    const have = new Set(existing.map((p) => p.image_url));
    let created = 0;
    for (const demo of DEMO_POSTS) {
      const image_url = `${DEMO_PREFIX}${demo.n}.jpg`;
      if (have.has(image_url)) {
        continue;
      }
      await createSocialPostWorkflow(container).run({
        input: {
          image_url,
          platform: "instagram",
          caption: "Ảnh minh hoạ",
          product_handles: demo.products,
          // Unsplash License: free to use, no permission from a customer
          // involved.
          permission_confirmed: true,
          rank: demo.n,
        },
      });
      created++;
    }
    log(
      created
        ? `Đã tạo ${created} bài mẫu (ảnh minh hoạ — xoá trước khi ra mắt).`
        : "Bài mẫu đã tồn tại, bỏ qua."
    );
  }

  await revalidateStorefront(["social-posts"], logger);
}
