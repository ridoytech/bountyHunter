import { getSupabaseClient } from "./supabase";
import type { AppUser, AuthSession } from "./auth-store";

export interface SupabaseProfileRow {
  id: string;
  email: string | null;
  display_name: string;
  role: string;
  roadmap_allowed: boolean;
  provider: string;
  created_at: string;
}

export async function fetchMySupabaseProfile(
  userId: string,
  fallbackEmail: string,
  fallbackName: string,
): Promise<AuthSession | null> {
  const sb = getSupabaseClient();
  if (!sb) return null;

  const { data, error } = await sb
    .from("profiles")
    .select("id,email,display_name,role,roadmap_allowed,provider,created_at")
    .eq("id", userId)
    .maybeSingle();

  if (error || !data) {
    return null;
  }
  const row = data as SupabaseProfileRow;
  const envAdmin = process.env.NEXT_PUBLIC_ADMIN_EMAIL?.trim().toLowerCase();
  const isEnvAdmin =
    Boolean(envAdmin) &&
    (row.email ?? fallbackEmail).trim().toLowerCase() === envAdmin;
  const role: "admin" | "user" =
    row.role === "admin" || isEnvAdmin ? "admin" : "user";

  return {
    userId: row.id,
    email: row.email ?? fallbackEmail,
    name: row.display_name || fallbackName,
    role,
    roadmapAllowed: role === "admin" ? true : Boolean(row.roadmap_allowed),
    provider: row.provider === "google" ? "google" : "local",
  };
}

export async function fetchAllSupabaseUsers(): Promise<AppUser[] | null> {
  const sb = getSupabaseClient();
  if (!sb) return null;

  const { data, error } = await sb
    .from("profiles")
    .select("id,email,display_name,role,roadmap_allowed,provider,created_at")
    .order("created_at", { ascending: false });

  if (error || !data) return null;

  return (data as SupabaseProfileRow[]).map((row) => ({
    id: row.id,
    name: row.display_name || "Trader",
    email: row.email || "—",
    password: "",
    role: row.role === "admin" ? "admin" : "user",
    roadmapAllowed: row.role === "admin" ? true : Boolean(row.roadmap_allowed),
    provider: row.provider === "google" ? "google" : "local",
    createdAt: (row.created_at || "").slice(0, 10),
  }));
}

export async function updateSupabaseUserAccess(
  userId: string,
  roadmapAllowed: boolean,
): Promise<boolean> {
  const sb = getSupabaseClient();
  if (!sb) return false;
  const { error } = await sb
    .from("profiles")
    .update({ roadmap_allowed: roadmapAllowed, updated_at: new Date().toISOString() })
    .eq("id", userId);
  return !error;
}

export async function updateSupabaseUserRole(
  userId: string,
  role: "admin" | "user",
): Promise<boolean> {
  const sb = getSupabaseClient();
  if (!sb) return false;
  const { error } = await sb
    .from("profiles")
    .update({
      role,
      roadmap_allowed: role === "admin" ? true : false,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId);
  return !error;
}
