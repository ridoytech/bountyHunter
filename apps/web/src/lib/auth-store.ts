export interface AppUser {
  id: string;
  name: string;
  email: string;
  password: string;
  role: "admin" | "user";
  roadmapAllowed: boolean;
  createdAt: string;
}

export interface AuthSession {
  userId: string;
  email: string;
  name: string;
  role: "admin" | "user";
  roadmapAllowed: boolean;
}

const USERS_KEY = "bh-users-v1";
const SESSION_KEY = "bh-session-v1";

const DEFAULT_ADMIN: AppUser = {
  id: "admin-1",
  name: "Ridoy (Admin)",
  email: "admin@bountyhunter.app",
  password: "admin123",
  role: "admin",
  roadmapAllowed: true,
  createdAt: "2026-12-20",
};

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
    // Sync latest permissions from user list
    const user = loadUsers().find((u) => u.id === sess.userId);
    if (user) {
      return {
        userId: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        roadmapAllowed: user.role === "admin" ? true : user.roadmapAllowed,
      };
    }
    return sess;
  } catch {
    return null;
  }
}

export function saveSession(session: AuthSession | null): void {
  if (typeof window === "undefined") return;
  if (!session) {
    localStorage.removeItem(SESSION_KEY);
    return;
  }
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function loginLocal(
  email: string,
  password: string,
): { ok: true; session: AuthSession } | { ok: false; error: string } {
  const cleanEmail = email.trim().toLowerCase();
  const user = loadUsers().find((u) => u.email.toLowerCase() === cleanEmail);
  if (!user || user.password !== password) {
    return { ok: false, error: "ইমেইল বা পাসওয়ার্ড ভুল হয়েছে।" };
  }
  const session: AuthSession = {
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    roadmapAllowed: user.role === "admin" ? true : user.roadmapAllowed,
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
    role: "user",
    roadmapAllowed: false, // Default restricted until Admin allows
    createdAt: new Date().toISOString().slice(0, 10),
  };
  saveUsers([...users, newUser]);
  const session: AuthSession = {
    userId: newUser.id,
    email: newUser.email,
    name: newUser.name,
    role: newUser.role,
    roadmapAllowed: false,
  };
  saveSession(session);
  return { ok: true, session };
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

export function createUserByAdmin(
  name: string,
  email: string,
  password: string,
  roadmapAllowed: boolean,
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
      role: "user",
      roadmapAllowed,
      createdAt: new Date().toISOString().slice(0, 10),
    },
  ];
  saveUsers(next);
  return next;
}
