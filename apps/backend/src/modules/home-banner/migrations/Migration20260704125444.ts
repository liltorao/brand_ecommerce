import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20260704125444 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table if not exists "home_banner" ("id" text not null, "title" text not null, "eyebrow" text null, "subtitle" text null, "cta_label" text null, "image_url" text not null, "link_url" text not null, "rank" integer not null default 0, "is_active" boolean not null default true, "starts_at" timestamptz null, "ends_at" timestamptz null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "home_banner_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_home_banner_deleted_at" ON "home_banner" ("deleted_at") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "home_banner" cascade;`);
  }

}
