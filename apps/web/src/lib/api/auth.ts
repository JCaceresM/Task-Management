import type { LoginInput, RegisterInput, AuthResponse } from "@tasks/shared";
import { cookies } from "next/headers";
import { SESSION_TOKEN_COOKIE } from "@/constants/cookies";
import { FetchClient } from "./index";

const API_URL = process.env.NEXT_PUBLIC_API_URL || '';
type SessionUser = AuthResponse["user"];

export type Session = {
  token: string;
  user: SessionUser;
};

async function getSessionTokenFromCookie(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(SESSION_TOKEN_COOKIE)?.value;
}

const apiClient = new FetchClient({
  baseUrl: API_URL,
  getAuthToken: getSessionTokenFromCookie,
});

export async function login(payload: LoginInput): Promise<AuthResponse> {
  return apiClient.post<AuthResponse, LoginInput>("/auth/login", payload);
}

export async function register(payload: RegisterInput): Promise<AuthResponse> {
  return apiClient.post<AuthResponse, RegisterInput>("/auth/register", payload);
}

export async function whoAmI(token?: string): Promise<SessionUser> {
  return apiClient.get<SessionUser>("/user/whoami", {
    auth: true,
    authToken: token,
    headers: {
      "Content-Type": "application/json",
    },
  });
}

export async function getSession(): Promise<Session | null> {
  const token = await getSessionTokenFromCookie();

  if (!token) {
    return null;
  }

  try {
    const user = await whoAmI(token);
    return { token, user };
  } catch (e) {
    console.error("Failed to fetch user for session", e);
    return null;
  }
}
