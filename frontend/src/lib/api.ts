const API_BASE = "";

export type UserRole = "user" | "admin" | "content_producer";

export type AuthUser = {
  id: number;
  phone: string;
  full_name: string;
  is_staff: boolean;
  is_superuser: boolean;
  role: UserRole;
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
  subject: string;
  description: string;
  status: string;
  status_display: string;
  created_at: string;
  updated_at: string;
};

export async function listConsultations(): Promise<ConsultationRequest[]> {
  const res = await fetch(`${API_BASE}/api/consultations`, {
    credentials: "same-origin",
  });

  if (res.status === 401) throw new AuthRequiredError();
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.detail ?? "خطا در دریافت درخواست‌های مشاوره");
  }
  return data as ConsultationRequest[];
}

export async function createConsultation(
  subject: string,
  description: string,
): Promise<ConsultationRequest> {
  const res = await fetch(`${API_BASE}/api/consultations`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "same-origin",
    body: JSON.stringify({ subject, description }),
  });

  if (res.status === 401) throw new AuthRequiredError();
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail =
      data?.detail ?? data?.subject?.[0] ?? data?.description?.[0] ?? "خطا در ثبت درخواست مشاوره";
    throw new Error(detail);
  }
  return data as ConsultationRequest;
}

export type CaseItem = {
  id: number;
  title: string;
  case_number: string;
  lawyer_name: string;
  court: string;
  subject: string;
  description: string;
  status: string;
  status_display: string;
  next_hearing_at: string | null;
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
};

export async function listPosts(): Promise<PostItem[]> {
  const res = await fetch(`${API_BASE}/api/blog/`, { credentials: "same-origin" });
  if (!res.ok) throw new Error("خطا در دریافت مقاله‌ها");
  return (await res.json()) as PostItem[];
}

export async function getPostBySlug(slug: string): Promise<PostItem> {
  const res = await fetch(`${API_BASE}/api/blog/${slug}/`, { credentials: "same-origin" });
  if (!res.ok) throw new Error("مقاله یافت نشد");
  return (await res.json()) as PostItem;
}
