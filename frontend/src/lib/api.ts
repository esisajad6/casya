const API_BASE = "";

export type UserRole = "user" | "admin" | "content_producer" | "lawyer";

export type AuthUser = {
  id: number;
  phone: string;
  full_name: string;
  is_staff: boolean;
  is_superuser: boolean;
  role: UserRole;
  is_active?: boolean;
  can_view_all_cases?: boolean;
  can_manage_consultations?: boolean;
  can_manage_users?: boolean;
  can_publish_content?: boolean;
  date_joined?: string;
  last_login?: string | null;
};

export type AuthResponse = {
  user: AuthUser;
};

export class AuthRequiredError extends Error {
  constructor() {
    super("برای ادامه ابتدا وارد حساب کاربری شوید.");
    this.name = "AuthRequiredError";
  }
}

async function postAuth(path: string, body: unknown): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const detail =
      data?.detail ?? data?.phone?.[0] ?? data?.password?.[0] ?? "خطا در برقراری ارتباط با سرور";
    throw new Error(detail);
  }

  return data as AuthResponse;
}

export function login(phone: string, password: string) {
  return postAuth("/api/auth/login", { phone, password });
}

export function register(phone: string, full_name: string, password: string) {
  return postAuth("/api/auth/register", { phone, full_name, password });
}

export async function fetchMe(): Promise<AuthUser> {
  const res = await fetch(`${API_BASE}/api/auth/me/`, {
    credentials: "same-origin",
  });
  if (res.status === 401) throw new AuthRequiredError();
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.detail ?? "خطا در دریافت اطلاعات کاربر");
  }
  return data as AuthUser;
}

export async function logout(): Promise<void> {
  await fetch(`${API_BASE}/api/auth/logout/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify({}),
  }).catch(() => undefined);
}

export type ConsultationRequest = {
  id: number;
  case: number | null;
  case_title: string | null;
  subject: string;
  description: string;
  status: string;
  status_display: string;
  created_at: string;
  updated_at: string;
  is_urgent: boolean;
  receipt: string | null;
  receipt_status: string;
  receipt_status_display: string;
  admin_note: string;
  assigned_lawyer: number | null;
};

export async function listConsultations(caseId?: number): Promise<ConsultationRequest[]> {
  const query = caseId ? `?case=${caseId}` : "";
  const res = await fetch(`${API_BASE}/api/consultations${query}`, {
    credentials: "same-origin",
  });

  if (res.status === 401) throw new AuthRequiredError();
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.detail ?? "خطا در دریافت درخواست‌های مشاوره");
  }
  return data as ConsultationRequest[];
}

export async function updateConsultation(
  id: number,
  payload: Partial<ConsultationRequest>,
): Promise<ConsultationRequest> {
  const res = await fetch(`${API_BASE}/api/consultations/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(payload),
  });
  if (res.status === 401) throw new AuthRequiredError();
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.detail ?? "خطا در به‌روزرسانی مشاوره");
  }
  return data as ConsultationRequest;
}

export async function createConsultation(
  subject: string,
  description: string,
  caseId: number,
  isUrgent: boolean = false,
  receiptFile?: File | null,
): Promise<ConsultationRequest> {
  const form = new FormData();
  form.append("subject", subject);
  form.append("description", description);
  form.append("case", String(caseId));
  form.append("is_urgent", isUrgent ? "true" : "false");
  if (receiptFile) form.append("receipt", receiptFile);
  const res = await fetch(`${API_BASE}/api/consultations`, {
    method: "POST",
    credentials: "same-origin",
    body: form,
  });

  if (res.status === 401) throw new AuthRequiredError();
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail =
      data?.detail ??
      data?.subject?.[0] ??
      data?.description?.[0] ??
      data?.case?.[0] ??
      data?.non_field_errors?.[0] ??
      data?.receipt?.[0] ??
      "خطا در ثبت درخواست مشاوره";
    throw new Error(detail);
  }
  return data as ConsultationRequest;
}

export type CaseItem = {
  id: number;
  title: string;
  case_number: string;
  lawyer_name: string;
  assigned_lawyer?: number | null;
  assigned_lawyer_name?: string;
  assigned_lawyer_phone?: string;
  owner_phone?: string;
  court: string;
  subject: string;
  description: string;
  status: string;
  status_display: string;
  next_hearing_at: string | null;
  documents_count?: number;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
};

export type CasePayload = {
  title: string;
  case_number?: string;
  lawyer_name?: string;
  court?: string;
  subject?: string;
  description?: string;
  status?: string;
};

