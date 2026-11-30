"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const SESSION_COOKIE = "reclutai_session";

// Acceso mínimo para la demo: usuario y contraseña fijos, sin hash ni cuentas
// reales. Suficiente para no dejar la app completamente abierta, pero no es
// seguridad de producción — ver la sección de seguridad de la propuesta.
const DEMO_USERNAME = "admin";
const DEMO_PASSWORD = "admin";

export async function login(formData: FormData) {
  const username = (formData.get("username") as string | null)?.trim() ?? "";
  const password = (formData.get("password") as string | null)?.trim() ?? "";

  if (username !== DEMO_USERNAME || password !== DEMO_PASSWORD) {
    redirect("/login?error=1");
  }

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, "ok", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8, // 8 horas
  });

  redirect("/");
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  redirect("/login");
}
