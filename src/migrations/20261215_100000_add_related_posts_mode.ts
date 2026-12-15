import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TYPE "public"."enum_posts_related_posts_mode" AS ENUM ('random', 'manual');
    CREATE TYPE "public"."enum__posts_v_version_related_posts_mode" AS ENUM ('random', 'manual');
    ALTER TABLE "posts" ADD COLUMN "related_posts_mode" "enum_posts_related_posts_mode" DEFAULT 'random';
    ALTER TABLE "_posts_v" ADD COLUMN "version_related_posts_mode" "enum__posts_v_version_related_posts_mode" DEFAULT 'random';
    UPDATE "posts" SET "related_posts_mode" = 'manual'
      WHERE EXISTS (SELECT 1 FROM "posts_rels" WHERE "parent_id" = "posts"."id" AND "path" = 'relatedPosts');
    UPDATE "_posts_v" SET "version_related_posts_mode" = 'manual'
      WHERE EXISTS (SELECT 1 FROM "_posts_v_rels" WHERE "parent_id" = "_posts_v"."id" AND "path" IN ('relatedPosts', 'version.relatedPosts'));
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "posts" DROP COLUMN "related_posts_mode";
    ALTER TABLE "_posts_v" DROP COLUMN "version_related_posts_mode";
    DROP TYPE "public"."enum_posts_related_posts_mode";
    DROP TYPE "public"."enum__posts_v_version_related_posts_mode";
  `)
}
