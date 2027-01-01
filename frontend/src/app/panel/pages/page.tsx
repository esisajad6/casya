"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AuthRequiredError,
  fetchMe,
  listSitePages,
  upsertSitePage,
  type AuthUser,
  type SitePageItem,
} from "@/lib/api";
import { Card, SectionHeading } from "@/components/ui";

const PAGES = [
  { key: "home", label: "صفحه اصلی" },
  { key: "about", label: "درباره ما" },
  { key: "contact", label: "تماس با ما" },
  { key: "services", label: "خدمات" },
  { key: "how_it_works", label: "نحوه کار" },
  { key: "faq", label: "پرسش‌های متداول" },
  { key: "privacy", label: "حریم خصوصی" },
  { key: "terms", label: "شرایط استفاده" },
];

type Form = Omit<SitePageItem, "id" | "key" | "updated_at">;
const empty: Form = {
  title: "",
  subtitle: "",
  body: "",
  image_url: "",
  video_url: "",
  audio_url: "",
  file_url: "",
  file_name: "",
  seo_title: "",
  seo_description: "",
};

function hasAccess(u: AuthUser) {
  return u.is_superuser || u.role === "admin" || u.role === "content_producer";
}

export default function PanelPagesPage() {
  const router = useRouter();
  const [pages, setPages] = useState<SitePageItem[]>([]);
  const [selected, setSelected] = useState("home");
  const [form, setForm] = useState<Form>(empty);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const me = await fetchMe();
        if (!hasAccess(me)) {
          setError("به ویرایش صفحات سایت دسترسی ندارید.");
          setLoading(false);
          return;
        }
        const list = await listSitePages();
        setPages(list);
        const home = list.find((x) => x.key === "home");
        if (home) setForm(home);
        setLoading(false);
      } catch (e) {
        if (e instanceof AuthRequiredError) router.replace("/login");
        else setError(e instanceof Error ? e.message : "خطا در دریافت صفحات");
        setLoading(false);
      }
    })();
  }, [router]);

  function choose(key: string) {
    setSelected(key);
    setMessage("");
    setError("");
    const found = pages.find((x) => x.key === key);
    setForm(
      found
        ? {
            title: found.title,
            subtitle: found.subtitle,
            body: found.body,
            image_url: found.image_url,
            video_url: found.video_url,
            audio_url: found.audio_url,
            file_url: found.file_url,
            file_name: found.file_name,
            seo_title: found.seo_title,
            seo_description: found.seo_description,
          }
        : empty,
    );
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const saved = await upsertSitePage(selected, form);
      setPages((old) => [...old.filter((x) => x.key !== selected), saved]);
      setMessage("صفحه ذخیره شد.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در ذخیره صفحه");
    } finally {
      setSaving(false);
    }
  }

  const cls = "w-full rounded-xl border px-3 py-2";
  const label = (x: string) => (
    <span className="mb-1 block text-sm font-bold text-brand-900">{x}</span>
  );

  return (
    <section className="mx-auto max-w-5xl px-4 py-12 md:px-8">
      <SectionHeading
        title="ویرایش صفحات سایت"
        subtitle="متن، تصویر، فیلم، صوت و فایل دانلود هر صفحه را اینجا تغییر دهید"
      />
      {loading ? <p className="mt-8 text-sm text-ink/70">در حال دریافت...</p> : null}
      {error ? (
        <p className="mt-4 rounded-card bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      ) : null}
      {message ? (
        <p className="mt-4 rounded-card bg-green-50 px-3 py-2 text-sm text-green-800">{message}</p>
      ) : null}
      <div className="mt-6 flex flex-wrap gap-2">
        {PAGES.map((pg) => (
          <button
            key={pg.key}
            type="button"
            onClick={() => choose(pg.key)}
            className={
              selected === pg.key
                ? "btn-primary"
                : "rounded-full border px-4 py-2 text-sm font-bold"
            }
          >
            {pg.label}
            {pages.some((x) => x.key === pg.key) ? " ✓" : ""}
          </button>
        ))}
      </div>
      <Card className="mt-6">
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label>{label("عنوان")}</label>
            <input
              className={cls}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div>
            <label>{label("زیرعنوان")}</label>
            <textarea
              rows={2}
              className={cls}
              value={form.subtitle}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
            />
          </div>
          <div>
            <label>{label("متن اصلی")}</label>
            <textarea
              rows={8}
              className={cls}
              value={form.body}
              onChange={(e) => setForm({ ...form, body: e.target.value })}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label>{label("آدرس تصویر")}</label>
              <input
                dir="ltr"
                className={cls}
                value={form.image_url}
                onChange={(e) => setForm({ ...form, image_url: e.target.value })}
              />
            </div>
            <div>
              <label>{label("آدرس فیلم")}</label>
              <input
                dir="ltr"
                className={cls}
                value={form.video_url}
                onChange={(e) => setForm({ ...form, video_url: e.target.value })}
              />
            </div>
            <div>
              <label>{label("آدرس صوت")}</label>
              <input
                dir="ltr"
                className={cls}
                value={form.audio_url}
                onChange={(e) => setForm({ ...form, audio_url: e.target.value })}
              />
            </div>
            <div>
              <label>{label("آدرس فایل دانلود")}</label>
              <input
                dir="ltr"
                className={cls}
                value={form.file_url}
                onChange={(e) => setForm({ ...form, file_url: e.target.value })}
              />
            </div>
            <div>
              <label>{label("نام نمایشی فایل دانلود")}</label>
              <input
                className={cls}
                value={form.file_name}
                onChange={(e) => setForm({ ...form, file_name: e.target.value })}
              />
            </div>
            <div>
              <label>{label("عنوان سئو")}</label>
              <input
                className={cls}
                value={form.seo_title}
                onChange={(e) => setForm({ ...form, seo_title: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label>{label("توضیحات سئو")}</label>
            <textarea
              rows={2}
              className={cls}
              value={form.seo_description}
              onChange={(e) => setForm({ ...form, seo_description: e.target.value })}
            />
          </div>
          <button disabled={saving} type="submit" className="btn-primary">
            {saving ? "در حال ذخیره..." : "ذخیره صفحه"}
          </button>
        </form>
      </Card>
    </section>
  );
}
