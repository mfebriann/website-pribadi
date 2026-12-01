import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogEditor } from "@/components/blog-editor";
import { getAllPosts, getPostBySlug } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Edit Article",
  description: "Edit and update an existing blog article.",
  robots: { index: false, follow: false },
};

export async function generateStaticParams() {
  const posts = await getAllPosts({ includeDrafts: true });
  return posts.map((post) => ({ slug: post.slug }));
}

async function EditBlogLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return <BlogEditor mode="edit" initialPost={post} />;
}

export default function EditBlogPage(props: PageProps<"/blog/[slug]/edit">) {
  return (
    <main>
      <Suspense
        fallback={
          <div className="mx-auto max-w-6xl px-4 py-12 text-sm text-muted-foreground">
            Loading editor...
          </div>
        }
      >
        <EditBlogLoader params={props.params} />
      </Suspense>
    </main>
  );
}
