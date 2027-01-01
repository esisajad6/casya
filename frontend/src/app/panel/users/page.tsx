"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { fetchMe, listAdminUsers, updateAdminUser, type AuthUser, type UserRole } from "@/lib/api";

const ROLE_LABEL: Record<UserRole, string> = {
  user: "کاربر عادی",
  admin: "مدیر",
  lawyer: "وکیل",
  content_producer: "تولیدکننده محتوا",
};

function hasAdminAccess(user: AuthUser | null): boolean {
  return Boolean(
    user &&
    (user.is_superuser ||
      user.is_staff ||
      user.role === "admin" ||
      user.role === "lawyer" ||
      user.role === "content_producer" ||
      user.can_manage_users ||
      user.can_manage_consultations ||
      user.can_view_all_cases),
  );
}

export default function PanelUsersPage() {
  const [me, setMe] = useState<AuthUser | null>(null);
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [q, setQ] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [query, setQuery] = useState("");

  const isMainAdmin = Boolean(me && (me.phone === "09189838939" || me.is_superuser));

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const current = await fetchMe();
      setMe(current);
      if (!(current.phone === "09189838939" || current.is_superuser)) {
        setError("فقط ادمین اصلی (09189838939) به مدیریت کاربران دسترسی دارد.");
        setUsers([]);
        return;
      }
      const data = await listAdminUsers({ q: query || undefined, role: roleFilter || undefined });
      setUsers(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا در دریافت کاربران");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [query, roleFilter]);

  useEffect(() => {
    load();
  }, [load]);

  async function patch(user: AuthUser, payload: Partial<AuthUser>) {
    setError("");
    setMessage("");
    try {
      const updated = await updateAdminUser(user.id, payload);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      setMessage(`کاربر ${updated.phone} به‌روزرسانی شد.`);
      if (me && updated.id === me.id) setMe(updated);
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا در به‌روزرسانی کاربر");
    }
  }

  if (loading) return <main style={{ padding: 24 }}>در حال بارگذاری…</main>;

  return (
    <main style={{ maxWidth: 1200, margin: "0 auto", padding: 24 }}>
      <Link href="/panel">← بازگشت به پنل</Link>
      <h1 style={{ marginTop: 16 }}>مدیریت کاربران و دسترسی‌ها</h1>
      <p>
        فقط ادمین اصلی: <strong>09189838939</strong>
      </p>
      {me ? (
        <p style={{ opacity: 0.8 }}>
          شما: {me.full_name || "-"} ({me.phone}) — {ROLE_LABEL[me.role] ?? me.role}
          {me.is_superuser ? " — سوپرادمین" : ""}
        </p>
      ) : null}
      {error ? <p style={{ color: "crimson" }}>{error}</p> : null}
      {message ? <p style={{ color: "green" }}>{message}</p> : null}

      {!isMainAdmin ? (
        <p>دسترسی ندارید. این بخش فقط برای ادمین اصلی فعال است.</p>
      ) : (
        <>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setQuery(q.trim());
            }}
            style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "16px 0" }}
          >
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="جستجو با موبایل یا نام…"
              style={{ padding: 10, minWidth: 240 }}
            />
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              style={{ padding: 10 }}
            >
              <option value="">همه نقش‌ها</option>
              <option value="user">کاربر عادی</option>
              <option value="lawyer">وکیل</option>
              <option value="admin">مدیر</option>
              <option value="content_producer">تولیدکننده محتوا</option>
            </select>
            <button className="btn-primary" type="submit">
              جستجو
            </button>
            <button
              className="btn-outline"
              type="button"
              onClick={() => {
                setQ("");
                setQuery("");
                setRoleFilter("");
              }}
            >
              حذف فیلتر
            </button>
          </form>

          <p>{users.length} کاربر</p>
          <div style={{ display: "grid", gap: 12 }}>
            {users.map((u) => {
              const isMain = u.phone === "09189838939";
              return (
                <section
                  key={u.id}
                  style={{ border: "1px solid #ddd", borderRadius: 12, padding: 16 }}
                >
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                    <strong>{u.full_name || "بدون نام"}</strong>
                    <span>{u.phone}</span>
                    <span>{ROLE_LABEL[u.role] ?? u.role}</span>
                    {u.is_superuser ? <span>سوپرادمین</span> : null}
                    {u.is_staff ? <span>Staff</span> : null}
                    {u.is_active === false ? (
                      <span style={{ color: "crimson" }}>غیرفعال</span>
                    ) : (
                      <span style={{ color: "green" }}>فعال</span>
                    )}
                    {isMain ? <span>ادمین اصلی</span> : null}
                  </div>

                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
                    <label>
                      نقش
                      <select
                        disabled={isMain}
                        value={u.role}
                        onChange={(e) => patch(u, { role: e.target.value as UserRole })}
                        style={{ display: "block", padding: 8, marginTop: 4 }}
                      >
                        <option value="user">کاربر عادی</option>
                        <option value="lawyer">وکیل</option>
                        <option value="admin">مدیر</option>
                        <option value="content_producer">تولیدکننده محتوا</option>
                      </select>
                    </label>

                    <label style={{ display: "flex", gap: 6, alignItems: "center" }}>
                      <input
                        type="checkbox"
                        disabled={isMain}
                        checked={Boolean(u.is_active ?? true)}
                        onChange={(e) => patch(u, { is_active: e.target.checked })}
                      />
                      فعال
                    </label>
                    <label style={{ display: "flex", gap: 6, alignItems: "center" }}>
                      <input
                        type="checkbox"
                        disabled={isMain}
                        checked={Boolean(u.can_view_all_cases)}
                        onChange={(e) => patch(u, { can_view_all_cases: e.target.checked })}
                      />
                      مشاهده همه پرونده‌ها
                    </label>
                    <label style={{ display: "flex", gap: 6, alignItems: "center" }}>
                      <input
                        type="checkbox"
                        disabled={isMain}
                        checked={Boolean(u.can_manage_consultations)}
                        onChange={(e) => patch(u, { can_manage_consultations: e.target.checked })}
                      />
                      مدیریت مشاوره‌ها
                    </label>
                    <label style={{ display: "flex", gap: 6, alignItems: "center" }}>
                      <input
                        type="checkbox"
                        disabled={isMain}
                        checked={Boolean(u.can_manage_users)}
                        onChange={(e) => patch(u, { can_manage_users: e.target.checked })}
                      />
                      مدیریت کاربران
                    </label>
                    <label style={{ display: "flex", gap: 6, alignItems: "center" }}>
                      <input
                        type="checkbox"
                        disabled={isMain}
                        checked={Boolean(u.can_publish_content)}
                        onChange={(e) => patch(u, { can_publish_content: e.target.checked })}
                      />
                      انتشار محتوا
                    </label>
                  </div>

                  <p style={{ fontSize: 12, opacity: 0.7, marginTop: 8 }}>
                    عضویت: {u.date_joined ? new Date(u.date_joined).toLocaleString("fa-IR") : "-"}
                    {" | "}آخرین ورود:{" "}
                    {u.last_login ? new Date(u.last_login).toLocaleString("fa-IR") : "-"}
                  </p>
                  {isMain ? (
                    <p style={{ fontSize: 12 }}>
                      نقش و دسترسی ادمین اصلی قفل است تا سیستم قفل نشود.
                    </p>
                  ) : null}
                </section>
              );
            })}
            {!users.length ? <p>کاربری یافت نشد.</p> : null}
          </div>
        </>
      )}
    </main>
  );
}
