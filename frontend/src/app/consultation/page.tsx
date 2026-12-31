"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
  createConsultation,
  listConsultations,
  type ConsultationRequest,
} from "@/lib/api";
import { Card, SectionHeading, Spinner } from "@/components/ui";

export default function ConsultationPage() {
  const router = useRouter();
  const [items, setItems] = useState<ConsultationRequest[]>([]);
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const data = await listConsultations();
      setItems(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "خطا در دریافت درخواست‌ها",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!localStorage.getItem("kasia_access")) {
      router.push("/login");
      return;
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);
    try {
      await createConsultation(subject.trim(), description.trim());
      setSubject("");
      setDescription("");
      setSuccess("درخواست مشاوره شما با موفقیت ثبت شد.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در ثبت درخواست");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <section className="mx-auto flex max-w-3xl justify-center px-4 py-16">
        <Spinner />
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-3xl px-4 py-16 md:px-8">
      <SectionHeading
        title="درخواست مشاوره حقوقی"
        subtitle="شرح مسئله خود را بنویسید تا وکیل متخصص آن را بررسی کند."
      />

      <Card className="mt-8">
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label htmlFor="subject" className="mb-1 block text-sm">
              موضوع
            </label>
            <input
              id="subject"
              className="input-base w-full"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="مثلاً: مشکل در قرارداد کاری"
              required
            />
          </div>

          <div>
            <label htmlFor="description" className="mb-1 block text-sm">
              شرح مسئله
            </label>
            <textarea
              id="description"
              className="input-base w-full"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="جزئیات مسئله حقوقی خود را بنویسید..."
              rows={5}
              required
            />
          </div>

          {error ? (
            <p className="rounded-card bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          ) : null}

          {success ? (
            <p className="rounded-card bg-green-50 px-3 py-2 text-sm text-green-700">
              {success}
            </p>
          ) : null}

          <button
            type="submit"
            className="btn-primary w-full"
            disabled={submitting}
          >
            {submitting ? "در حال ثبت..." : "ثبت درخواست مشاوره"}
          </button>
        </form>
      </Card>

      <h2 className="mt-10 mb-4 text-lg font-bold">درخواست‌های من</h2>

      {items.length === 0 ? (
        <Card>
          <p className="text-sm text-ink/70">
            هنوز درخواستی ثبت نکرده‌اید.{" "}
            <Link
              href="/consultation"
              className="font-semibold text-brand-900 underline"
            >
              اولین درخواست را ثبت کنید.
            </Link>
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <Card key={item.id}>
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-semibold">{item.subject}</h3>
                <span className="rounded-full bg-brand-50 px-3 py-1 text-xs text-brand-900">
                  {item.status_display}
                </span>
              </div>
              <p className="mt-2 text-sm leading-7 text-ink/70">
                {item.description}
              </p>
              <p className="mt-3 text-xs text-ink/50">
                {new Date(item.created_at).toLocaleString("fa-IR")}
              </p>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
