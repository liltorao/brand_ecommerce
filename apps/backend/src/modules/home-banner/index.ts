import { Module } from "@medusajs/framework/utils";
import HomeBannerModuleService from "./service";

// Module name MUST be camelCase (dashes break container resolution).
export const HOME_BANNER_MODULE = "homeBanner";

export default Module(HOME_BANNER_MODULE, {
  service: HomeBannerModuleService,
});
