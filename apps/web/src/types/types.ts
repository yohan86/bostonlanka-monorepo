export interface Category{
    name: string;
    slug: string;
}
export interface NewsArticle {
  id: string;
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  content?: string;
  categories?: {
    nodes: Category[];
  };
  categorytwo?: string;
  publishedAt?: string;
  featuredImage: {
    node:{
       sourceUrl: string;
       altText: string;
    }
  },
  videourl?: string;  //temporary field to hold the video URL
  newsVideoDetails: {
    youtubeVideoUrl : string | null;
  } | null;
}

export interface VideoItem {
  id: string;
  title: string;
  youtubeId: string;
  thumbnailUrl: string;
}