"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { requestPasswordReset } from "@/lib/api";
import { Card, SectionHeading } from "@/components/ui";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const res = await requestPasswordReset(phone.trim());
      setMessage(res.detail);
      router.push(`/reset-password?phone=${encodeURIComponent(phone.trim())}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در ارسال کد");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mx-auto max-w-md px-4 py-16 md:px-8">
      <SectionHeading
        title="فراموشی رمز عبور"
        subtitle="شماره موبایل حساب خود را وارد کنید تا کد بازنشانی دریافت کنید."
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

          {error ? (
            <p className="rounded-card bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
          ) : null}
          {message ? (
            <p className="rounded-card bg-green-50 px-3 py-2 text-sm text-green-700">{message}</p>
          ) : null}

          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? "در حال ارسال..." : "ارسال کد بازنشانی"}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-ink/70">
          <Link href="/login" className="font-semibold text-brand-900 underline">
            بازگشت به ورود
          </Link>
        </p>
      </Card>
    </section>
  );
}
