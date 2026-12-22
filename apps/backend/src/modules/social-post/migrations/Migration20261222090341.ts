import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261222090341 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table if not exists "social_post" ("id" text not null, "image_url" text not null, "platform" text check ("platform" in ('instagram', 'tiktok', 'facebook')) not null default 'instagram', "post_url" text null, "author_handle" text null, "caption" text null, "product_handles" text[] not null default '{}', "permission_confirmed" boolean not null default false, "rank" integer not null default 0, "is_active" boolean not null default true, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "social_post_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_social_post_deleted_at" ON "social_post" ("deleted_at") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "social_post" cascade;`);
  }

}
