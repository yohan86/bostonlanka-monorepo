import TwoColsPostCard from "./TwoColsPostCard";
import OneColPostCard from "./OneColPostCard";
import CategoryFooterLink from "./CategoryFooterLink";
import { NewsArticle } from "@/types/types";

const BreakingNews = ({posts}: {posts: NewsArticle[]}) => {
  const lgposts = posts.filter(post => post.categories?.nodes.some(category => category.slug === "breakingnews-large"));
  const smposts = posts.filter((post) => {
    const slugs = post.categories?.nodes.map((category) => category.slug) || [];
    return slugs.includes("breakingnews") && !slugs.includes("breakingnews-large");
  });
  return (
    <div className="flex flex-col w-full">
      <h2 className="font-medium text-2xl w-full pb-3 mb-5 uppercase b-line">Breaking News</h2>
      <div className="flex flex-col w-full">
          {lgposts.map((post)=>(
           <TwoColsPostCard post={post} key={post.slug} />
          ))}
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 w-full gap-3 mt-12">
          {smposts.map((post)=> (
            <OneColPostCard key={post.slug} post={post} />
          ))}
      </div>
      <CategoryFooterLink categoryName="Breaking news" categorySlug="breakingnews" />
    </div>
  )
}

export default BreakingNews