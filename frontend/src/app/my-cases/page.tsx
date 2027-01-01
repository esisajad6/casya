"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  AuthRequiredError,
  createCase,
  deleteCase,
  listCases,
  updateCase,
  type CaseItem,
  type CasePayload,
} from "@/lib/api";
import { Card, SectionHeading, Spinner } from "@/components/ui";

const STATUS_OPTIONS = [
  { value: "open", label: "باز" },
  { value: "in_progress", label: "در حال پیگیری" },
  { value: "hearing_scheduled", label: "جلسه رسیدگی تعیین شده" },
  { value: "closed", label: "بسته شده" },
];

export default function MyCasesPage() {
  const router = useRouter();
  const [items, setItems] = useState<CaseItem[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [caseNumber, setCaseNumber] = useState("");
  const [lawyerName, setLawyerName] = useState("");
  const [court, setCourt] = useState("");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("open");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setCaseNumber("");
    setLawyerName("");
    setCourt("");
    setSubject("");
    setDescription("");
    setStatus("open");
  }

  async function load() {
    setLoading(true);
    setError("");
    try {
      setItems(await listCases());
    } catch (err) {
      if (err instanceof AuthRequiredError) {
        router.push("/login");
        return;
      }
      setError(err instanceof Error ? err.message : "خطا در دریافت پرونده‌ها");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);
    const payload: CasePayload = {
      title: title.trim(),
      case_number: caseNumber.trim(),
      lawyer_name: lawyerName.trim(),
      court: court.trim(),
      subject: subject.trim(),
      description: description.trim(),
      status,
    };
    try {
      if (editingId) {
        await updateCase(editingId, payload);
        setSuccess("پرونده با موفقیت ویرایش شد.");
      } else {
        await createCase(payload);
        setSuccess("پرونده جدید ثبت شد.");
      }
      resetForm();
      await load();
    } catch (err) {
      if (err instanceof AuthRequiredError) {
        router.push("/login");
        return;
      }
      setError(err instanceof Error ? err.message : "خطا در ذخیره پرونده");
    } finally {
      setSubmitting(false);
    }
  }

  function onEdit(item: CaseItem) {
    setEditingId(item.id);
    setTitle(item.title);
    setCaseNumber(item.case_number);
    setLawyerName(item.lawyer_name);
    setCourt(item.court);
    setSubject(item.subject);
    setDescription(item.description);
    setStatus(item.status);
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function onDelete(item: CaseItem) {
    if (!window.confirm(`پرونده «${item.title}» حذف شود؟`)) return;
    setError("");
    setSuccess("");
    try {
      await deleteCase(item.id);
      if (editingId === item.id) resetForm();
      setSuccess("پرونده حذف شد.");
      await load();
    } catch (err) {
      if (err instanceof AuthRequiredError) {
        router.push("/login");
        return;
      }
      setError(err instanceof Error ? err.message : "خطا در حذف پرونده");
    }
  }

  if (loading) {
    return (
      <section className="mx-auto flex max-w-3xl justify-center px-4 py-16">
        <Spinner />
      </section>
    );
  }

  const field = (
    label: string,
    id: string,
    value: string,
    set: (v: string) => void,
    placeholder: string,
    required = false,
  ) => (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm">
        {label}
      </label>
      <input
        id={id}
        className="input-base w-full"
        value={value}
        onChange={(e) => set(e.target.value)}
        placeholder={placeholder}
        required={required}
      />
    </div>
  );

  return (
    <section className="mx-auto max-w-3xl px-4 py-16 md:px-8">
      <SectionHeading
        title="پرونده‌های من"
        subtitle="پرونده‌های حقوقی خود را بسازید، ویرایش کنید یا حذف کنید."
      />

      <h2 className="mt-10 mb-4 text-lg font-bold">پرونده‌های شما</h2>

      {items.length === 0 ? (
        <Card>
          <p className="text-sm text-ink/70">
            هنوز پرونده‌ای ندارید. اولین پرونده را از فرم پایین بسازید.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <Card key={item.id}>
              <div className="flex items-center justify-between gap-3">
                <Link href={`/my-cases/${item.id}`} className="font-semibold hover:text-brand-900">
                  {item.title}
                </Link>
                <span className="rounded-full bg-brand-50 px-3 py-1 text-xs text-brand-900">
                  {item.status_display}
                </span>
              </div>

              <dl className="mt-3 space-y-1 text-sm text-ink/70">
                {item.case_number ? <div>شماره پرونده: {item.case_number}</div> : null}
                {item.court ? <div>مرجع رسیدگی: {item.court}</div> : null}
                {item.subject ? <div>موضوع: {item.subject}</div> : null}
                {item.lawyer_name ? <div>وکیل: {item.lawyer_name}</div> : null}
                {item.description ? <p className="leading-7">{item.description}</p> : null}
              </dl>

              <p className="mt-3 text-xs text-ink/50">
                آخرین بروزرسانی: {new Date(item.updated_at).toLocaleString("fa-IR")}
              </p>

              <div className="mt-4 flex gap-3">
                <Link href={`/my-cases/${item.id}`} className="btn-primary">
                  ورود به پرونده
                </Link>
                <button type="button" className="btn-primary" onClick={() => onEdit(item)}>
                  ویرایش
                </button>
                <button type="button" className="btn-primary" onClick={() => onDelete(item)}>
                  حذف
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <h2 className="mt-10 mb-4 text-lg font-bold">ساخت پرونده جدید</h2>

      <Card className="mt-8">
        <form onSubmit={onSubmit} className="space-y-4">
          {field("عنوان پرونده", "title", title, setTitle, "مثلاً: مطالبه وجه", true)}
          {field("شماره پرونده", "case_number", caseNumber, setCaseNumber, "اختیاری")}
          {field("نام وکیل", "lawyer_name", lawyerName, setLawyerName, "اختیاری")}
          {field("مرجع رسیدگی", "court", court, setCourt, "مثلاً: دادگاه تهران")}
          {field("موضوع پرونده", "subject", subject, setSubject, "مثلاً: مطالبه وجه")}

          <div>
            <label htmlFor="description" className="mb-1 block text-sm">
              توضیحات
            </label>
            <textarea
              id="description"
              className="input-base w-full"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
            />
          </div>

          <div>
            <label htmlFor="status" className="mb-1 block text-sm">
              وضعیت
            </label>
            <select
              id="status"
              className="input-base w-full"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              {STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          {error ? (
            <p className="rounded-card bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
          ) : null}
          {success ? (
            <p className="rounded-card bg-green-50 px-3 py-2 text-sm text-green-700">{success}</p>
          ) : null}

          <div className="flex gap-3">
            <button type="submit" className="btn-primary w-full" disabled={submitting}>
              {submitting ? "در حال ذخیره..." : editingId ? "ذخیره ویرایش" : "ساخت پرونده"}
            </button>
            {editingId ? (
              <button type="button" className="btn-primary w-full" onClick={resetForm}>
                انصراف
              </button>
            ) : null}
          </div>
        </form>
      </Card>
    </section>
  );
}
