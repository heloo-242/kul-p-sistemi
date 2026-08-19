import {
  isSupabaseConfigured,
  supabase,
} from "../lib/supabase";
import { apiRequest } from "./api";
import { saveAuthToken } from "./tokenStore";

function normalizeSessionPayload(payload) {
  const account =
    payload?.account ||
    payload?.access?.profile ||
    payload?.profile ||
    null;

  const role =
    account?.role ||
    payload?.access?.role ||
    payload?.role;

  const club =
    payload?.club ??
    payload?.access?.club ??
    null;

  const profile = account
    ? {
        id: account.id,
        role: account.role,

        first_name:
          account.first_name ||
          account.firstName ||
          "",

        last_name:
          account.last_name ||
          account.lastName ||
          "",

        firstName:
          account.first_name ||
          account.firstName ||
          "",

        lastName:
          account.last_name ||
          account.lastName ||
          "",

        email:
          account.email ||
          null,

        school:
          account.school ||
          null,

        department:
          account.department ||
          null,

        phone:
          account.phone ||
          null,

        avatar_url:
          account.avatar_url ||
          null,
      }
    : payload?.access?.profile ||
      payload?.profile ||
      null;

  return {
    role,
    profile,
    club,
    isClubMember: Boolean(
      payload?.isClubMember ??
      payload?.access?.isClubMember
    ),
  };
}

export async function signInWithRole(
  identity,
  password,
  expectedRole
) {
  const mode =
    expectedRole === "club_president"
      ? "president"
      : undefined;

  const data = await apiRequest(
    "/auth/login",
    {
      method: "POST",
      body: JSON.stringify({
        identity,
        password,
        ...(mode ? { mode } : {}),
      }),
    }
  );

  await saveAuthToken(data.token);

  return normalizeSessionPayload(data);
}

export async function registerStudent(form) {
  const data = await apiRequest(
    "/auth/register",
    {
      method: "POST",
      body: JSON.stringify({
        firstName: form.firstName,
        lastName: form.lastName,
        school: form.school,

        // YENİ: öğrencinin bölümü
        department: form.department,

        email: form.email,
        phone: form.phone,
        password: form.password,
      }),
    }
  );

  await saveAuthToken(data.token);

  return normalizeSessionPayload(data);
}

export async function fetchCurrentUser() {
  return apiRequest("/auth/me");
}

export async function logoutUser() {
  try {
    if (
      isSupabaseConfigured &&
      supabase
    ) {
      await supabase.auth.signOut();
    }
  } finally {
    await saveAuthToken("");
  }
}