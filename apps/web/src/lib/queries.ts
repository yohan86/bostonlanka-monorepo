
export const POST_CARD_FIELDS_FRAGMENT = `
    fragment PostCardFields on Post {
        id
        title
        slug
        date
        excerpt
        featuredImage {
            node {
            sourceUrl
            altText
            }
        }
        categories {
            nodes {
            name
            slug
            }
        }
        newsVideoDetails {
            youtubeVideoUrl
        }
    }
`;
export const GET_HOME_NEWS_QUERY = `
query GetHomePageNews{
    breakingNews: posts(
        first: 6
        where: { categoryName: "breakingnews", status: PUBLISH, orderby: { field: DATE, order: DESC }}
    ){
        nodes {
            ...PostCardFields
        }
    },
    thumbScroller: posts(
        first: 12
        where: { categoryName: "breakingnews", status: PUBLISH, orderby: { field: DATE, order: DESC }}
    ){
        nodes {
            ...PostCardFields
        }
    }
  
}

${POST_CARD_FIELDS_FRAGMENT}

`;
//category page query to fetch posts by category slug
export const GET_CATEGORY_POSTS_QUERY = `
  query GetCategoryPosts(
    $categoryId: ID!
    $categorySlug: String!
    $first: Int = 12
    $after: String
  ) {
    category(id: $categoryId, idType: SLUG) {
      id
      name
      slug
      description
    }
    posts(
      first: $first
      after: $after
      where: {
        categoryName: $categorySlug
        status: PUBLISH
        orderby: { field: DATE, order: DESC }
      }
    ) {
      pageInfo {
        hasNextPage
        endCursor
      }
      nodes {
        ...PostCardFields
      }
    }
  }
  ${POST_CARD_FIELDS_FRAGMENT}
`;

export const GET_ALL_POST_SLUGS_QUERY = `
  query GetAllPostSlugs {
    posts(first:100, where: {status: PUBLISH, orderby: { field: DATE, order: DESC }}){
      nodes {
        slug
      }
    }
  }
`;

export const GET_POST_BY_SLUG_QUERY = `
  query GetPostBySlug($slug: ID!) {
    post(id: $slug, idType: SLUG) {
      ...PostCardFields
      content
    }
  }
  ${POST_CARD_FIELDS_FRAGMENT}
`;
