import type { Metadata } from "next";
import { BlogEditor } from "@/components/blog-editor";

export const metadata: Metadata = {
  title: "Write Article",
  description: "Compose and publish a new Markdown blog article.",
};

export default function WriteBlogPage() {
  return (
    <main>
      <BlogEditor mode="create" />
    </main>
  );
}
