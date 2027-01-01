"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

import {
  AuthRequiredError,
  createCaseDocument,
  createConsultation,
  deleteCaseDocument,
  listConsultations,
  getCase,
  listCaseDocuments,
  updateCaseDocument,
  type CaseDocumentItem,
  type CaseItem,
  type ConsultationRequest,
  type ConsultationRequest,
} from "@/lib/api";
import { Card, SectionHeading, Spinner } from "@/components/ui";

function formatSize(bytes: number): string {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function CaseDetailPage() {
  const params = useParams();
  const caseId = Number(params.id);
  const router = useRouter();

  const [caseItem, setCaseItem] = useState<CaseItem | null>(null);
  const [documents, setDocuments] = useState<CaseDocumentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [consultations, setConsultations] = useState<ConsultationRequest[]>([]);
  const [consultSubject, setConsultSubject] = useState("");
  const [consultDescription, setConsultDescription] = useState("");
  const [consultError, setConsultError] = useState("");
  const [consultSuccess, setConsultSuccess] = useState("");
  const [consultSubmitting, setConsultSubmitting] = useState(false);

  const [consultations, setConsultations] = useState<ConsultationRequest[]>([]);
  const [consultSubject, setConsultSubject] = useState("");
  const [consultDescription, setConsultDescription] = useState("");
  const [consultError, setConsultError] = useState("");
  const [consultSuccess, setConsultSuccess] = useState("");
  const [consultSubmitting, setConsultSubmitting] = useState(false);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [caseData, docs, consults] = await Promise.all([
        getCase(caseId),
        listCaseDocuments(caseId),
        listConsultations(caseId),
      ]);
      setCaseItem(caseData);
      setDocuments(docs);
      setConsultations(consults);
    } catch (err) {
      if (err instanceof AuthRequiredError) {
        router.push("/login");
        return;
      }
      setError(err instanceof Error ? err.message : "خطا در دریافت پرونده");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (Number.isFinite(caseId)) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caseId]);

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setText("");
    setFile(null);
  }

  function onEdit(doc: CaseDocumentItem) {
    setEditingId(doc.id);
    setTitle(doc.title);
    setText(doc.text);
    setFile(null);
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!title.trim() && !text.trim() && !file && !editingId) {
      setError("عنوان، متن یا فایل را وارد کنید.");
      return;
    }
    if (editingId && !title.trim() && !text.trim() && !file) {
      setError("برای ویرایش، حداقل عنوان یا متن را وارد کنید.");
      return;
    }

    setSubmitting(true);
    try {
      if (editingId) {
        await updateCaseDocument(caseId, editingId, {
          title,
          text,
          file,
        });
        setSuccess("مدرک با موفقیت ویرایش شد.");
      } else {
        await createCaseDocument(caseId, { title, text, file });
        setSuccess("مدرک ثبت شد.");
      }
      resetForm();
      await load();
    } catch (err) {
      if (err instanceof AuthRequiredError) {
        router.push("/login");
        return;
      }
      setError(err instanceof Error ? err.message : "خطا در ذخیره مدرک");
    } finally {
      setSubmitting(false);
    }
  }

  async function onDelete(doc: CaseDocumentItem) {
    const label = doc.title || doc.original_name || "این مدرک";
    if (!window.confirm(`«${label}» حذف شود؟`)) return;
    setError("");
    setSuccess("");
    try {
      await deleteCaseDocument(caseId, doc.id);
      if (editingId === doc.id) resetForm();
      setSuccess("مدرک حذف شد.");
      await load();
    } catch (err) {
      if (err instanceof AuthRequiredError) {
        router.push("/login");
        return;
      }
      setError(err instanceof Error ? err.message : "خطا در حذف مدرک");
    }
  }

  async function onConsultSubmit(e: React.FormEvent) {
    e.preventDefault();
    setConsultError("");
    setConsultSuccess("");
    setConsultSubmitting(true);
    try {
      await createConsultation(consultSubject.trim(), consultDescription.trim(), caseId);
      setConsultSubject("");
      setConsultDescription("");
      setConsultSuccess("درخواست مشاوره برای این پرونده ثبت شد.");
      setConsultations(await listConsultations(caseId));
    } catch (err) {
      if (err instanceof AuthRequiredError) {
        router.push("/login");
        return;
      }
      setConsultError(err instanceof Error ? err.message : "خطا در ثبت درخواست مشاوره");
    } finally {
      setConsultSubmitting(false);
    }
  }

  async function onConsultSubmit(e: React.FormEvent) {
    e.preventDefault();
    setConsultError("");
    setConsultSuccess("");
    setConsultSubmitting(true);
    try {
      await createConsultation(consultSubject.trim(), consultDescription.trim(), caseId);
      setConsultSubject("");
      setConsultDescription("");
      setConsultSuccess("درخواست مشاوره برای این پرونده ثبت شد.");
      setConsultations(await listConsultations(caseId));
    } catch (err) {
      if (err instanceof AuthRequiredError) {
        router.push("/login");
        return;
      }
      setConsultError(err instanceof Error ? err.message : "خطا در ثبت درخواست مشاوره");
    } finally {
      setConsultSubmitting(false);
    }
  }

  if (loading) {
    return (
      <section className="mx-auto flex max-w-4xl justify-center px-4 py-16">
        <Spinner />
      </section>
    );
  }

  if (!caseItem) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-16 md:px-8">
        <Card>
          <p className="text-sm text-red-700">{error || "پرونده پیدا نشد."}</p>
          <Link href="/my-cases" className="btn-primary mt-4 inline-block">
            بازگشت به پرونده‌های من
          </Link>
        </Card>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-4xl px-4 py-16 md:px-8">
      <Link href="/my-cases" className="text-sm text-brand-900">
        ← بازگشت به پرونده‌های من
      </Link>

      <SectionHeading title={caseItem.title} subtitle={caseItem.status_display} />

      <Card className="mt-6">
        <dl className="space-y-2 text-sm text-ink/70">
          {caseItem.case_number ? <div>شماره پرونده: {caseItem.case_number}</div> : null}
          {caseItem.court ? <div>مرجع رسیدگی: {caseItem.court}</div> : null}
          {caseItem.subject ? <div>موضوع: {caseItem.subject}</div> : null}
          {caseItem.lawyer_name ? <div>وکیل: {caseItem.lawyer_name}</div> : null}
          {caseItem.description ? <p className="leading-7">{caseItem.description}</p> : null}
          <p className="text-xs text-ink/50">
            آخرین بروزرسانی: {new Date(caseItem.updated_at).toLocaleString("fa-IR")}
          </p>
        </dl>
      </Card>

      <h2 className="mt-10 mb-4 text-lg font-bold">درخواست مشاوره برای این پرونده</h2>

      <Card>
        <form onSubmit={onConsultSubmit} className="space-y-4">
          <div>
            <label htmlFor="consult-subject" className="mb-1 block text-sm">
              موضوع
            </label>
            <input
              id="consult-subject"
              className="input-base w-full"
              value={consultSubject}
              onChange={(e) => setConsultSubject(e.target.value)}
              placeholder="مثلاً: مشکل در قرارداد کاری"
              required
            />
          </div>
          <div>
            <label htmlFor="consult-description" className="mb-1 block text-sm">
              شرح مسئله
            </label>
            <textarea
              id="consult-description"
              className="input-base w-full"
              value={consultDescription}
              onChange={(e) => setConsultDescription(e.target.value)}
              placeholder="جزئیات مسئله حقوقی خود را بنویسید..."
              rows={5}
              required
            />
          </div>
          {consultError ? (
            <p className="rounded-card bg-red-50 px-3 py-2 text-sm text-red-700">{consultError}</p>
          ) : null}
          {consultSuccess ? (
            <p className="rounded-card bg-green-50 px-3 py-2 text-sm text-green-700">
              {consultSuccess}
            </p>
          ) : null}
          <button type="submit" className="btn-primary w-full" disabled={consultSubmitting}>
            {consultSubmitting ? "در حال ثبت..." : "ثبت درخواست مشاوره"}
          </button>
        </form>
      </Card>

      <h3 className="mt-8 mb-4 text-base font-bold">مشاوره‌های این پرونده</h3>
      <div className="space-y-4">
        {consultations.length === 0 ? (
          <Card>
            <p className="text-sm text-ink/70">هنوز درخواستی برای این پرونده ثبت نشده است.</p>
          </Card>
        ) : (
          consultations.map((item) => (
            <Card key={item.id}>
              <div className="flex items-center justify-between gap-3">
                <h4 className="font-semibold">{item.subject}</h4>
                <span className="rounded-full bg-brand-50 px-3 py-1 text-xs text-brand-900">
                  {item.status_display}
                </span>
              </div>
              <p className="mt-2 text-sm leading-7 text-ink/70">{item.description}</p>
              <p className="mt-3 text-xs text-ink/50">
                {new Date(item.created_at).toLocaleString("fa-IR")}
              </p>
            </Card>
          ))
        )}
      </div>

      <h2 className="mt-10 mb-4 text-lg font-bold">درخواست مشاوره برای این پرونده</h2>

      <Card>
        <form onSubmit={onConsultSubmit} className="space-y-4">
          <div>
            <label htmlFor="consult-subject" className="mb-1 block text-sm">
              موضوع
            </label>
            <input
              id="consult-subject"
              className="input-base w-full"
              value={consultSubject}
              onChange={(e) => setConsultSubject(e.target.value)}
              placeholder="مثلاً: مشکل در قرارداد کاری"
              required
            />
          </div>
          <div>
            <label htmlFor="consult-description" className="mb-1 block text-sm">
              شرح مسئله
            </label>
            <textarea
              id="consult-description"
              className="input-base w-full"
              value={consultDescription}
              onChange={(e) => setConsultDescription(e.target.value)}
              placeholder="جزئیات مسئله حقوقی خود را بنویسید..."
              rows={5}
              required
            />
          </div>
          {consultError ? (
            <p className="rounded-card bg-red-50 px-3 py-2 text-sm text-red-700">{consultError}</p>
          ) : null}
          {consultSuccess ? (
            <p className="rounded-card bg-green-50 px-3 py-2 text-sm text-green-700">
              {consultSuccess}
            </p>
          ) : null}
          <button type="submit" className="btn-primary w-full" disabled={consultSubmitting}>
            {consultSubmitting ? "در حال ثبت..." : "ثبت درخواست مشاوره"}
          </button>
        </form>
      </Card>

      <h3 className="mt-8 mb-4 text-base font-bold">مشاوره‌های این پرونده</h3>
      <div className="space-y-4">
        {consultations.length === 0 ? (
          <Card>
            <p className="text-sm text-ink/70">هنوز درخواستی برای این پرونده ثبت نشده است.</p>
          </Card>
        ) : (
          consultations.map((item) => (
            <Card key={item.id}>
              <div className="flex items-center justify-between gap-3">
                <h4 className="font-semibold">{item.subject}</h4>
                <span className="rounded-full bg-brand-50 px-3 py-1 text-xs text-brand-900">
                  {item.status_display}
                </span>
              </div>
              <p className="mt-2 text-sm leading-7 text-ink/70">{item.description}</p>
              <p className="mt-3 text-xs text-ink/50">
                {new Date(item.created_at).toLocaleString("fa-IR")}
              </p>
            </Card>
          ))
        )}
      </div>

      <h2 className="mt-10 mb-4 text-lg font-bold">مدارک و توضیحات پرونده</h2>

      <Card>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label htmlFor="doc-title" className="mb-1 block text-sm">
              عنوان مدرک
            </label>
            <input
              id="doc-title"
              className="input-base w-full"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثلاً: شرح ماجرا یا رسید پرداخت"
            />
          </div>

          <div>
            <label htmlFor="doc-text" className="mb-1 block text-sm">
              متن توضیحات
            </label>
            <textarea
              id="doc-text"
              className="input-base w-full"
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={5}
              placeholder="توضیحات خود را بنویسید..."
            />
          </div>

          <div>
            <label htmlFor="doc-file" className="mb-1 block text-sm">
              فایل پیوست (عکس، صوت، ویدئو، PDF، DOCX، TXT و...)
            </label>
            <input
              id="doc-file"
              type="file"
              accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.webp,.mp3,.wav,.ogg,.mp4,.mov,.webm"
              className="input-base w-full"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
            {file ? <p className="mt-1 text-xs text-ink/60">{file.name}</p> : null}
          </div>

          {error ? (
            <p className="rounded-card bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
          ) : null}
          {success ? (
            <p className="rounded-card bg-green-50 px-3 py-2 text-sm text-green-700">{success}</p>
          ) : null}

          <div className="flex gap-3">
            <button type="submit" className="btn-primary w-full" disabled={submitting}>
              {submitting ? "در حال ذخیره..." : editingId ? "ذخیره ویرایش مدرک" : "ثبت مدرک"}
            </button>
            {editingId ? (
              <button type="button" className="btn-primary w-full" onClick={resetForm}>
                انصراف
              </button>
            ) : null}
          </div>
        </form>
      </Card>

      <div className="mt-8 space-y-4">
        {documents.length === 0 ? (
          <Card>
            <p className="text-sm text-ink/70">هنوز مدرک یا توضیحی برای این پرونده ثبت نشده است.</p>
          </Card>
        ) : (
          documents.map((doc) => (
            <Card key={doc.id}>
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-semibold">
                  {doc.title || doc.original_name || "مدرک بدون عنوان"}
                </h3>
                <span className="rounded-full bg-brand-50 px-3 py-1 text-xs text-brand-900">
                  {doc.kind_display}
                </span>
              </div>

              {doc.text ? <p className="mt-3 whitespace-pre-wrap leading-7">{doc.text}</p> : null}

              {doc.file_url && doc.kind === "image" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={doc.file_url}
                  alt={doc.title || doc.original_name}
                  className="mt-3 max-h-96 w-auto rounded-card"
                />
              ) : null}

              {doc.file_url && doc.kind === "audio" ? (
                <audio controls src={doc.file_url} className="mt-3 w-full" />
              ) : null}

              {doc.file_url && doc.kind === "video" ? (
                <video controls src={doc.file_url} className="mt-3 max-h-96 w-full rounded-card" />
              ) : null}

              {doc.file_url ? (
                <p className="mt-3 text-xs text-ink/60">
                  <a
                    href={doc.file_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-brand-900"
                  >
                    مشاهده / دانلود فایل
                  </a>
                  {doc.original_name ? ` — ${doc.original_name}` : ""}
                  {doc.size_bytes ? ` (${formatSize(doc.size_bytes)})` : ""}
                </p>
              ) : null}

              <p className="mt-2 text-xs text-ink/50">
                {new Date(doc.created_at).toLocaleString("fa-IR")}
              </p>

              <div className="mt-4 flex gap-3">
                <button type="button" className="btn-primary" onClick={() => onEdit(doc)}>
                  ویرایش
                </button>
                <button type="button" className="btn-primary" onClick={() => onDelete(doc)}>
                  حذف
                </button>
              </div>
            </Card>
          ))
        )}
      </div>
    </section>
  );
}
