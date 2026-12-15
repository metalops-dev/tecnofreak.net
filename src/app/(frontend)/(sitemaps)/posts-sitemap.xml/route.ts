import config from "@payload-config";
import { unstable_cache } from "next/cache";
import { getServerSideSitemap } from "next-sitemap";
import { getPayload } from "payload";
import { siteConfig } from '@/utilities/siteConfig'

const getPostsSitemap = unstable_cache(
	async () => {
		const payload = await getPayload({ config });
		const SITE_URL = siteConfig.url;

		const results = await payload.find({
			collection: "posts",
			overrideAccess: false,
			draft: false,
			depth: 0,
			limit: 0,
			pagination: false,
			where: {
				_status: {
					equals: "published",
				},
			},
			select: {
				slug: true,
				updatedAt: true,
			},
		});

		const sitemap = results.docs
			? results.docs
					.filter((post) => Boolean(post?.slug))
					.map((post) => ({
						loc: `${SITE_URL}/${encodeURIComponent(post.slug!)}`,
						lastmod: post.updatedAt || undefined,
					}))
			: [];

		return sitemap;
	},
	["posts-sitemap"],
	{
		tags: ["posts-sitemap"],
	},
);

export async function GET() {
	const sitemap = await getPostsSitemap();

	return getServerSideSitemap(sitemap);
}
