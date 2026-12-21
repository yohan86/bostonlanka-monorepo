import { timeStamp } from "console";
import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

const ALLOWED_TAGS = ["posts", "home-news"];

export async function POST(request: NextRequest) {
    // 1. Read the secret from either the query string (?secret=...) or a custom header
    const secret = request.nextUrl.searchParams.get("secret") || request.headers.get("x-revalidate-secret");

    // 2. Reject immediately if missing or mismatched
    if (!process.env.REVALIDATE_SECRET || secret !== process.env.REVALIDATE_SECRET) {
        return NextResponse.json({ message: 'Invalid secret' }, { status: 401 });
    }

    let bodyTags : string | undefined;
    try{
        const body = await request.json();
        if (typeof body.tags === "string") {
            bodyTags = body.tags;
        }
    } catch {
        // Allow requests without a JSON body
    }

    const tag = bodyTags || request.nextUrl.searchParams.get("tag") || "posts";
    if (!ALLOWED_TAGS.includes(tag)) {
        return NextResponse.json({ message: "Invalid tag" }, { status: 400 });
    }
    revalidateTag(tag, { expire: 0 });

    return NextResponse.json({
        revalidated: true,
        tag,
        timeStamp: Date.now(),

    });

}
