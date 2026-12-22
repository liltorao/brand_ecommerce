import { Module } from "@medusajs/framework/utils";
import SocialPostModuleService from "./service";

// Module name MUST be camelCase (dashes break container resolution).
export const SOCIAL_POST_MODULE = "socialPost";

export default Module(SOCIAL_POST_MODULE, {
  service: SocialPostModuleService,
});
