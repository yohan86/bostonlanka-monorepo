const endpoint = process.env.WP_GRAPHQL_ENDPOINT || "";

if(!endpoint) {
    throw new Error("WP_GRAPHQL_ENDPOINT environment variable is not set");
}

interface GraphQLResponse<T> {
    data?: T;
    errors?: Array<{message: string}>; 
}
interface GraphQLOptions {
    variables?: Record<string, unknown>;
    tags?: string[];
    revalidate?: number | false;
}

export async function fetchGraphQL<T>(query: 
    string, 
    options: GraphQLOptions={}): Promise<T>{
    const {variables={}, tags, revalidate=60} = options;
    const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({query, variables}),
        next: {
            tags, // Tags for caching
            revalidate // Revalidate every 60 seconds

        }
    });

    if(!response.ok){
        throw new Error(`GraphQL request failed with status ${response.status}`);
    }
    const result: GraphQLResponse<T> = await response.json();
    if(result.errors) {
        throw new Error(result.errors.map((err)=> err.message).join(", "));
    }
    if(!result.data) {
        throw new Error("GraphQL response does not contain data");
    }
    return result.data;
}