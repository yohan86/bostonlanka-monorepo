import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

const ALLOWED_TAGS = new Set(["posts", "home-news"]);

export async function POST(request: NextRequest) {
  const secret =
    request.nextUrl.searchParams.get("secret") ||
    request.headers.get("x-revalidate-secret");

  if (!process.env.REVALIDATE_SECRET || secret !== process.env.REVALIDATE_SECRET) {
    return NextResponse.json({ message: "Invalid secret" }, { status: 401 });
  }

  const requestedTags = new Set<string>();

  try {
    const body = await request.json();

    if (typeof body?.tags === "string") {
      requestedTags.add(body.tags);
    } else if (Array.isArray(body?.tags)) {
      for (const t of body.tags) {
        if (typeof t === "string") requestedTags.add(t);
      }
    }

    if (typeof body?.tag === "string") {
      requestedTags.add(body.tag);
    }
  } catch {
    // Allow requests without a JSON body
  }

  const queryTag = request.nextUrl.searchParams.get("tag");
  if (queryTag) {
    requestedTags.add(queryTag);
  }

  if (requestedTags.size === 0) {
    requestedTags.add("posts");
  }

  const tagsToRevalidate = [...requestedTags].filter((t) => ALLOWED_TAGS.has(t));
  if (tagsToRevalidate.length === 0) {
    return NextResponse.json({ message: "Invalid tag" }, { status: 400 });
  }

  for (const tag of tagsToRevalidate) {
    revalidateTag(tag, { expire: 0 });
  }

  return NextResponse.json({
    revalidated: true,
    tags: tagsToRevalidate,
    timestamp: Date.now(),
  });
}