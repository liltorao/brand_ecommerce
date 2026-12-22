import { MedusaService } from "@medusajs/framework/utils";
import SocialPost from "./models/social-post";

// Auto-generates CRUD for SocialPost (createSocialPosts, listSocialPosts,
// updateSocialPosts, deleteSocialPosts, restoreSocialPosts, ...). Business
// logic lives in workflows, not here.
class SocialPostModuleService extends MedusaService({
  SocialPost,
}) {}

export default SocialPostModuleService;
