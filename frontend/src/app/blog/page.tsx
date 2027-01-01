"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { listPosts, type PostItem } from "@/lib/api";
import { Card, SectionHeading, Spinner } from "@/components/ui";

export default function BlogPage() {
  const [items, setItems] = useState<PostItem[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        setItems(await listPosts());
      } catch (err) {
        setError(err instanceof Error ? err.message : "خطا در دریافت مقاله‌ها");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 md:px-8">
      <SectionHeading title="مجله حقوقی کاسیا" subtitle="آموزش‌ها و نکات حقوقی کاربردی" />

      {loading ? (
        <div className="mt-10 flex justify-center">
          <Spinner />
        </div>
      ) : error ? (
        <div className="mt-10">
          <Card>
            <p className="text-sm text-red-600">{error}</p>
          </Card>
        </div>
      ) : items.length === 0 ? (
        <div className="mt-10">
          <Card>
            <p className="text-sm leading-7 text-ink/70">
              مقاله‌ای منتشر نشده است. محتوای آموزشی در فازهای بعدی اضافه می‌شود.
            </p>
          </Card>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((post) => (
            <Card key={post.id}>
              {post.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={post.image_url}
                  alt={post.title}
                  className="mb-4 h-40 w-full rounded object-cover"
                />
              ) : null}
              <h3 className="text-lg font-bold">
                <Link href={`/blog/${post.slug}`} className="hover:underline">
                  {post.title}
                </Link>
              </h3>
              {post.summary ? (
                <p className="mt-2 text-sm leading-7 text-ink/70">{post.summary}</p>
              ) : null}
              <p className="mt-3 text-xs text-ink/50">
                {post.author_name ? `نویسنده: ${post.author_name}` : ""}
                {post.published_at
                  ? ` • ${new Date(post.published_at).toLocaleDateString("fa-IR")}`
                  : ""}
              </p>
              <Link href={`/blog/${post.slug}`} className="btn-primary mt-4 inline-block">
                ادامه مطلب
              </Link>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
