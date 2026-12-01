import AdBanner200 from "@/components/AdBanner200";
import AdBannerLandscape from "@/components/AdBannerLandscape";
import AdBannerSidebarSticky from "@/components/AdBannerSidebarSticky";
import BreakingNews from "@/components/BreakingNews";
import Politics from "@/components/Politics";
import VideoWall, { VideoItem } from "@/components/VideoWall";
import Weather from "@/components/Weather";
import { MOCK_POSTS } from "@/lib/mock-data";
import { fetchGraphQL } from "@/lib/wp-graphql";
import Image from "next/image";

interface NewsPost {
  id: string;
  title: string;
  slug: string;
  featuredImage: {
    node: {
      sourceUrl: string;
      altText: string | null;
    } | null;
  } | null;
  newsVideoDetails: {
    youtubeVideoUrl : string | null;
  } | null;
}

interface NewsPostsResponse {
  posts: {
    nodes: NewsPost[];
  }
}

const GET_LATEST_NEWS =`
  query GetLatestNews {
    posts(first: 10){
      nodes{
        id
        title
        slug
        featuredImage{
          node{
            sourceUrl
            altText
          }
        }
        newsVideoDetails{
          youtubeVideoUrl
        }
      }
    }
  }
`;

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
  const data = await fetchGraphQL<NewsPostsResponse>(GET_LATEST_NEWS, {
    tags: ["posts", "home-news"],
    revalidate: 60, // Revalidate every 60 seconds
  });
  const newsposts = data.posts.nodes;

  const posts = MOCK_POSTS.reduce((acc, post) => {
    if (!acc[post.category]) {
      acc[post.category] = [];
    }
    acc[post.category].push(post);
    return acc;
  }, {} as Record<string, typeof MOCK_POSTS>);


  return (
    <>
    <div className="flex w-full max-w-[94%] lg:max-w-[980px] xl:max-w-[1200px] mx-auto justify-between">
      <div className="flex flex-col w-full md:w-3/4">

      {newsposts.length > 0 && (
        <div>
          {newsposts.map((post)=> (
            <div key={post.id} className="mb-5">
              <h2 className="text-[18px] md:text-xl font-bold pb-3">{post.title}</h2>
              {"dsd"+post.featuredImage?.node?.sourceUrl}
              {post.featuredImage?.node?.sourceUrl && (
                <div className="mb-3 relative w-[600px] h-[200px] md:h-[400px]">
                <Image 
                src={post.featuredImage.node.sourceUrl}
                alt={post.featuredImage.node.altText || ""}
                width={600}
                height={400}
                style={{
                      width: '100%',
                      maxWidth: '480px',
                      height: 'auto',
                      display: 'block',
                      marginBottom: '0.75rem',
                    }}
                />
                </div>
              ) }
            </div>
          ))}
        </div>
      )}
      
      <div><BreakingNews /></div>
      {posts['politics'].length > 0 && <div><AdBannerLandscape /><Politics articles={posts['politics']} /> </div>}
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
