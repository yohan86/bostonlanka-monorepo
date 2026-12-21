import AdBanner200 from "@/components/AdBanner200";
import AdBannerLandscape from "@/components/AdBannerLandscape";
import AdBannerSidebarSticky from "@/components/AdBannerSidebarSticky";
import BreakingNews from "@/components/BreakingNews";
import Politics from "@/components/Politics";
import VideoWall, { VideoItem } from "@/components/VideoWall";
import Weather from "@/components/Weather";
import { MOCK_POSTS } from "@/lib/mock-data";
import { getPostsByCategory } from "@/lib/posts";
import { fetchGraphQL } from "@/lib/wp-graphql";
import Image from "next/image";
import { NewsArticle } from "@/types/types";
import { GET_HOME_NEWS_QUERY } from "@/lib/queries";

interface NewsPostsResponse {
  breakingNews: {
    nodes: NewsArticle[];
  }
}



const MOCK_VIDEOS: VideoItem[] = [
  {
    id: "v1",
    title: "Boston Sri Lankan Independence Day Celebration 2026",
    youtubeId: "dQw4w9WgXcQ", // Replace with real YouTube video IDs
    date: "Sep 12, 2026",
  },
  {
    id: "v2",
    title: "Exclusive Interview with Community Leaders in New England",
    youtubeId: "3JZ_D3ELwOQ",
    date: "Sep 10, 2026",
  },
  {
    id: "v3",
    title: "Sri Lanka Cultural Show & Food Festival Highlights",
    youtubeId: "L_LUpnjgPso",
    date: "Sep 08, 2026",
  },
];

export default async function Home() {
  const data = await fetchGraphQL<NewsPostsResponse>(
    GET_HOME_NEWS_QUERY,
    {
      tags: ["posts", "home-news"],
      revalidate: 60, // Revalidate every 60 seconds
    }
  );
  const breakingNewsPosts = data.breakingNews?.nodes ?? [];

console.log("HOME DATA:", JSON.stringify(data, null, 2));
  return (
    <>

    <div className="flex w-full max-w-[94%] lg:max-w-[980px] xl:max-w-[1200px] mx-auto justify-between">
      <div className="flex flex-col w-full md:w-3/4">

      
      
      <div>
        <BreakingNews posts={breakingNewsPosts} />
      </div>
      {/* {posts['politics'].length > 0 && <div><AdBannerLandscape /><Politics articles={posts['politics']} /> </div>} */}
      <VideoWall videos={MOCK_VIDEOS} /> 
    </div>
    
      <div className="hidden md:flex flex-col gap-5 w-[200px]">
        <Weather />
        <AdBanner200 />
        <AdBannerSidebarSticky />
      </div>
    </div>
    </>
  );
}
