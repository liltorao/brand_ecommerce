import { Module } from "@medusajs/framework/utils";
import NewsletterModuleService from "./service";

// Module name MUST be camelCase (dashes break container resolution).
export const NEWSLETTER_MODULE = "newsletterSubscriber";

export default Module(NEWSLETTER_MODULE, {
  service: NewsletterModuleService,
});
