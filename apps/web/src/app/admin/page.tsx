"use client";

import { Lock, Shield, UserPlus, Users } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import {
  createUserByAdmin,
  loadUsers,
  toggleUserRoadmapAccess,
  type AppUser,
} from "@/lib/auth-store";
import { useAppLocale, useAuth } from "@/components/providers";

export default function AdminPage() {
  const { locale } = useAppLocale();
  const { session, refreshSession } = useAuth();
  const [users, setUsers] = useState<AppUser[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("123456");
  const [allowRoadmap, setAllowRoadmap] = useState(false);

  useEffect(() => {
    setUsers(loadUsers());
  }, []);

  if (session?.role !== "admin") {
    return (
      <div className="grouped mx-auto max-w-md p-8 text-center">
        <Lock size={28} className="mx-auto mb-3 text-[var(--negative)]" />
        <h1 className="text-[20px] font-bold">
          {locale === "bn" ? "Admin অ্যাক্সেস প্রয়োজন" : "Admin access required"}
        </h1>
        <p className="mt-2 text-[14px] text-[var(--label-2)]">
          {locale === "bn"
            ? "এই পেজটি শুধু Admin-এর জন্য। সাধারণ ইউজাররা এখান থেকে অনুমোদন ছাড়া Roadmap ও Telegram Alerts পাবে না।"
            : "Only admins can manage user access to Roadmap and Telegram Alerts."}
        </p>
      </div>
    );
  }

  function handleToggle(id: string) {
    setUsers(toggleUserRoadmapAccess(id));
    refreshSession();
  }

  function handleAddUser(e: FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setUsers(createUserByAdmin(name, email, password, allowRoadmap));
    setName("");
    setEmail("");
    setPassword("123456");
    setAllowRoadmap(false);
  }

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--caution-soft)] px-3 py-1 text-[12px] font-semibold text-[var(--caution)]">
          <Shield size={13} />
          Admin Control Panel
        </span>
        <h1 className="mt-2 text-[30px] font-bold tracking-tight">
          {locale === "bn" ? "ইউজার পারমিশন কন্ট্রোল" : "User Access Control"}
        </h1>
        <p className="mt-1 text-[14px] text-[var(--label-2)]">
          {locale === "bn"
            ? "যে ইউজারকে Allow করবে শুধু সে-ই ১৪০ দিনের Roadmap এবং Telegram Alerts দেখতে পাবে।"
            : "Toggle which users can access the 140-day Roadmap and Telegram Alerts."}
        </p>
      </div>

      {/* Add User */}
      <form onSubmit={handleAddUser} className="grouped space-y-3 p-5">
        <div className="flex items-center gap-2 text-[15px] font-semibold">
          <UserPlus size={17} className="text-[var(--accent)]" />
          <span>{locale === "bn" ? "নতুন ইউজার যোগ করো" : "Add user"}</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name"
            className="input-field h-10 text-[14px]"
            required
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="input-field h-10 text-[14px]"
            required
          />
          <input
            type="text"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="input-field h-10 text-[14px]"
            required
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <label className="flex items-center gap-2 text-[13px] text-[var(--label-2)]">
            <input
              type="checkbox"
              checked={allowRoadmap}
              onChange={(e) => setAllowRoadmap(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            <span>
              {locale === "bn"
                ? "Roadmap & Telegram Alerts চালু রাখো"
                : "Allow Roadmap & Telegram Alerts"}
            </span>
          </label>
          <button type="submit" className="btn-primary h-10">
            Add user
          </button>
        </div>
      </form>

      {/* Users list */}
      <div className="grouped">
        <div className="flex items-center justify-between border-b border-[var(--separator)] px-4 py-3 text-[14px] font-semibold">
          <span className="flex items-center gap-2">
            <Users size={16} className="text-[var(--accent)]" />
            Users ({users.length})
          </span>
          <span className="text-[12px] font-normal text-[var(--label-3)]">
            Roadmap &amp; Telegram Access
          </span>
        </div>

        {users.map((u) => (
          <div key={u.id} className="grouped-row flex-wrap gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold">{u.name}</span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                    u.role === "admin"
                      ? "bg-[var(--caution-soft)] text-[var(--caution)]"
                      : "bg-[var(--surface-2)] text-[var(--label-3)]"
                  }`}
                >
                  {u.role}
                </span>
              </div>
              <div className="text-[12px] text-[var(--label-3)]">{u.email}</div>
            </div>

            {u.role === "admin" ? (
              <span className="rounded-lg bg-[var(--positive-soft)] px-3 py-1.5 text-[12px] font-semibold text-[var(--positive)]">
                Full Access
              </span>
            ) : (
              <button
                type="button"
                onClick={() => handleToggle(u.id)}
                className={`rounded-xl border px-3.5 py-1.5 text-[12px] font-semibold transition ${
                  u.roadmapAllowed
                    ? "border-[var(--positive)]/40 bg-[var(--positive-soft)] text-[var(--positive)]"
                    : "border-[var(--negative)]/40 bg-[var(--negative-soft)] text-[var(--negative)]"
                }`}
              >
                {u.roadmapAllowed ? "Allowed ✓ (Click to Lock)" : "Locked (Click to Allow)"}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
