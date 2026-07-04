import { ExecArgs } from "@medusajs/framework/types";
import { updateStoresWorkflow } from "@medusajs/medusa/core-flows";

// Sets the store display name to the brand "Puzzles". Idempotent — safe to
// re-run. Run once on existing DBs after the Routine→Puzzles rebrand:
//   npx medusa exec ./src/scripts/set-store-name.ts
const STORE_NAME = "Puzzles";

export default async function setStoreName({ container }: ExecArgs) {
  const query = container.resolve("query");
  const { data: stores } = await query.graph({
    entity: "store",
    fields: ["id", "name"],
  });
  const store = stores[0];
  if (!store) {
    console.log("[set-store-name] No store found.");
    return;
  }
  if (store.name === STORE_NAME) {
    console.log(`[set-store-name] Already "${STORE_NAME}".`);
    return;
  }
  await updateStoresWorkflow(container).run({
    input: { selector: { id: store.id }, update: { name: STORE_NAME } },
  });
  console.log(`[set-store-name] "${store.name}" -> "${STORE_NAME}".`);
}
