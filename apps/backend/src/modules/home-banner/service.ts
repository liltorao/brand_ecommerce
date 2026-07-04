import { MedusaService } from "@medusajs/framework/utils";
import HomeBanner from "./models/home-banner";

// Auto-generates CRUD for HomeBanner (createHomeBanners, listHomeBanners,
// updateHomeBanners, deleteHomeBanners, restoreHomeBanners, ...). Business
// logic lives in workflows, not here.
class HomeBannerModuleService extends MedusaService({
  HomeBanner,
}) {}

export default HomeBannerModuleService;
