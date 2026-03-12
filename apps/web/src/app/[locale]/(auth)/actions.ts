"use server";

import { login, register } from "@/lib/api/auth";
import type { LoginInput, RegisterInput, AuthResponse } from "@tasks/shared";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { SESSION_TOKEN_COOKIE } from "@/constants/cookies";

type ActionResponse<T = any> = 
  | { success: true; data: T; error?: never }
  | { success: false; data?: never; error: string };

async function setTokenCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_TOKEN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 1 week
  });
}

export async function loginAction(payload: LoginInput): Promise<ActionResponse<AuthResponse>> {
  try {
    const data = await login(payload);
    await setTokenCookie(data.access_token);
    revalidatePath("/dashboard");
    return { success: true, data };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to login" };
  }
}

export async function registerAction(payload: RegisterInput): Promise<ActionResponse<AuthResponse>> {
  try {
    const data = await register(payload);
    await setTokenCookie(data.access_token);
    revalidatePath("/dashboard");
    return { success: true, data };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to register" };
  }
}

export async function logoutAction(): Promise<ActionResponse<null>> {
  try {
    const cookieStore = await cookies();
    cookieStore.delete(SESSION_TOKEN_COOKIE);
    revalidatePath("/");
    return { success: true, data: null };
  } catch (error: any) {
    return { success: false, error: "Failed to logout" };
  }
}
