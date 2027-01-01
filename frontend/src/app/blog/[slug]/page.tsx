"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

import { getPostBySlug, type PostItem } from "@/lib/api";
import { Card, SectionHeading, Spinner } from "@/components/ui";

export default function BlogPostPage() {
  const params = useParams();
  const slug = String(params.slug ?? "");
  const [post, setPost] = useState<PostItem | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        setPost(await getPostBySlug(slug));
      } catch (err) {
        setError(err instanceof Error ? err.message : "خطا در دریافت مقاله");
      } finally {
        setLoading(false);
      }
    })();
  }, [slug]);

  if (loading) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-16 md:px-8">
        <div className="flex justify-center">
          <Spinner />
        </div>
      </section>
    );
  }

  if (error || !post) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-16 md:px-8">
        <Card>
          <p className="text-sm text-red-600">{error || "مقاله یافت نشد"}</p>
        </Card>
        <Link href="/blog" className="btn-primary mt-6 inline-block">
          بازگشت به مجله
        </Link>
      </section>
    );
  }

  return (
    <article className="mx-auto max-w-4xl px-4 py-16 md:px-8">
      <SectionHeading title={post.title} subtitle={post.summary || undefined} />
      <p className="mt-4 text-xs text-ink/50">
        {post.author_name ? `نویسنده: ${post.author_name}` : ""}
        {post.published_at ? ` • ${new Date(post.published_at).toLocaleDateString("fa-IR")}` : ""}
      </p>
      {post.image_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={post.image_url}
          alt={post.title}
          className="mt-6 h-64 w-full rounded object-cover"
        />
      ) : null}
      <div className="mt-8 whitespace-pre-line text-base leading-8 text-ink/80">{post.content}</div>
      <Link href="/blog" className="btn-primary mt-10 inline-block">
        بازگشت به مجله
      </Link>
    </article>
  );
}
