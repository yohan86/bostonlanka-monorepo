// apps/web/src/app/post/[slug]/page.tsx

import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import AdBannerSidebarSticky from "@/components/AdBannerSidebarSticky";
import { NewsArticle } from "@/types/types";
import AdBannerLandscape from "@/components/AdBannerLandscape";
import { getImageUrl } from "@/lib/prefix";
import { fetchGraphQL } from "@/lib/wp-graphql";
import { GET_ALL_POST_SLUGS_QUERY, GET_POST_BY_SLUG_QUERY } from "@/lib/queries";


interface AllPostSlugsResponse {
  posts:{
    nodes: Array<{slug: string | null}>;
  }
}

interface PostPageProps {
  params: Promise<{ slug: string }>;
}
interface PostBySlugResponse {
  post: NewsArticle | null;
}

function safeDecode(slug: string): string {
  try {
    return decodeURIComponent(slug);
  } catch {
    return slug;
  }
}

export async function generateStaticParams() {
  const data = await fetchGraphQL<AllPostSlugsResponse>(
    GET_ALL_POST_SLUGS_QUERY,
    { revalidate: 3600 }
  );

  const rawSlugs = (data.posts?.nodes ?? [])
    .map((post) => post.slug)
    .filter((slug): slug is string => Boolean(slug && slug.length > 0));

  // Generate decoded, lowercase-encoded, and uppercase-encoded variants
  // so Next.js matches regardless of how WordPress or the browser formats Sinhala URLs
  const allSlugVariants = new Set<string>();

  for (const slug of rawSlugs) {
    const decoded = safeDecode(slug);
    const encoded = encodeURIComponent(decoded);

    allSlugVariants.add(slug);                 // Whatever WP returned
    allSlugVariants.add(decoded);              // Raw Sinhala Unicode
    allSlugVariants.add(encoded);              // Uppercase %E0%B7... (JS standard)
    allSlugVariants.add(encoded.toLowerCase());// Lowercase %e0%b7... (WordPress standard)
  }

  return Array.from(allSlugVariants).map((slug) => ({ slug }));
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug: rawSlug } = await params;
  const decodedSlug = safeDecode(rawSlug);

  // WordPress stores Sinhala slugs in lowercase percent-encoding;
  // try the raw/decoded slug first, or pass the format your WPGraphQL expects
  const wpSlug = encodeURIComponent(decodedSlug).toLowerCase();

  const data = await fetchGraphQL<PostBySlugResponse>(
    GET_POST_BY_SLUG_QUERY,
    {
      variables: { slug: wpSlug }, // Change to `decodedSlug` if your WP stores raw Unicode
      tags: ["post", `post-${wpSlug}`],
      revalidate: 60,
    }
  );

  const post = data.post;

  if (!post) {
    notFound();
  }
  // Match the route slug against article.slug
 

  const formattedDate = new Date(post.date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const postintro = (post.content)?.replace(/<[^>]*>/g, "").trim();

  return (
    <main className="container flex py-8 items-center justify-between">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 w-full">
        <article className="lg:col-span-9 flex flex-col gap-3">
            <div>
                {/* Category link takes you back to category archive */}
                <Link
                href={`/category/${post.categories?.nodes[0]?.name }`}
                className="text-xs font-bold uppercase tracking-wider text-site-red hover:underline mb-2 inline-block"
                >
                {post.categories?.nodes[0]?.name || "Uncategorized"}
                </Link>

                <h1 className="text-xl md:text-3xl font-extrabold text-slate-900 leading-tight">
                {post.title}
                </h1>

                <time className="text-xs text-slate-400 mt-3 block">
                Published on {formattedDate}
                </time>
            </div>
            <div className="block lg:hidden mb-3 justify-center">
                <AdBannerLandscape />
            </div>
          {post.featuredImage?.node.sourceUrl && ( 
          <div className="relative w-full h-[280px] sm:h-[420px] rounded-lg overflow-hidden bg-slate-100">
            <Image
              src={getImageUrl(post.featuredImage.node.sourceUrl)}
              alt={post.featuredImage.node.altText || post.title}
              fill
              priority
              className="object-cover"
            />
          </div>
          )}

          <div className="prose max-w-none text-slate-800 text-sm md:text-base leading-relaxed whitespace-pre-line border-t border-slate-100 md:pt-6">
            {postintro}
          </div>
        </article>

        <aside className="hidden md:block lg:col-span-3 flex flex-col items-center">
          <AdBannerSidebarSticky width="w-full max-w-[200px]" />
        </aside>
      </div>
    </main>
  );
}