async function parseJson(res: Response): Promise<unknown> {
  return res.json().catch(() => ({}));
}

function firstError(data: Record<string, unknown>, fallback: string): string {
  const detail = data?.detail;
  if (typeof detail === "string") return detail;
  for (const key of ["title", "case_number", "status", "next_hearing_at"]) {
    const v = data?.[key];
    if (Array.isArray(v) && typeof v[0] === "string") return v[0];
  }
  return fallback;
}

export async function listCases(): Promise<CaseItem[]> {
  const res = await fetch(`${API_BASE}/api/cases/`, { credentials: "same-origin" });
  if (res.status === 401) throw new AuthRequiredError();
  const data = (await parseJson(res)) as Record<string, unknown>;
  if (!res.ok) throw new Error(String(data?.detail ?? "خطا در دریافت پرونده‌ها"));
  return data as unknown as CaseItem[];
}

export async function createCase(payload: CasePayload): Promise<CaseItem> {
  const res = await fetch(`${API_BASE}/api/cases/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(payload),
  });
  if (res.status === 401) throw new AuthRequiredError();
  const data = (await parseJson(res)) as Record<string, unknown>;
  if (!res.ok) throw new Error(firstError(data, "خطا در ساخت پرونده"));
  return data as unknown as CaseItem;
}

export async function updateCase(id: number, payload: CasePayload): Promise<CaseItem> {
  const res = await fetch(`${API_BASE}/api/cases/${id}/`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(payload),
  });
  if (res.status === 401) throw new AuthRequiredError();
  const data = (await parseJson(res)) as Record<string, unknown>;
  if (!res.ok) throw new Error(firstError(data, "خطا در ویرایش پرونده"));
  return data as unknown as CaseItem;
}

export async function deleteCase(id: number): Promise<void> {
  const res = await fetch(`${API_BASE}/api/cases/${id}/`, {
    method: "DELETE",
    credentials: "same-origin",
  });
  if (res.status === 401) throw new AuthRequiredError();
  if (!res.ok) {
    const data = (await parseJson(res)) as Record<string, unknown>;
    throw new Error(firstError(data, "خطا در حذف پرونده"));
  }
}

export async function getCase(id: number): Promise<CaseItem> {
  const res = await fetch(`${API_BASE}/api/cases/${id}/`, {
    credentials: "same-origin",
  });
  if (res.status === 401) throw new AuthRequiredError();
  const data = (await parseJson(res)) as Record<string, unknown>;
  if (!res.ok) throw new Error(String(data?.detail ?? "خطا در دریافت پرونده"));
  return data as unknown as CaseItem;
}

export type CaseDocumentItem = {
  id: number;
  case: number;
  title: string;
  kind: string;
  kind_display: string;
  text: string;
  file: string | null;
  file_url: string | null;
  original_name: string;
  content_type: string;
  size_bytes: number;
  created_at: string;
  updated_at: string;
};

function documentError(data: Record<string, unknown>, fallback: string): string {
  const detail = data?.detail;
  if (typeof detail === "string") return detail;
  for (const key of ["title", "text", "file", "kind"]) {
    const v = data?.[key];
    if (Array.isArray(v) && typeof v[0] === "string") return v[0];
    if (typeof v === "string") return v;
  }
  return fallback;
}

function inferDocumentKind(file: File): string {
  if (file.type.startsWith("image/")) return "image";
  if (file.type.startsWith("audio/")) return "audio";
  if (file.type.startsWith("video/")) return "video";
  return "file";
}

export async function listCaseDocuments(caseId: number): Promise<CaseDocumentItem[]> {
  const res = await fetch(`${API_BASE}/api/cases/${caseId}/documents/`, {
    credentials: "same-origin",
  });
  if (res.status === 401) throw new AuthRequiredError();
  const data = (await parseJson(res)) as Record<string, unknown>;
  if (!res.ok) throw new Error(String(data?.detail ?? "خطا در دریافت مدارک"));
  return data as unknown as CaseDocumentItem[];
}

export async function createCaseDocument(
  caseId: number,
  payload: { title?: string; text?: string; file?: File | null },
): Promise<CaseDocumentItem> {
  const form = new FormData();
  form.append("title", payload.title?.trim() ?? "");
  form.append("text", payload.text?.trim() ?? "");
  form.append("kind", payload.file ? inferDocumentKind(payload.file) : "text");
  if (payload.file) form.append("file", payload.file);

  const res = await fetch(`${API_BASE}/api/cases/${caseId}/documents/`, {
    method: "POST",
    credentials: "same-origin",
    body: form,
  });
  if (res.status === 401) throw new AuthRequiredError();
  const data = (await parseJson(res)) as Record<string, unknown>;
  if (!res.ok) throw new Error(documentError(data, "خطا در ثبت مدرک"));
  return data as unknown as CaseDocumentItem;
}

export async function updateCaseDocument(
  caseId: number,
  id: number,
  payload: { title?: string; text?: string; file?: File | null },
): Promise<CaseDocumentItem> {
  const form = new FormData();
  form.append("title", payload.title?.trim() ?? "");
  form.append("text", payload.text?.trim() ?? "");
  if (payload.file) {
    form.append("kind", inferDocumentKind(payload.file));
    form.append("file", payload.file);
  }

  const res = await fetch(`${API_BASE}/api/cases/${caseId}/documents/${id}/`, {
    method: "PATCH",
    credentials: "same-origin",
    body: form,
  });
  if (res.status === 401) throw new AuthRequiredError();
  const data = (await parseJson(res)) as Record<string, unknown>;
  if (!res.ok) throw new Error(documentError(data, "خطا در ویرایش مدرک"));
  return data as unknown as CaseDocumentItem;
}

export async function deleteCaseDocument(caseId: number, id: number): Promise<void> {
  const res = await fetch(`${API_BASE}/api/cases/${caseId}/documents/${id}/`, {
    method: "DELETE",
    credentials: "same-origin",
  });
  if (res.status === 401) throw new AuthRequiredError();
  if (!res.ok) {
    const data = (await parseJson(res)) as Record<string, unknown>;
    throw new Error(documentError(data, "خطا در حذف مدرک"));
  }
}

type DetailResponse = { detail: string };

async function postDetail(path: string, body: unknown): Promise<DetailResponse> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail =
      data?.detail ??
      data?.phone?.[0] ??
      data?.code?.[0] ??
      data?.new_password?.[0] ??
      "خطا در برقراری ارتباط با سرور";
    throw new Error(detail);
  }
  return data as DetailResponse;
}

export function requestPasswordReset(phone: string) {
  return postDetail("/api/auth/password-reset/request", { phone });
}

export function confirmPasswordReset(phone: string, code: string, newPassword: string) {
  return postDetail("/api/auth/password-reset/confirm", {
    phone,
    code,
    new_password: newPassword,
  });
}

export type PostItem = {
  id: number;
  title: string;
  slug: string;
  summary: string;
  content: string;
  image_url: string;
  author_name: string;
  status: "draft" | "published";
  published_at: string | null;
  seo_title: string;
  seo_description: string;
  seo_keywords: string;
  section: string;
  video_url: string;
  audio_url: string;
  file_url: string;
  file_name: string;
};

export async function listPosts(): Promise<PostItem[]> {
  const res = await fetch(`${API_BASE}/api/blog/`, { credentials: "same-origin" });
  if (!res.ok) throw new Error("خطا در دریافت مقاله‌ها");
  return (await res.json()) as PostItem[];
}

export type SitePageItem = {
  id: number;
  key: string;
  title: string;
  subtitle: string;
  body: string;
  image_url: string;
  video_url: string;
  audio_url: string;
  file_url: string;
  file_name: string;
  seo_title: string;
  seo_description: string;
  updated_at?: string;
};

export async function listSitePages(): Promise<SitePageItem[]> {
  const res = await fetch(`${API_BASE}/api/blog/site-pages/`, { credentials: "same-origin" });
  if (!res.ok) throw new Error("خطا در دریافت صفحات سایت");
  const data = (await res.json()) as unknown;
  return Array.isArray(data)
    ? (data as SitePageItem[])
    : ((data as { results: SitePageItem[] }).results ?? []);
}

export async function getSitePage(key: string): Promise<SitePageItem> {
  const res = await fetch(`${API_BASE}/api/blog/site-pages/${key}/`, {
    credentials: "same-origin",
  });
  if (!res.ok) throw new Error("این صفحه هنوز در پنل محتوا مقداردهی نشده است");
  return (await res.json()) as SitePageItem;
}

export async function upsertSitePage(
  key: string,
  input: Omit<SitePageItem, "id" | "key" | "updated_at">,
): Promise<SitePageItem> {
  const existing = await fetch(`${API_BASE}/api/blog/site-pages/${key}/`, {
    credentials: "same-origin",
  });
  const method = existing.ok ? "PATCH" : "POST";
  const path = existing.ok ? `/api/blog/site-pages/${key}/` : "/api/blog/site-pages/";
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify({ ...input, key }),
  });
  if (res.status === 401) throw new AuthRequiredError();
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) throw new Error(String(data?.detail ?? "خطا در ذخیره صفحه"));
  return data as unknown as SitePageItem;
}

export type PostInput = {
  title: string;
  slug: string;
  summary: string;
  content: string;
  image_url: string;
  status: "draft" | "published";
  seo_title: string;
  seo_description: string;
  seo_keywords: string;
  section: string;
  video_url: string;
  audio_url: string;
  file_url: string;
  file_name: string;
};

async function postJson(path: string, method: string, body?: unknown): Promise<PostItem> {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401) throw new AuthRequiredError();
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    const detail = data?.detail ?? Object.values(data)[0] ?? "خطا در ذخیره پست";
    throw new Error(Array.isArray(detail) ? String(detail[0]) : String(detail));
  }
  return data as unknown as PostItem;
}

export function createPost(input: PostInput): Promise<PostItem> {
  return postJson("/api/blog/", "POST", input);
}
export function updatePost(slug: string, input: PostInput): Promise<PostItem> {
  return postJson(`/api/blog/${slug}/`, "PATCH", input);
}
export async function deletePost(slug: string): Promise<void> {
  const res = await fetch(`${API_BASE}/api/blog/${slug}/`, {
    method: "DELETE",
    credentials: "same-origin",
  });
  if (res.status === 401) throw new AuthRequiredError();
  if (!res.ok && res.status !== 204) throw new Error("خطا در حذف پست");
}

export async function getPostBySlug(slug: string): Promise<PostItem> {
  const res = await fetch(`${API_BASE}/api/blog/${slug}/`, { credentials: "same-origin" });
  if (!res.ok) throw new Error("مقاله یافت نشد");
  return (await res.json()) as PostItem;
}

export type CaseMessageItem = {
  id: number;
  role: "user" | "assistant";
  content: string;
  created_at: string;
};

export type CaseMessagePair = {
  user: CaseMessageItem;
  assistant: CaseMessageItem;
};

export async function listCaseMessages(caseId: number): Promise<CaseMessageItem[]> {
  const res = await fetch(`${API_BASE}/api/cases/${caseId}/chat/`, {
    credentials: "same-origin",
  });
  if (res.status === 401) throw new AuthRequiredError();
  const data = (await parseJson(res)) as Record<string, unknown>;
  if (!res.ok) throw new Error(String(data?.detail ?? "خطا در دریافت گفت‌وگو"));
  return data as unknown as CaseMessageItem[];
}

export async function sendCaseMessage(caseId: number, content: string): Promise<CaseMessagePair> {
  const res = await fetch(`${API_BASE}/api/cases/${caseId}/chat/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify({ content }),
  });
  if (res.status === 401) throw new AuthRequiredError();
  const data = (await parseJson(res)) as Record<string, unknown>;
  if (!res.ok) {
    const detail = Array.isArray(data?.content)
      ? String(data.content[0])
      : String(data?.detail ?? "خطا در ارسال پیام");
    throw new Error(detail);
  }
  return data as unknown as CaseMessagePair;
}

export async function listAdminUsers(params?: { q?: string; role?: string }): Promise<AuthUser[]> {
  const qs = new URLSearchParams();
  if (params?.q) qs.set("q", params.q);
  if (params?.role) qs.set("role", params.role);
  const suffix = qs.toString() ? `?${qs}` : "";
  const res = await fetch(`${API_BASE}/api/auth/admin-users/${suffix}`, {
    credentials: "same-origin",
  });
  if (res.status === 401) throw new AuthRequiredError();
  const data = await res.json().catch(() => ({}));
  if (!res.ok)
    throw new Error(data?.detail ?? "دسترسی ندارید؛ فقط ادمین اصلی به لیست کاربران دسترسی دارد.");
  return data as AuthUser[];
}

export async function updateAdminUser(id: number, payload: Partial<AuthUser>): Promise<AuthUser> {
  const res = await fetch(`${API_BASE}/api/auth/admin-users/${id}/`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(payload),
  });
  if (res.status === 401) throw new AuthRequiredError();
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.detail ?? "خطا در به‌روزرسانی کاربر");
  return data as AuthUser;
}
