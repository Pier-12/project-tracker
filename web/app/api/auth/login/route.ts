import { NextResponse } from "next/server";

const API_URL = process.env.API_URL ?? "http://127.0.0.1:8000";

export async function POST(request: Request) {
  const { email, password } = await request.json();

  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
  } catch {
    return NextResponse.json({ error: "API injoignable." }, { status: 502 });
  }

  if (!res.ok) {
    return NextResponse.json(
      { error: "Email ou mot de passe incorrect." },
      { status: 401 },
    );
  }

  const { token, refresh_token } = await res.json();
  const response = NextResponse.json({ ok: true });

  const options = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
  };
  response.cookies.set("token", token, { ...options, maxAge: 60 * 60 });
  response.cookies.set("refresh_token", refresh_token, {
    ...options,
    maxAge: 60 * 60 * 24 * 30,
  });

  return response;
}
