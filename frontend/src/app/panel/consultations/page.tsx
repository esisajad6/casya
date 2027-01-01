"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
  AuthRequiredError,
  fetchMe,
  listConsultations,
  updateConsultation,
  type AuthUser,
  type ConsultationRequest,
} from "@/lib/api";
import { Card, SectionHeading } from "@/components/ui";

function hasAdminAccess(user: AuthUser) {
  return user.is_superuser || user.is_staff || user.role === "admin";
}

const STATUS_OPTIONS = [
  { value: "pending", label: "در انتظار بررسی" },
  { value: "reviewing", label: "در حال بررسی" },
  { value: "answered", label: "پاسخ داده شده" },
  { value: "closed", label: "بسته شده" },
];

const RECEIPT_OPTIONS = [
  { value: "not_required", label: "نیاز به فیش ندارد" },
  { value: "pending", label: "در انتظار تایید فیش" },
  { value: "approved", label: "فیش تایید شده" },
  { value: "rejected", label: "فیش رد شده" },
];

export default function AdminConsultationsPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [items, setItems] = useState<ConsultationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [urgentOnly, setUrgentOnly] = useState(false);
  const [drafts, setDrafts] = useState<Record<number, ConsultationRequest>>({});
  const [savingId, setSavingId] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const me = await fetchMe();
        if (cancelled) return;
        if (!hasAdminAccess(me)) {
          setError("دسترسی مدیریتی ندارید.");
          setLoading(false);
          return;
        }
        setUser(me);
        const data = await listConsultations();
        if (cancelled) return;
        setItems(data);
        setDrafts(Object.fromEntries(data.map((c) => [c.id, c])));
      } catch (err) {
        if (cancelled) return;
        if (err instanceof AuthRequiredError) router.replace("/login");
        else setError(err instanceof Error ? err.message : "خطا در دریافت مشاوره‌ها");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((c) => {
      if (statusFilter !== "all" && c.status !== statusFilter) return false;
      if (urgentOnly && !c.is_urgent) return false;
      if (!q) return true;
      return [c.subject, c.description, c.case_title ?? "", c.admin_note]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [items, search, statusFilter, urgentOnly]);

  async function save(item: ConsultationRequest) {
    const d = drafts[item.id];
    if (!d) return;
    setSavingId(item.id);
    setError("");
    setNotice("");
    try {
      const updated = await updateConsultation(item.id, {
        status: d.status,
        receipt_status: d.receipt_status,
        admin_note: d.admin_note,
        assigned_lawyer: d.assigned_lawyer ? Number(d.assigned_lawyer) : null,
      });
      setItems((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      setDrafts((prev) => ({ ...prev, [updated.id]: updated }));
      setNotice(
        `مشاوره #${updated.id} به‌روزرسانی شد. کاربر در لیست پرونده‌ها نشان «پیام جدید» خواهد دید.`,
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا در ذخیره");
    } finally {
      setSavingId(null);
    }
  }

  function setDraft(id: number, patch: Partial<ConsultationRequest>) {
    setDrafts((prev) => ({ ...prev, [id]: { ...prev[id], ...patch } }));
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 md:px-8">
      <SectionHeading
        title="مدیریت مشاوره‌ها"
        subtitle="بررسی فیش مشاوره فوری، پاسخ به کاربر و تخصیص وکیل"
      />
      <Link href="/panel" className="btn-outline mt-4 inline-block">
        بازگشت به پنل
      </Link>

      {loading ? <p className="mt-6 text-sm text-ink/70">در حال دریافت...</p> : null}
      {error ? (
        <p className="mt-6 rounded-card bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      ) : null}
      {notice ? (
        <p className="mt-6 rounded-card bg-green-50 px-3 py-2 text-sm text-green-800">{notice}</p>
      ) : null}

      {user && hasAdminAccess(user) ? (
        <>
          <Card className="mt-6">
            <div className="flex flex-wrap gap-3">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="جستجو در موضوع، شرح، پرونده..."
                className="rounded-card border px-3 py-2 text-sm"
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-card border px-3 py-2 text-sm"
              >
                <option value="all">همه وضعیت‌ها</option>
                {STATUS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={urgentOnly}
                  onChange={(e) => setUrgentOnly(e.target.checked)}
                />{" "}
                فقط عجله‌دار
              </label>
              <p className="text-sm text-ink/60">{filtered.length} مورد</p>
            </div>
          </Card>

          <div className="mt-6 space-y-4">
            {filtered.map((item) => {
              const d = drafts[item.id] ?? item;
              return (
                <Card key={item.id}>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-bold">
                        #{item.id} — {item.subject}{" "}
                        {item.is_urgent ? (
                          <span className="rounded-full bg-red-600 px-2 py-0.5 text-xs text-white">
                            عجله‌دار
                          </span>
                        ) : null}
                      </p>
                      <p className="mt-1 text-xs text-ink/60">
                        پرونده: {item.case_title ?? item.case ?? "—"} |{" "}
                        {new Date(item.created_at).toLocaleString("fa-IR")}
                      </p>
                    </div>
                    <span className="rounded-full bg-brand-50 px-2 py-1 text-xs">
                      {item.status_display}
                    </span>
                  </div>
                  <p className="mt-3 whitespace-pre-wrap text-sm">{item.description}</p>
                  {item.receipt ? (
                    <p className="mt-2 text-sm">
                      فیش:{" "}
                      <a
                        className="text-brand-900 underline"
                        href={item.receipt}
                        target="_blank"
                        rel="noreferrer"
                      >
                        مشاهده فیش
                      </a>{" "}
                      — {item.receipt_status_display}
                    </p>
                  ) : null}

                  <div className="mt-4 grid gap-3 md:grid-cols-3">
                    <label className="text-sm">
                      وضعیت
                      <select
                        value={d.status}
                        onChange={(e) => setDraft(item.id, { status: e.target.value })}
                        className="mt-1 w-full rounded-card border px-3 py-2"
                      >
                        {STATUS_OPTIONS.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="text-sm">
                      وضعیت فیش
                      <select
                        value={d.receipt_status}
                        onChange={(e) => setDraft(item.id, { receipt_status: e.target.value })}
                        className="mt-1 w-full rounded-card border px-3 py-2"
                      >
                        {RECEIPT_OPTIONS.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="text-sm">
                      آیدی وکیل مسئول (خالی = بدون تخصیص)
                      <input
                        type="number"
                        value={d.assigned_lawyer ?? ""}
                        onChange={(e) =>
                          setDraft(item.id, {
                            assigned_lawyer: e.target.value ? Number(e.target.value) : null,
                          })
                        }
                        className="mt-1 w-full rounded-card border px-3 py-2"
                      />
                    </label>
                  </div>
                  <label className="mt-3 block text-sm">
                    پاسخ / یادداشت برای کاربر
                    <textarea
                      value={d.admin_note}
                      onChange={(e) => setDraft(item.id, { admin_note: e.target.value })}
                      rows={3}
                      className="mt-1 w-full rounded-card border px-3 py-2"
                      placeholder="وقتی ذخیره کنید، در صفحه پرونده کاربر نمایش داده می‌شود و نشان پیام جدید فعال می‌شود..."
                    />
                  </label>
                  <button
                    type="button"
                    disabled={savingId === item.id}
                    onClick={() => save(item)}
                    className="btn-primary mt-3"
                  >
                    {savingId === item.id ? "در حال ذخیره..." : "ذخیره و ارسال پاسخ"}
                  </button>
                </Card>
              );
            })}
            {!filtered.length && !loading ? (
              <Card>
                <p className="text-sm">موردی یافت نشد.</p>
              </Card>
            ) : null}
          </div>
        </>
      ) : null}
    </section>
  );
}
