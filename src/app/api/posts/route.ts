import { NextRequest, NextResponse } from "next/server";
import { getAllPosts } from "@/lib/blog";

export async function GET(request: NextRequest) {
  const includeDrafts =
    request.nextUrl.searchParams.get("includeDrafts") === "true";
  const posts = await getAllPosts({ includeDrafts });
  return NextResponse.json({ posts });
}
