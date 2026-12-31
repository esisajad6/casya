const API_BASE = "";

export type AuthResponse = {
  access: string;
  refresh: string;
  user: {
    id: number;
    phone: string;
    full_name: string;
    is_staff: boolean;
  };
};

async function postAuth(path: string, body: unknown): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const detail =
      data?.detail ?? data?.phone?.[0] ?? data?.password?.[0] ?? "خطا در برقراری ارتباط با سرور";
    throw new Error(detail);
  }

  localStorage.setItem("kasia_access", data.access);
  localStorage.setItem("kasia_refresh", data.refresh);
  localStorage.setItem("kasia_user", JSON.stringify(data.user));
  return data as AuthResponse;
}

export function login(phone: string, password: string) {
  return postAuth("/api/auth/login", { phone, password });
}

export function register(phone: string, full_name: string, password: string) {
  return postAuth("/api/auth/register", { phone, full_name, password });
}
