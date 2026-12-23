export interface AppUser {
  id: string;
  name: string;
  email: string;
  password: string;
  role: "admin" | "user";
  roadmapAllowed: boolean;
  provider?: "local" | "google";
  createdAt: string;
}

export interface AuthSession {
  userId: string;
  email: string;
  name: string;
  role: "admin" | "user";
  roadmapAllowed: boolean;
  provider?: "local" | "google";
}

export interface RecentAccount {
  userId: string;
  name: string;
  email: string;
  provider: "local" | "google";
  lastUsedAt: string;
}

const USERS_KEY = "bh-users-v1";
const SESSION_KEY = "bh-session-v1";
const RECENT_ACCOUNTS_KEY = "bh-recent-accounts-v1";

const DEFAULT_ADMIN: AppUser = {
  id: "admin-1",
  name: "Ridoy (Admin)",
  email: "admin@bountyhunter.app",
  password: "admin123",
  role: "admin",
  roadmapAllowed: true,
  provider: "local",
  createdAt: "2026-12-20",
};

function isConfiguredAdminEmail(email: string): boolean {
  const clean = email.trim().toLowerCase();
  const envAdmin = process.env.NEXT_PUBLIC_ADMIN_EMAIL?.trim().toLowerCase();
  if (envAdmin && clean === envAdmin) return true;
  return clean === DEFAULT_ADMIN.email;
}

export function loadUsers(): AppUser[] {
  if (typeof window === "undefined") return [DEFAULT_ADMIN];
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) {
      localStorage.setItem(USERS_KEY, JSON.stringify([DEFAULT_ADMIN]));
      return [DEFAULT_ADMIN];
    }
    const list = JSON.parse(raw) as AppUser[];
    if (!list.some((u) => u.role === "admin")) {
      list.unshift(DEFAULT_ADMIN);
      localStorage.setItem(USERS_KEY, JSON.stringify(list));
    }
    return list;
  } catch {
    return [DEFAULT_ADMIN];
  }
}

export function saveUsers(users: AppUser[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function loadSession(): AuthSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const sess = JSON.parse(raw) as AuthSession;
    const user = loadUsers().find((u) => u.id === sess.userId);
    if (user) {
      return {
        userId: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        roadmapAllowed: user.role === "admin" ? true : user.roadmapAllowed,
        provider: user.provider ?? sess.provider ?? "local",
      };
    }
    return sess;
  } catch {
    return null;
  }
}

