"use client";

import {
  ArrowLeft,
  CheckCircle2,
  Lock,
  LogOut,
  Search,
  Shield,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  createUserByAdmin,
  deleteUserByAdmin,
  loadUsers,
  toggleUserRoadmapAccess,
  toggleUserRoleByAdmin,
  type AppUser,
} from "@/lib/auth-store";
import {
  fetchAllSupabaseUsers,
  updateSupabaseUserAccess,
  updateSupabaseUserRole,
} from "@/lib/supabase-users";
import { useAppLocale, useAuth } from "@/components/providers";
import { ThemeToggle } from "@/components/theme-toggle";

type AdminTab = "overview" | "users" | "add";

export default function AdminPage() {
  const router = useRouter();
  const { locale, setLocale } = useAppLocale();
  const { session, authReady, refreshSession, signOut } = useAuth();

  const [tab, setTab] = useState<AdminTab>("users");
  const [users, setUsers] = useState<AppUser[]>([]);
  const [search, setSearch] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("123456");
  const [allowRoadmap, setAllowRoadmap] = useState(false);
  const [role, setRole] = useState<"user" | "admin">("user");
  const [notice, setNotice] = useState<string | null>(null);
  const [source, setSource] = useState<"supabase" | "local">("local");

  useEffect(() => {
    setUsers(loadUsers());
    void fetchAllSupabaseUsers().then((remote) => {
      if (remote && remote.length > 0) {
        setUsers(remote);
        setSource("supabase");
      }
    });
  }, []);

  useEffect(() => {
    if (!authReady) return;
    if (!session) {
      router.replace("/admin/login");
    }
  }, [authReady, session, router]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q),
    );
  }, [users, search]);

  const stats = useMemo(() => {
    const total = users.length;
    const allowed = users.filter((u) => u.role === "admin" || u.roadmapAllowed).length;
    const locked = total - allowed;
    const admins = users.filter((u) => u.role === "admin").length;
    return { total, allowed, locked, admins };
  }, [users]);

  if (!authReady || !session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] text-[14px] text-[var(--label-3)]">
        Loading Admin Console...
      </div>
    );
  }

  if (session.role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-4">
        <div className="grouped w-full max-w-md p-8 text-center">
          <Lock size={28} className="mx-auto mb-3 text-[var(--negative)]" />
          <h1 className="text-[22px] font-bold">
            {locale === "bn" ? "শুধু Admin প্রবেশ করতে পারবে" : "Admin access only"}
          </h1>
          <p className="mt-2 text-[14px] text-[var(--label-2)]">
            {locale === "bn"
              ? `তুমি এখন "${session.email}" হিসেবে লগইন আছো। Admin Panel খুলতে Admin একাউন্টে লগইন করো।`
              : `Signed in as ${session.email}. Sign in with an Admin account to manage users.`}
          </p>
          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Link href="/admin/login" className="btn-primary">
              Admin Login
            </Link>
            <Link href="/" className="btn-secondary">
              User Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  function flash(msg: string) {
    setNotice(msg);
    setTimeout(() => setNotice(null), 2500);
  }

  async function handleToggleAccess(id: string) {
    if (source === "supabase") {
      const target = users.find((u) => u.id === id);
      if (!target) return;
      const ok = await updateSupabaseUserAccess(id, !target.roadmapAllowed);
      if (ok) {
        setUsers((prev) =>
          prev.map((u) =>
            u.id === id ? { ...u, roadmapAllowed: !u.roadmapAllowed } : u,
          ),
        );
        refreshSession();
        flash(locale === "bn" ? "পারমিশন Supabase-এ আপডেট হয়েছে" : "Access updated in Supabase");
        return;
      }
    }
    setUsers(toggleUserRoadmapAccess(id));
    refreshSession();
    flash(locale === "bn" ? "পারমিশন আপডেট হয়েছে" : "Access updated");
  }

  async function handleToggleRole(id: string) {
    if (source === "supabase") {
      const target = users.find((u) => u.id === id);
      if (!target) return;
      const nextRole: "admin" | "user" = target.role === "admin" ? "user" : "admin";
      const ok = await updateSupabaseUserRole(id, nextRole);
      if (ok) {
        setUsers((prev) =>
          prev.map((u) =>
            u.id === id
              ? { ...u, role: nextRole, roadmapAllowed: nextRole === "admin" ? true : u.roadmapAllowed }
              : u,
          ),
        );
        refreshSession();
        flash(locale === "bn" ? "রোল Supabase-এ আপডেট হয়েছে" : "Role updated in Supabase");
        return;
      }
    }
    setUsers(toggleUserRoleByAdmin(id));
    refreshSession();
    flash(locale === "bn" ? "রোল পরিবর্তন হয়েছে" : "Role updated");
  }

  function handleDelete(id: string) {
    setUsers(deleteUserByAdmin(id));
    flash(locale === "bn" ? "ইউজার মুছে ফেলা হয়েছে" : "User removed");
  }

  function handleAddUser(e: FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setUsers(createUserByAdmin(name, email, password, allowRoadmap, role));
    setName("");
    setEmail("");
    setPassword("123456");
    setAllowRoadmap(false);
    setRole("user");
    setTab("users");
    flash(locale === "bn" ? "নতুন ইউজার যোগ হয়েছে" : "User added");
  }

  const navItems: { id: AdminTab; label: string; icon: typeof Users }[] = [
    { id: "overview", label: locale === "bn" ? "সারসংক্ষেপ" : "Overview", icon: Shield },
    { id: "users", label: locale === "bn" ? "ইউজার লিস্ট" : "Users & access", icon: Users },
    { id: "add", label: locale === "bn" ? "নতুন ইউজার" : "Add user", icon: UserPlus },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg)]" lang={locale}>
      {/* Dedicated Admin Fixed Sidebar */}
      <aside className="glass hidden md:fixed md:inset-y-0 md:left-0 md:z-40 md:flex md:w-64 md:flex-col md:border-r md:px-4 md:py-5">
        <div className="mb-6 flex items-center gap-3 px-2">
          <img
            src="/logo.jpg"
            alt="Bounty Hunter"
            className="h-9 w-9 rounded-[10px] object-cover"
          />
          <div>
            <div className="text-[16px] font-semibold leading-tight text-[var(--label)]">
              Bounty Hunter
            </div>
            <div className="text-[12px] font-medium text-[var(--accent)]">
              Admin Console
            </div>
          </div>
        </div>

        <nav className="flex flex-1 flex-col gap-1">
          {navItems.map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`no-focus-ring flex h-10 items-center gap-3 rounded-[10px] px-3 text-left text-[14px] font-medium transition ${
                  active
                    ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "text-[var(--label-2)] hover:bg-[var(--surface-2)] hover:text-[var(--label)]"
                }`}
              >
                <Icon size={18} strokeWidth={active ? 2.1 : 1.75} />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-[var(--separator)] pt-4">
          <Link
            href="/"
            className="btn-secondary h-10 w-full justify-start text-[13px]"
          >
            <ArrowLeft size={15} />
            <span>{locale === "bn" ? "ইউজার ড্যাশবোর্ডে যাও" : "Open User Panel"}</span>
          </Link>

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => setLocale(locale === "bn" ? "en" : "bn")}
              className="no-focus-ring h-8 rounded-lg bg-[var(--surface-2)] px-2.5 text-[12px] font-medium text-[var(--label)]"
            >
              {locale === "bn" ? "EN" : "বাংলা"}
            </button>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <button
                type="button"
                onClick={() => {
                  signOut();
                  router.replace("/admin/login");
                }}
                aria-label="Sign out"
                className="no-focus-ring flex h-9 w-9 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--negative)]"
              >
                <LogOut size={15} />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Admin Workspace */}
      <div className="flex min-h-screen flex-col md:pl-64 md:pt-14">
        {/* Fixed Admin Top Bar */}
        <header className="glass sticky top-0 z-30 flex h-14 items-center justify-between border-b px-4 md:fixed md:top-0 md:right-0 md:left-64 md:px-8">
          <div className="flex items-center gap-2.5">
            <Shield size={16} className="text-[var(--accent)]" />
            <span className="text-[15px] font-semibold">Admin Console</span>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/" className="btn-secondary h-9 px-3 text-[13px]">
              User Panel
            </Link>
            <button
              type="button"
              onClick={() => {
                signOut();
                router.replace("/admin/login");
              }}
              className="no-focus-ring h-9 rounded-[10px] bg-[var(--surface-2)] px-3 text-[13px] font-medium text-[var(--negative)] md:hidden"
            >
              Logout
            </button>
          </div>
        </header>

        {/* Mobile Tabs */}
        <div className="flex gap-1.5 overflow-x-auto px-4 pt-4 md:hidden">
          {navItems.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`no-focus-ring shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-medium ${
                tab === id
                  ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                  : "bg-[var(--surface)] text-[var(--label-2)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <main className="mx-auto w-full max-w-[960px] flex-1 space-y-6 px-4 py-6 md:px-8 md:py-8">
          <div>
            <h1 className="text-[32px] font-bold leading-[38px] tracking-tight">
              {tab === "overview"
                ? locale === "bn"
                  ? "অ্যাডমিন সারসংক্ষেপ"
                  : "Overview"
                : tab === "users"
                  ? locale === "bn"
                    ? "ইউজার ও পারমিশন"
                    : "Users & access"
                  : locale === "bn"
                    ? "নতুন ইউজার যোগ করো"
                    : "Add user"}
            </h1>
            <p className="mt-1 text-[15px] text-[var(--label-2)]">
              {locale === "bn"
                ? "এখান থেকে ঠিক করো কোন ইউজার ১৪০ দিনের Roadmap এবং Telegram Alerts পাবে।"
                : "Control which users can access the 140-day Roadmap and Telegram Alerts."}
            </p>
          </div>

          {notice && (
            <div className="flex items-center gap-2 rounded-[12px] bg-[var(--positive-soft)] px-4 py-2.5 text-[14px] font-medium text-[var(--positive)]">
              <CheckCircle2 size={16} />
              <span>{notice}</span>
            </div>
          )}

          {/* Stats strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatCard label={locale === "bn" ? "মোট ইউজার" : "Total users"} value={stats.total} />
            <StatCard label={locale === "bn" ? "অনুমোদিত" : "Allowed"} value={stats.allowed} color="var(--positive)" />
            <StatCard label={locale === "bn" ? "লক করা" : "Restricted"} value={stats.locked} color="var(--caution)" />
            <StatCard label="Admins" value={stats.admins} color="var(--accent)" />
          </div>

          {tab === "overview" && (
            <div className="grouped p-6">
              <h2 className="text-[18px] font-semibold">
                {locale === "bn" ? "কীভাবে কাজ করে?" : "How access control works"}
              </h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] text-[var(--label-2)]">
                <li>
                  {locale === "bn"
                    ? "সাধারণ ইউজার নতুন একাউন্ট খুললে ডিফল্টভাবে Roadmap ও Telegram Alerts লক থাকে।"
                    : "New standard users have Roadmap & Telegram Alerts locked by default."}
                </li>
                <li>
                  {locale === "bn"
                    ? "Users & access থেকে Allow করলে ওই ইউজার সব ফিচার দেখতে পাবে।"
                    : "Toggle Allowed in Users & access to unlock both features instantly."}
                </li>
                <li>
                  {locale === "bn"
                    ? "Admin Panel ও User Panel সম্পূর্ণ আলাদা — যেকোনো সময় User Panel বাটনে ক্লিক করে ট্রেডিং ড্যাশবোর্ডে যেতে পারবে।"
                    : "Admin Console and User Panel are fully separate workspaces."}
                </li>
              </ul>
            </div>
          )}

          {tab === "users" && (
            <div className="space-y-4">
              <div className="relative">
                <Search
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--label-3)]"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={locale === "bn" ? "নাম বা ইমেইল দিয়ে খোঁজো..." : "Search name or email..."}
                  className="no-focus-ring input-field pl-10"
                />
              </div>

              <div className="grouped">
                {filtered.map((u) => {
                  const isMainAdmin = u.id === "admin-1";
                  return (
                    <div key={u.id} className="grouped-row flex-wrap gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[16px] font-semibold">{u.name}</span>
                          <span
                            className="rounded-full px-2 py-0.5 text-[11px] font-medium"
                            style={{
                              background:
                                u.role === "admin" ? "var(--accent-soft)" : "var(--surface-2)",
                              color: u.role === "admin" ? "var(--accent)" : "var(--label-2)",
                            }}
                          >
                            {u.role}
                          </span>
                          {u.provider === "google" && (
                            <span className="rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-[11px] text-[var(--label-2)]">
                              Google
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 text-[13px] text-[var(--label-3)] tabular">
                          {u.email} · joined {u.createdAt}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {u.role !== "admin" && (
                          <button
                            type="button"
                            onClick={() => handleToggleAccess(u.id)}
                            className="no-focus-ring rounded-[10px] px-3 py-1.5 text-[13px] font-semibold transition"
                            style={{
                              background: u.roadmapAllowed
                                ? "var(--positive-soft)"
                                : "var(--caution-soft)",
                              color: u.roadmapAllowed
                                ? "var(--positive)"
                                : "var(--caution)",
                            }}
                          >
                            {u.roadmapAllowed
                              ? locale === "bn"
                                ? "Roadmap: চালু ✓"
                                : "Allowed ✓"
                              : locale === "bn"
                                ? "Roadmap: লক"
                                : "Locked"}
                          </button>
                        )}

                        {!isMainAdmin && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleToggleRole(u.id)}
                              className="no-focus-ring rounded-[10px] bg-[var(--surface-2)] px-3 py-1.5 text-[13px] font-medium text-[var(--label-2)] hover:text-[var(--label)]"
                            >
                              {u.role === "admin" ? "Make user" : "Make admin"}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(u.id)}
                              aria-label="Delete user"
                              className="no-focus-ring flex h-8 w-8 items-center justify-center rounded-[10px] bg-[var(--negative-soft)] text-[var(--negative)]"
                            >
                              <Trash2 size={14} />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === "add" && (
            <form onSubmit={handleAddUser} className="grouped max-w-xl space-y-4 p-6">
              <div>
                <label className="mb-1.5 block text-[13px] text-[var(--label-2)]">
                  {locale === "bn" ? "নাম" : "Name"}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] text-[var(--label-2)]">
                  {locale === "bn" ? "ইমেইল" : "Email"}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] text-[var(--label-2)]">
                  {locale === "bn" ? "পাসওয়ার্ড" : "Password"}
                </label>
                <input
                  type="text"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field"
                />
              </div>

              <div className="flex flex-wrap gap-4 pt-1">
                <label className="flex items-center gap-2 text-[14px]">
                  <input
                    type="checkbox"
                    checked={allowRoadmap}
                    onChange={(e) => setAllowRoadmap(e.target.checked)}
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                  <span>Allow Roadmap &amp; Telegram</span>
                </label>

                <label className="flex items-center gap-2 text-[14px]">
                  <input
                    type="checkbox"
                    checked={role === "admin"}
                    onChange={(e) => setRole(e.target.checked ? "admin" : "user")}
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                  <span>Admin role</span>
                </label>
              </div>

              <button type="submit" className="btn-primary">
                <UserPlus size={16} />
                <span>{locale === "bn" ? "ইউজার যোগ করো" : "Create user"}</span>
              </button>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color?: string;
}) {
  return (
    <div className="grouped p-4">
      <div className="text-[13px] text-[var(--label-2)]">{label}</div>
      <div
        className="mt-1 text-[28px] font-bold tabular"
        style={{ color: color ?? "var(--label)" }}
      >
        {value}
      </div>
    </div>
  );
}
