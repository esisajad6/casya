"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

import { confirmPasswordReset } from "@/lib/api";
import { Card, SectionHeading } from "@/components/ui";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [phone, setPhone] = useState(searchParams.get("phone") ?? "");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");

    if (newPassword.length < 8) {
      setError("رمز عبور جدید باید حداقل ۸ کاراکتر باشد.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("رمز عبور جدید و تکرار آن یکسان نیستند.");
      return;
    }

    setLoading(true);
    try {
      const res = await confirmPasswordReset(phone.trim(), code.trim(), newPassword);
      setMessage(res.detail);
      setTimeout(() => router.push("/login"), 1200);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در تغییر رمز عبور");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mx-auto max-w-md px-4 py-16 md:px-8">
      <SectionHeading
        title="تعیین رمز عبور جدید"
        subtitle="کد ارسال‌شده به موبایل و رمز عبور جدید خود را وارد کنید."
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
            <label htmlFor="code" className="mb-1 block text-sm">
              کد بازنشانی ۶ رقمی
            </label>
            <input
              id="code"
              className="input-base w-full"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="123456"
              inputMode="numeric"
              maxLength={6}
              required
            />
          </div>
          <div>
            <label htmlFor="newPassword" className="mb-1 block text-sm">
              رمز عبور جدید
            </label>
            <input
              id="newPassword"
              type="password"
              className="input-base w-full"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="confirmPassword" className="mb-1 block text-sm">
              تکرار رمز عبور جدید
            </label>
            <input
              id="confirmPassword"
              type="password"
              className="input-base w-full"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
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
            {loading ? "در حال ثبت..." : "ثبت رمز عبور جدید"}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-ink/70">
          <Link href="/forgot-password" className="font-semibold text-brand-900 underline">
            دریافت دوباره کد
          </Link>
        </p>
      </Card>
    </section>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPasswordForm />
    </Suspense>
  );
}
