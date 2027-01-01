"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { AuthRequiredError, fetchMe, logout, type AuthUser } from "@/lib/api";
import { Card, SectionHeading } from "@/components/ui";

const ROLE_LABELS: Record<AuthUser["role"], string> = {
  user: "کاربر عادی",
  admin: "مدیر",
  content_producer: "تولیدکننده محتوا",
  lawyer: "وکیل",
};

function hasAdminAccess(user: AuthUser) {
  return user.is_superuser || user.role === "admin" || user.role === "content_producer";
}

export default function PanelPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const me = await fetchMe();
        if (!cancelled) setUser(me);
      } catch (err) {
        if (cancelled) return;
        if (err instanceof AuthRequiredError) {
          router.replace("/login");
          return;
        }
        setError(err instanceof Error ? err.message : "خطا در دریافت اطلاعات کاربر");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [router]);

  async function onLogout() {
    await logout();
    router.push("/");
    router.refresh();
  }

  return (
    <section className="mx-auto max-w-3xl px-4 py-16 md:px-8">
      <SectionHeading title="پنل کاربری" subtitle="اطلاعات حساب و سطح دسترسی شما در کاسیا" />

      <Card className="mt-8">
        {loading ? (
          <p className="text-sm text-ink/70">در حال دریافت اطلاعات حساب...</p>
        ) : error ? (
          <p className="rounded-card bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
        ) : user ? (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-sm text-ink/60">نام و نام خانوادگی</p>
                <p className="mt-1 font-bold text-brand-900">{user.full_name || "—"}</p>
              </div>
              <div>
                <p className="text-sm text-ink/60">شماره موبایل</p>
                <p className="mt-1 font-bold text-brand-900" dir="ltr">
                  {user.phone}
                </p>
              </div>
              <div>
                <p className="text-sm text-ink/60">نقش</p>
                <p className="mt-1 font-bold text-brand-900">{ROLE_LABELS[user.role]}</p>
              </div>
              <div>
                <p className="text-sm text-ink/60">دسترسی مدیریتی</p>
                <p className="mt-1 font-bold text-brand-900">
                  {hasAdminAccess(user) ? "دارد" : "ندارد"}
                </p>
              </div>
            </div>

            {hasAdminAccess(user) ? (
              <p className="rounded-card bg-green-50 px-3 py-2 text-sm text-green-800">
                شما به بخش‌های مدیریتی و تولید محتوا دسترسی دارید.
              </p>
            ) : (
              <p className="rounded-card bg-brand-50 px-3 py-2 text-sm text-brand-900">
                حساب شما کاربر عادی است و به مسیرهای مدیریتی دسترسی ندارد.
              </p>
            )}

            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/my-cases" className="btn-primary">
                درخواست مشاوره
              </Link>
              <Link href="/my-cases" className="btn-primary">
                پرونده‌های من
              </Link>
              {user.phone === "09189838939" || user.is_superuser ? (
                <Link href="/panel/users" className="btn-primary">
                  مدیریت کاربران
                </Link>
              ) : null}
              {hasAdminAccess(user) ? (
                <Link href="/panel/consultations" className="btn-primary">
                  مدیریت مشاوره‌ها
                </Link>
              ) : null}
              {hasAdminAccess(user) ? (
                <Link href="/panel/posts" className="btn-primary">
                  پنل تولید محتوا
                </Link>
              ) : null}
              {hasAdminAccess(user) ? (
                <Link href="/panel/pages" className="btn-primary">
                  ویرایش صفحات سایت
                </Link>
              ) : null}
              <button type="button" onClick={onLogout} className="btn-primary">
                خروج از حساب
              </button>
            </div>
          </div>
        ) : null}
      </Card>
    </section>
  );
}
