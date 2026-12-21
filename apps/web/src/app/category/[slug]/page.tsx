// app/category/[slug]/page.tsx
import { notFound } from "next/navigation";
import { GET_CATEGORY_POSTS_QUERY } from "@/lib/queries";
import { NewsArticle } from "@/types/types";
import OneColPostCard from "@/components/OneColPostCard";
import { fetchGraphQL } from "@/lib/wp-graphql";

const GET_ALL_CATEGORY_SLUGS_QUERY = `
  query GetAllCategorySlugs {
    categories(first: 100){
      nodes{
        slug
      }
    }
  }
`;
interface AllCategoriesResponse {
  categories: {
    nodes: Array<{slug: string}>;
  }
}
interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

interface CategoryPostsResponse {
  category: {
    id: string;
    name: string;
    slug: string;
    description?: string | null;
  } | null;
  posts: {
    pageInfo: {
      hasNextPage: boolean;
      endCursor: string | null;
    };
    nodes: NewsArticle[];
  };
}


export async function generateStaticParams() {
  const data = await fetchGraphQL<AllCategoriesResponse>(
    GET_ALL_CATEGORY_SLUGS_QUERY,
    {revalidate: 3600}
  );
  //Boolean(slug) removes empty, null, or undefined values
  const slugs = (data.categories?.nodes ?? []).map((category) => category.slug).filter((slug): slug is string => Boolean(slug));
   return slugs.map((slug) => ({ slug }));


}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;

  const data = await fetchGraphQL<CategoryPostsResponse>(
    GET_CATEGORY_POSTS_QUERY,
    {
      variables: {
        categoryId: slug,
        categorySlug: slug,
        first: 12, 
    },
      tags: ["posts", `category-${slug}`],
      revalidate: 60,
    }
  );

  if (!data.category) {
    notFound();
  }

  const posts = data.posts?.nodes ?? [];

  return (
    <main className="container mx-auto px-4 py-6">
      <h1 className="font-medium text-2xl md:text-3xl uppercase pb-3 mb-6 b-line">
        {data.category.name}
      </h1>

      {posts.length === 0 ? (
        <p>No posts found in this category.</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {posts.map((post) => (
            <OneColPostCard key={post.slug} post={post} />
          ))}
        </div>
      )}
    </main>
  );
}