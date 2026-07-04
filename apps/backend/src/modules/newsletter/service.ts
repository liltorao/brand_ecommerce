import { MedusaService } from "@medusajs/framework/utils";
import NewsletterSubscriber from "./models/newsletter-subscriber";

// Auto-generates CRUD for NewsletterSubscriber (createNewsletterSubscribers,
// listNewsletterSubscribers, ...). Business logic lives in workflows.
class NewsletterModuleService extends MedusaService({
  NewsletterSubscriber,
}) {}

export default NewsletterModuleService;
