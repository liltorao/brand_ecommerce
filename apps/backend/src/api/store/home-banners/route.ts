import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { HOME_BANNER_MODULE } from "../../../modules/home-banner";

type HomeBannerRecord = {
  starts_at: string | Date | null;
  ends_at: string | Date | null;
};

// A banner shows when it's active AND (now is within its schedule window).
// null start/end = open-ended on that side.
function isLive(banner: HomeBannerRecord, now: number): boolean {
  const start = banner.starts_at ? new Date(banner.starts_at).getTime() : null;
  const end = banner.ends_at ? new Date(banner.ends_at).getTime() : null;
  if (start !== null && now < start) {
    return false;
  }
  if (end !== null && now > end) {
    return false;
  }
  return true;
}

// GET /store/home-banners — public list of live hero/campaign banners for the
// storefront, ordered by rank. Requires the publishable API key (added by the
// SDK). Schedule filtering is done here since it's the module's own small data.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const service = req.scope.resolve(HOME_BANNER_MODULE);

  const banners = await service.listHomeBanners(
    { is_active: true },
    { order: { rank: "ASC", created_at: "DESC" } }
  );

  const now = Date.now();
  const live = banners.filter((b: HomeBannerRecord) => isLive(b, now));

  return res.json({ banners: live });
}
