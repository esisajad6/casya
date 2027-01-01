"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  AuthRequiredError,
  createCase,
  deleteCase,
  listCases,
  listConsultations,
  type ConsultationRequest,
  fetchMe,
  updateCase,
  type AuthUser,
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
  const [me, setMe] = useState<AuthUser | null>(null);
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
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("newest");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [unseenByCase, setUnseenByCase] = useState<
    Record<number, { count: number; latest: string }>
  >({});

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
      fetchMe()
        .then(setMe)
        .catch(() => {});
      const cases = await listCases();
      setItems(cases);
      try {
        const consults: ConsultationRequest[] = await listConsultations().catch(() => []);
        const result: Record<number, { count: number; latest: string }> = {};
        const byCase = new Map<number, ConsultationRequest[]>();
        for (const c of consults) {
          if (!c.case) continue;
          const arr = byCase.get(c.case) ?? [];
          arr.push(c);
          byCase.set(c.case, arr);
        }
        for (const [caseKey, arr] of byCase) {
          const seenRaw = localStorage.getItem(`casya_seen_case_${caseKey}`);
          const seenAt = seenRaw ? new Date(seenRaw).getTime() : 0;
          const unseen = arr.filter((c) => {
            const updated = new Date(c.updated_at).getTime();
            const created = new Date(c.created_at).getTime();
            const adminTouched =
              updated > created + 1000 ||
              Boolean(c.admin_note?.trim()) ||
              c.status !== "pending" ||
              c.receipt_status === "approved" ||
              c.receipt_status === "rejected";
            return adminTouched && updated > seenAt;
          });
          if (unseen.length) {
            unseen.sort((a, b) => +new Date(b.updated_at) - +new Date(a.updated_at));
            result[caseKey] = { count: unseen.length, latest: unseen[0].updated_at };
          }
        }
        setUnseenByCase(result);
      } catch {}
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

  const filtered = items
    .filter((item) => {
      const q = query.trim();
      if (!q) return true;
      return [item.title, item.case_number, item.court, item.subject, item.lawyer_name]
        .join(" ")
        .includes(q);
    })
    .sort((a, b) => {
      if (sort === "oldest")
        return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      if (sort === "updated")
        return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
      if (sort === "title") return a.title.localeCompare(b.title, "fa");
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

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
    <section className="mx-auto max-w-6xl px-4 py-16 md:px-8">
      <SectionHeading
        title="پرونده‌های من"
        subtitle="پرونده‌های حقوقی خود را بسازید، ویرایش کنید یا حذف کنید."
      />

      {me &&
        (me.role === "admin" ||
          me.role === "lawyer" ||
          me.role === "content_producer" ||
          me.can_view_all_cases ||
          me.can_manage_consultations ||
          me.can_manage_users) && (
          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-card bg-brand-50 px-4 py-3">
            <span className="rounded-full bg-brand-900 px-3 py-1 text-xs font-bold text-white">
              {me.role === "admin"
                ? "مدیر"
                : me.role === "lawyer"
                  ? "وکیل"
                  : me.role === "content_producer"
                    ? "تولیدکننده محتوا"
                    : "دسترسی ویژه"}
            </span>
            <span className="text-sm text-brand-900">
              همه پرونده‌های در دسترس شما نمایش داده می‌شود.
            </span>
            <Link href="/panel" className="btn-primary">
              ورود به پنل مدیریت
            </Link>
          </div>
        )}

      <h2 className="mt-10 mb-4 text-lg font-bold">پرونده‌های شما</h2>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input
          className="input-base flex-1 min-w-52"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="جستجو در پرونده‌ها..."
        />
        <select
          className="input-base"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          aria-label="مرتب‌سازی"
        >
          <option value="newest">جدیدترین</option>
          <option value="oldest">قدیمی‌ترین</option>
          <option value="updated">آخرین بروزرسانی</option>
          <option value="title">عنوان</option>
        </select>
        <button
          type="button"
          className="btn-primary"
          onClick={() => setView(view === "grid" ? "list" : "grid")}
        >
          {view === "grid" ? "نمای لیستی" : "نمای شبکه‌ای"}
        </button>
      </div>

      {items.length === 0 ? (
        <Card>
          <p className="text-sm text-ink/70">
            هنوز پرونده‌ای ندارید. اولین پرونده را از فرم پایین بسازید.
          </p>
        </Card>
      ) : filtered.length === 0 ? (
        <Card>
          <p className="text-sm text-ink/70">پرونده‌ای مطابق جستجو پیدا نشد.</p>
        </Card>
      ) : (
        <div className={view === "grid" ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-3" : "space-y-3"}>
          {filtered.map((item) => (
            <Card key={item.id}>
              <Link href={`/my-cases/${item.id}`} className="block hover:text-brand-900">
                <div className="flex items-center justify-between">
                  <div className="text-5xl" aria-hidden="true">
                    📁
                  </div>
                  {unseenByCase[item.id] ? (
                    <span className="rounded-full bg-red-600 px-2 py-1 text-[11px] font-bold text-white shadow-sm">
                      ● پیام جدید ({unseenByCase[item.id].count})
                    </span>
                  ) : null}
                </div>
                {unseenByCase[item.id] ? (
                  <p className="mt-2 rounded-card bg-red-50 px-2 py-1 text-xs font-medium text-red-700">
                    پاسخ یا پیام جدیدی در بخش مشاوره این پرونده دارید — برای مشاهده باز کنید.
                  </p>
                ) : null}
                <div className="mt-3 flex items-start justify-between gap-2">
                  <span className="font-semibold">{item.title}</span>
                  <span className="rounded-full bg-brand-50 px-2 py-1 text-xs text-brand-900">
                    {item.status_display}
                  </span>
                </div>
                {item.subject ? <p className="mt-2 text-sm text-ink/70">{item.subject}</p> : null}
                {item.case_number ? (
                  <p className="mt-1 text-xs text-ink/60">شماره پرونده: {item.case_number}</p>
                ) : null}
                {item.court ? <p className="mt-1 text-xs text-ink/60">{item.court}</p> : null}
                <p className="mt-3 text-xs text-ink/50">
                  {item.documents_count ?? 0} مدرک •{" "}
                  {new Date(item.updated_at).toLocaleDateString("fa-IR")}
                </p>
              </Link>
              <div className="mt-4 flex gap-2">
                <Link href={`/my-cases/${item.id}`} className="btn-primary">
                  باز کردن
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
