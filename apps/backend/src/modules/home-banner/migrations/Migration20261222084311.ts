import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261222084311 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "home_banner" add column if not exists "video_url" text null;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "home_banner" drop column if exists "video_url";`);
  }

}
