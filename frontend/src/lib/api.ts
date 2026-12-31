const API_BASE = "";

export type AuthUser = {
  id: number;
  phone: string;
  full_name: string;
  is_staff: boolean;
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
