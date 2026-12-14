import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TYPE "public"."enum_posts_featured_product_mode" AS ENUM ('random', 'manual');
    CREATE TYPE "public"."enum__posts_v_version_featured_product_mode" AS ENUM ('random', 'manual');
    ALTER TABLE "posts" ADD COLUMN "featured_product_mode" "enum_posts_featured_product_mode" DEFAULT 'random';
    ALTER TABLE "_posts_v" ADD COLUMN "version_featured_product_mode" "enum__posts_v_version_featured_product_mode" DEFAULT 'random';
    UPDATE "posts" SET "featured_product_mode" = 'manual'
      WHERE EXISTS (SELECT 1 FROM "posts_rels" WHERE "parent_id" = "posts"."id" AND "path" = 'affiliateProducts');
    UPDATE "_posts_v" SET "version_featured_product_mode" = 'manual'
      WHERE EXISTS (SELECT 1 FROM "_posts_v_rels" WHERE "parent_id" = "_posts_v"."id" AND "path" IN ('affiliateProducts', 'version.affiliateProducts'));
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "posts" DROP COLUMN "featured_product_mode";
    ALTER TABLE "_posts_v" DROP COLUMN "version_featured_product_mode";
    DROP TYPE "public"."enum_posts_featured_product_mode";
    DROP TYPE "public"."enum__posts_v_version_featured_product_mode";
  `)
}