export function loadRecentAccounts(): RecentAccount[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(RECENT_ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as RecentAccount[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function rememberAccount(session: AuthSession): void {
  if (typeof window === "undefined" || !session.email) return;
  try {
    const cleanEmail = session.email.trim().toLowerCase();
    const existing = loadRecentAccounts().filter(
      (a) => a.email.toLowerCase() !== cleanEmail,
    );
    const next: RecentAccount[] = [
      {
        userId: session.userId,
        name: session.name || cleanEmail.split("@")[0] || "Trader",
        email: session.email,
        provider: session.provider ?? "local",
        lastUsedAt: new Date().toISOString(),
      },
      ...existing,
    ].slice(0, 3);
    localStorage.setItem(RECENT_ACCOUNTS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}

export function removeRecentAccount(email: string): RecentAccount[] {
  if (typeof window === "undefined") return [];
  const cleanEmail = email.trim().toLowerCase();
  const next = loadRecentAccounts().filter(
    (a) => a.email.toLowerCase() !== cleanEmail,
  );
  try {
    localStorage.setItem(RECENT_ACCOUNTS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function saveSession(session: AuthSession | null): void {
  if (typeof window === "undefined") return;
  if (!session) {
    localStorage.removeItem(SESSION_KEY);
    return;
  }
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  rememberAccount(session);
}

export function loginLocal(
  email: string,
  password: string,
  requireAdmin = false,
): { ok: true; session: AuthSession } | { ok: false; error: string } {
  const cleanEmail = email.trim().toLowerCase();
  const user = loadUsers().find((u) => u.email.toLowerCase() === cleanEmail);
  if (!user || user.password !== password) {
    return { ok: false, error: "ইমেইল বা পাসওয়ার্ড ভুল হয়েছে।" };
  }
  if (requireAdmin && user.role !== "admin") {
    return { ok: false, error: "এই একাউন্টটি Admin নয়। সাধারণ লগইন পেজ ব্যবহার করো।" };
  }
  const session: AuthSession = {
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    roadmapAllowed: user.role === "admin" ? true : user.roadmapAllowed,
    provider: user.provider ?? "local",
  };
  saveSession(session);
  return { ok: true, session };
}

export function signupLocal(
  name: string,
  email: string,
  password: string,
): { ok: true; session: AuthSession } | { ok: false; error: string } {
  const cleanEmail = email.trim().toLowerCase();
  const users = loadUsers();
  if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    return { ok: false, error: "এই ইমেইল দিয়ে আগেই একাউন্ট আছে।" };
  }
  const newUser: AppUser = {
    id: crypto.randomUUID(),
    name: name.trim() || cleanEmail.split("@")[0] || "Trader",
    email: cleanEmail,
    password,
    role: isConfiguredAdminEmail(cleanEmail) ? "admin" : "user",
    roadmapAllowed: isConfiguredAdminEmail(cleanEmail),
    provider: "local",
    createdAt: new Date().toISOString().slice(0, 10),
  };
  saveUsers([...users, newUser]);
  const session: AuthSession = {
    userId: newUser.id,
    email: newUser.email,
    name: newUser.name,
    role: newUser.role,
    roadmapAllowed: newUser.roadmapAllowed,
    provider: "local",
  };
  saveSession(session);
  return { ok: true, session };
}

export function upsertOAuthUser(
  id: string,
  email: string,
  name: string,
): AuthSession {
  const cleanEmail = email.trim().toLowerCase();
  const users = loadUsers();
  const existing = users.find((u) => u.email.toLowerCase() === cleanEmail);
  if (existing) {
    const updated: AppUser = {
      ...existing,
      name: existing.name || name,
      provider: "google",
    };
    saveUsers(users.map((u) => (u.id === existing.id ? updated : u)));
    const session: AuthSession = {
      userId: updated.id,
      email: updated.email,
      name: updated.name,
      role: updated.role,
      roadmapAllowed: updated.role === "admin" ? true : updated.roadmapAllowed,
      provider: "google",
    };
    saveSession(session);
    return session;
  }
  const makeAdmin = isConfiguredAdminEmail(cleanEmail);
  const newUser: AppUser = {
    id: id || crypto.randomUUID(),
    name: name || cleanEmail.split("@")[0] || "Trader",
    email: cleanEmail,
    password: "",
    role: makeAdmin ? "admin" : "user",
    roadmapAllowed: makeAdmin,
    provider: "google",
    createdAt: new Date().toISOString().slice(0, 10),
  };
  saveUsers([...users, newUser]);
  const session: AuthSession = {
    userId: newUser.id,
    email: newUser.email,
    name: newUser.name,
    role: newUser.role,
    roadmapAllowed: newUser.roadmapAllowed,
    provider: "google",
  };
  saveSession(session);
  return session;
}

export function toggleUserRoadmapAccess(userId: string): AppUser[] {
  const users = loadUsers().map((u) =>
    u.id === userId && u.role !== "admin"
      ? { ...u, roadmapAllowed: !u.roadmapAllowed }
      : u,
  );
  saveUsers(users);
  return users;
}

export function toggleUserRoleByAdmin(userId: string): AppUser[] {
  const users = loadUsers().map((u) => {
    if (u.id !== userId || u.id === DEFAULT_ADMIN.id) return u;
    const nextRole: "admin" | "user" = u.role === "admin" ? "user" : "admin";
    return {
      ...u,
      role: nextRole,
      roadmapAllowed: nextRole === "admin" ? true : u.roadmapAllowed,
    };
  });
  saveUsers(users);
  return users;
}

export function deleteUserByAdmin(userId: string): AppUser[] {
  const users = loadUsers().filter(
    (u) => u.id !== userId && u.id !== DEFAULT_ADMIN.id,
  );
  saveUsers(users);
  return users;
}

export function resetUserPasswordByAdmin(
  userId: string,
  newPassword: string,
): AppUser[] {
  const users = loadUsers().map((u) =>
    u.id === userId ? { ...u, password: newPassword } : u,
  );
  saveUsers(users);
  return users;
}

export function createUserByAdmin(
  name: string,
  email: string,
  password: string,
  roadmapAllowed: boolean,
  role: "admin" | "user" = "user",
): AppUser[] {
  const users = loadUsers();
  const cleanEmail = email.trim().toLowerCase();
  if (users.some((u) => u.email.toLowerCase() === cleanEmail)) return users;
  const next: AppUser[] = [
    ...users,
    {
      id: crypto.randomUUID(),
      name: name.trim() || cleanEmail.split("@")[0] || "Trader",
      email: cleanEmail,
      password,
      role,
      roadmapAllowed: role === "admin" ? true : roadmapAllowed,
      provider: "local",
      createdAt: new Date().toISOString().slice(0, 10),
    },
  ];
  saveUsers(next);
  return next;
}
