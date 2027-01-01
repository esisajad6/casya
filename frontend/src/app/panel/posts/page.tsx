"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
  AuthRequiredError,
  createPost,
  deletePost,
  fetchMe,
  listPosts,
  updatePost,
  type AuthUser,
  type PostInput,
  type PostItem,
} from "@/lib/api";
import { Card, SectionHeading } from "@/components/ui";

const emptyForm: PostInput = {
  title: "",
  slug: "",
  summary: "",
  content: "",
  image_url: "",
  status: "draft",
  seo_title: "",
  seo_description: "",
  seo_keywords: "",
  section: "magazine",
  video_url: "",
  audio_url: "",
  file_url: "",
  file_name: "",
};

function hasAccess(u: AuthUser) {
  return u.is_superuser || u.role === "admin" || u.role === "content_producer";
}

export default function PanelPostsPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [form, setForm] = useState<PostInput>(emptyForm);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const me = await fetchMe();
    if (!hasAccess(me)) {
      setError("به پنل تولید محتوا دسترسی ندارید.");
      setUser(me);
      setLoading(false);
      return;
    }
    setUser(me);
    setPosts(await listPosts());
    setLoading(false);
  }, []);

  useEffect(() => {
    load().catch((err) => {
      if (err instanceof AuthRequiredError) router.replace("/login");
      else setError(err instanceof Error ? err.message : "خطا در دریافت پست‌ها");
      setLoading(false);
    });
  }, [load, router]);

  function set<K extends keyof PostInput>(k: K, v: PostInput[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      if (editingSlug) {
        await updatePost(editingSlug, form);
        setMessage("پست ویرایش شد.");
      } else {
        await createPost(form);
        setMessage("پست ساخته شد.");
      }
      setForm(emptyForm);
      setEditingSlug(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در ذخیره پست");
    } finally {
      setSaving(false);
    }
  }

  function onEdit(p: PostItem) {
    setEditingSlug(p.slug);
    setForm({
      title: p.title,
      slug: p.slug,
      summary: p.summary,
      content: p.content,
      image_url: p.image_url,
      status: p.status,
      seo_title: p.seo_title,
      seo_description: p.seo_description,
      seo_keywords: p.seo_keywords,
      section: p.section ?? "magazine",
      video_url: p.video_url ?? "",
      audio_url: p.audio_url ?? "",
      file_url: p.file_url ?? "",
      file_name: p.file_name ?? "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function onDelete(p: PostItem) {
    if (!window.confirm("این پست حذف شود؟")) return;
    setError("");
    setMessage("");
    try {
      await deletePost(p.slug);
      if (editingSlug === p.slug) {
        setEditingSlug(null);
        setForm(emptyForm);
      }
      setMessage("پست حذف شد.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در حذف پست");
    }
  }

  const inputCls = "w-full rounded-xl border px-3 py-2";

  return (
    <section className="mx-auto max-w-5xl px-4 py-12 md:px-8">
      <SectionHeading title="پنل تولید محتوا" subtitle="ایجاد، ویرایش، پیش‌نمایش و حذف پست‌ها" />
      <select
        className={inputCls}
        value={form.section}
        onChange={(e) => set("section", e.target.value)}
        aria-label="بخش نمایش"
      >
        <option value="magazine">مجله حقوقی</option>
        <option value="home_featured">ویژه صفحه اصلی</option>
        <option value="services">خدمات</option>
        <option value="guide">راهنما</option>
      </select>
      <input
        className={inputCls}
        placeholder="آدرس فیلم"
        dir="ltr"
        value={form.video_url}
        onChange={(e) => set("video_url", e.target.value)}
      />
      <input
        className={inputCls}
        placeholder="آدرس صوت"
        dir="ltr"
        value={form.audio_url}
        onChange={(e) => set("audio_url", e.target.value)}
      />
      <input
        className={inputCls}
        placeholder="آدرس فایل دانلود"
        dir="ltr"
        value={form.file_url}
        onChange={(e) => set("file_url", e.target.value)}
      />
      <input
        className={inputCls}
        placeholder="نام فایل دانلود"
        value={form.file_name}
        onChange={(e) => set("file_name", e.target.value)}
      />
      {loading ? <p className="mt-8 text-sm text-ink/70">در حال دریافت...</p> : null}
      {error ? (
        <p className="mt-4 rounded-card bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      ) : null}
      {message ? (
        <p className="mt-4 rounded-card bg-green-50 px-3 py-2 text-sm text-green-800">{message}</p>
      ) : null}
      {user && hasAccess(user) ? (
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_380px]">
          <div className="space-y-4">
            {posts.map((p) => (
              <Card key={p.id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-bold text-brand-900">{p.title}</p>
                    <p className="mt-1 text-xs text-ink/60" dir="ltr">
                      /blog/{p.slug} • {p.status === "published" ? "منتشر شده" : "پیش‌نویس"} •{" "}
                      {p.author_name}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 text-sm">
                    <Link href={`/blog/${p.slug}`} className="btn-primary">
                      پیش‌نمایش
                    </Link>
                    <button type="button" onClick={() => onEdit(p)} className="btn-primary">
                      ویرایش
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(p)}
                      className="rounded-full bg-red-600 px-4 py-2 font-extrabold text-white"
                    >
                      حذف
                    </button>
                  </div>
                </div>
              </Card>
            ))}
            {posts.length === 0 ? (
              <p className="text-sm text-ink/70">هنوز پستی وجود ندارد.</p>
            ) : null}
          </div>
          <Card>
            <form onSubmit={onSubmit} className="space-y-3">
              <p className="font-bold text-brand-900">{editingSlug ? "ویرایش پست" : "پست جدید"}</p>
              <input
                required
                className={inputCls}
                placeholder="عنوان"
                value={form.title}
                onChange={(e) => set("title", e.target.value)}
              />
              <input
                required
                className={inputCls}
                placeholder="slug (انگلیسی)"
                dir="ltr"
                value={form.slug}
                onChange={(e) => set("slug", e.target.value)}
              />
              <textarea
                className={inputCls}
                placeholder="خلاصه"
                value={form.summary}
                onChange={(e) => set("summary", e.target.value)}
              />
              <textarea
                required
                rows={6}
                className={inputCls}
                placeholder="متن پست"
                value={form.content}
                onChange={(e) => set("content", e.target.value)}
              />
              <input
                className={inputCls}
                placeholder="آدرس تصویر"
                dir="ltr"
                value={form.image_url}
                onChange={(e) => set("image_url", e.target.value)}
              />
              <select
                className={inputCls}
                value={form.status}
                onChange={(e) => set("status", e.target.value as PostInput["status"])}
              >
                <option value="draft">پیش‌نویس</option>
                <option value="published">منتشر شده</option>
              </select>
              <input
                className={inputCls}
                placeholder="عنوان سئو"
                value={form.seo_title}
                onChange={(e) => set("seo_title", e.target.value)}
              />
              <textarea
                className={inputCls}
                placeholder="توضیحات سئو"
                value={form.seo_description}
                onChange={(e) => set("seo_description", e.target.value)}
              />
              <input
                className={inputCls}
                placeholder="کلمات کلیدی سئو"
                value={form.seo_keywords}
                onChange={(e) => set("seo_keywords", e.target.value)}
              />
              <div className="flex gap-2">
                <button disabled={saving} type="submit" className="btn-primary">
                  {saving ? "در حال ذخیره..." : editingSlug ? "ذخیره ویرایش" : "ساخت پست"}
                </button>
                {editingSlug ? (
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => {
                      setEditingSlug(null);
                      setForm(emptyForm);
                    }}
                  >
                    انصراف
                  </button>
                ) : null}
              </div>
            </form>
          </Card>
        </div>
      ) : null}
    </section>
  );
}
