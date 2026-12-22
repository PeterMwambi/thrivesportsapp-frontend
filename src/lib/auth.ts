import api, { initializeCsrf } from "@/src/lib/api";

export type UserRole = "administrator" | "coach";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  must_change_password: boolean;
  email_verified_at?: string | null;
  image_url?: string | null;

  coach?: {
    id: number;
    firstname?: string | null;
    lastname?: string | null;
    phone_number?: string | null;
    gender?: string | null;
  } | null;
}

interface LaravelResponse<T> {
  data: T;
}

function unwrap<T>(response: LaravelResponse<T> | T): T {
  if (response && typeof response === "object" && "data" in response) {
    return response.data;
  }

  return response as T;
}

export async function login(
  email: string,
  password: string
): Promise<AuthUser> {
  await initializeCsrf();

  await api.post("/api/v1/auth/login", {
    email,
    password
  });

  const response = await api.get<LaravelResponse<AuthUser> | AuthUser>(
    "/api/v1/auth/user"
  );

  return unwrap(response.data);
}

export async function logout(): Promise<void> {
  await api.post("/api/v1/auth/logout");
}

export async function getAuthenticatedUser(): Promise<AuthUser> {
  const response = await api.get<LaravelResponse<AuthUser> | AuthUser>(
    "/api/v1/auth/user"
  );

  return unwrap(response.data);
}

export async function changePassword(data: {
  current_password: string;
  password: string;
  password_confirmation: string;
}): Promise<void> {
  await api.post("/api/v1/auth/change-password", data);
}

export async function forgotPassword(email: string): Promise<void> {
  await initializeCsrf();

  await api.post("/api/v1/auth/forgot-password", {
    email
  });
}

export async function resetPassword(data: {
  email: string;
  token: string;
  new_password: string;
  new_password_confirmation: string;
}): Promise<void> {
  await initializeCsrf();

  await api.post("/api/v1/auth/reset-password", data);
}
