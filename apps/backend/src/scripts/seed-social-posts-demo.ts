import { ExecArgs } from "@medusajs/framework/types";
import { SOCIAL_POST_MODULE } from "../modules/social-post";
import { createSocialPostWorkflow } from "../workflows/create-social-post";
import { deleteSocialPostWorkflow } from "../workflows/delete-social-post";
import { updateSocialPostWorkflow } from "../workflows/update-social-post";
import { revalidateStorefront } from "../lib/revalidate-storefront";

// Sample posts for reviewing the customer outfit strip on the home page
// before any real customer post exists. The photos are royalty-free Unsplash
// placeholders (apps/storefront/public/social/, see CREDITS.txt there): they
// are not customers of the store. So every sample carries the same obvious
// placeholder account name (it only shows how a name looks on the card) and
// no link. REMOVE THEM BEFORE LAUNCH.
//
// Add:    npx medusa exec ./src/scripts/seed-social-posts-demo.ts
// Remove: the same command with the env var SOCIAL_DEMO=remove
// Idempotent both ways; posts an operator added are never touched.

const DEMO_PREFIX = "/social/demo-outfit-";
const DEMO_COUNT = 8;
// Not an account: "account name" written as a handle.
const PLACEHOLDER_HANDLE = "ten_tai_khoan";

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
    // Samples created before the card showed an account name get one.
    for (const post of existing.filter((p) => !p.author_handle)) {
      await updateSocialPostWorkflow(container).run({
        input: { id: post.id, author_handle: PLACEHOLDER_HANDLE },
      });
    }

    const have = new Set(existing.map((p) => p.image_url));
    let created = 0;
    for (let n = 1; n <= DEMO_COUNT; n++) {
      const image_url = `${DEMO_PREFIX}${n}.jpg`;
      if (have.has(image_url)) {
        continue;
      }
      await createSocialPostWorkflow(container).run({
        input: {
          image_url,
          platform: "instagram",
          author_handle: PLACEHOLDER_HANDLE,
          // Unsplash License: free to use, no permission from a customer
          // involved.
          permission_confirmed: true,
          rank: n,
        },
      });
      created++;
    }
    log(
      created
        ? `Đã tạo ${created} bài mẫu (ảnh minh hoạ — xoá trước khi ra mắt).`
        : "Bài mẫu đã tồn tại, bỏ qua tạo mới."
    );
  }

  await revalidateStorefront(["social-posts"], logger);
}
