"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { login } from "@/lib/api";
import { Card, SectionHeading } from "@/components/ui";

export default function LoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(phone, password);
      router.push("/consultation");
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در ورود");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mx-auto max-w-md px-4 py-16 md:px-8">
      <SectionHeading
        title="ورود به کاسیا"
        subtitle="با شماره موبایل و رمز عبور وارد حساب خود شوید."
      />
      <Card className="mt-8">
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label htmlFor="phone" className="mb-1 block text-sm">
              شماره موبایل
            </label>
            <input
              id="phone"
              className="input-base w-full"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0912..."
              inputMode="tel"
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-1 block text-sm">
              رمز عبور
            </label>
            <input
              id="password"
              type="password"
              className="input-base w-full"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error ? (
            <p className="rounded-card bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
          ) : null}

          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? "در حال ورود..." : "ورود"}
          </button>
        </form>

        <p className="mt-3 text-center text-sm text-ink/70">
          <Link href="/forgot-password" className="font-semibold text-brand-900 underline">
            رمز عبور را فراموش کرده‌ام
          </Link>
        </p>

        <p className="mt-4 text-center text-sm text-ink/70">
          حساب ندارید؟{" "}
          <Link href="/register" className="font-semibold text-brand-900 underline">
            ثبت‌نام کنید
          </Link>
        </p>
      </Card>
    </section>
  );
}
