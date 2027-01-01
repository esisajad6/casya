"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

import { fetchMe, logout, type AuthUser } from "@/lib/api";

const links = [
  { href: "/", label: "خانه" },
  { href: "/services", label: "خدمات" },
  { href: "/blog", label: "مجله حقوقی" },
  { href: "/about", label: "درباره ما" },
  { href: "/how-it-works", label: "نحوه کار" },
  { href: "/faq", label: "پرسش‌های متداول" },
  { href: "/contact", label: "تماس با ما" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const me = await fetchMe();
        if (!cancelled) setUser(me);
      } catch {
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setAuthChecked(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  async function onLogout() {
    await logout();
    setUser(null);
    setOpen(false);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40">
      <div className="bg-brand-900 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2 text-xs md:px-8">
          <div className="flex items-center gap-4">
            <span dir="ltr">021 - 22 22 22 22</span>
            <span dir="ltr" className="hidden sm:inline">
              info@kasia.ir
            </span>
          </div>

          {user ? (
            <div className="flex items-center gap-2">
              <span className="hidden font-bold text-white/90 sm:inline">
                {user.full_name || user.phone}
              </span>
              <Link
                href="/my-cases"
                className="inline-flex items-center rounded-full bg-white px-4 py-2 text-sm font-extrabold text-brand-900 hover:bg-brand-50"
              >
                پرونده‌های من
              </Link>
              {(user.role === "admin" ||
                user.role === "lawyer" ||
                user.role === "content_producer" ||
                user.can_view_all_cases ||
                user.can_manage_consultations ||
                user.can_manage_users) && (
                <Link
                  href="/panel"
                  className="inline-flex items-center rounded-full bg-brand-700 px-4 py-2 text-sm font-extrabold text-white hover:bg-brand-600"
                >
                  پنل مدیریت
                </Link>
              )}
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center rounded-full bg-accent-400 px-4 py-2 text-sm font-extrabold text-brand-900 hover:bg-accent-500"
              >
                خروج از حساب
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center rounded-full bg-accent-400 px-5 py-2.5 text-sm font-extrabold text-brand-900 shadow hover:bg-accent-500"
            >
              ورود / ثبت‌نام
            </Link>
          )}
        </div>
      </div>

      <div className="bg-white shadow-card">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-8">
          <Link href="/" className="text-2xl font-extrabold text-brand-900">
            کاسیا
          </Link>

          <nav
            className="hidden items-center gap-8 text-sm font-bold text-brand-900 md:flex"
            aria-label="منوی اصلی"
          >
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="hover:text-brand-600">
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/my-cases" className="btn-primary hidden sm:inline-flex">
              مشاوره حقوقی
            </Link>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-label={open ? "بستن منو" : "باز کردن منو"}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-brand-100 text-brand-900 md:hidden"
            >
              {open ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {open ? (
          <nav className="border-t border-brand-100 px-4 py-4 md:hidden" aria-label="منوی موبایل">
            <div className="flex flex-col gap-1 text-sm font-bold text-brand-900">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-3 py-3 hover:bg-brand-50"
                >
                  {link.label}
                </Link>
              ))}
              <Link href="/my-cases" onClick={() => setOpen(false)} className="btn-primary mt-2">
                مشاوره حقوقی
              </Link>
              {user ? (
                <>
                  <Link
                    href="/my-cases"
                    onClick={() => setOpen(false)}
                    className="rounded-xl px-3 py-3 hover:bg-brand-50"
                  >
                    پرونده‌های من
                  </Link>
                  {(user.role === "admin" ||
                    user.role === "lawyer" ||
                    user.role === "content_producer" ||
                    user.can_view_all_cases ||
                    user.can_manage_consultations ||
                    user.can_manage_users) && (
                    <Link
                      href="/panel"
                      onClick={() => setOpen(false)}
                      className="rounded-xl px-3 py-3 hover:bg-brand-50"
                    >
                      پنل مدیریت
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={onLogout}
                    className="rounded-xl px-3 py-3 text-right hover:bg-brand-50"
                  >
                    خروج از حساب
                  </button>
                </>
              ) : authChecked ? (
                <Link href="/login" onClick={() => setOpen(false)} className="btn-primary mt-2">
                  ورود / ثبت‌نام
                </Link>
              ) : null}
            </div>
          </nav>
        ) : null}
      </div>
    </header>
  );
}
