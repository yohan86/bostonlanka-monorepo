import {NewsArticle} from '@/types/types';


export function getPostsByCategory(
    posts: NewsArticle[],
    categorySlug: string,
    limit: 4
): NewsArticle[] {
    return posts
    .filter((post)=> post.categories?.nodes.some((category) => category.slug === categorySlug) )
    .slice(0, limit);
}