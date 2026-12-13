import { NextResponse, type NextRequest } from "next/server";

const API_URL = process.env.API_URL ?? "http://127.0.0.1:8000";
const MARGIN_SECONDS = 30;

const baseOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

// Secondes restantes avant l'expiration du JWT (lecture seule : la vraie
// vérification de la signature est faite par l'API Symfony).
function secondsLeft(token: string | undefined): number {
  if (!token) return -1;
  try {
    const payload = JSON.parse(
      Buffer.from(token.split(".")[1], "base64url").toString("utf8"),
    );
    return typeof payload.exp === "number"
      ? payload.exp - Math.floor(Date.now() / 1000)
      : -1;
  } catch {
    return -1;
  }
}

function redirectToLogin(request: NextRequest) {
  const response = NextResponse.redirect(new URL("/login", request.url));
  response.cookies.delete("token");
  response.cookies.delete("refresh_token");
  return response;
}

export async function proxy(request: NextRequest) {
  const token = request.cookies.get("token")?.value;
  const refreshToken = request.cookies.get("refresh_token")?.value;

  // Token encore valable : rien à faire.
  if (secondsLeft(token) > MARGIN_SECONDS) return NextResponse.next();

  // Token expiré ou absent, et aucun moyen de le renouveler.
  if (!refreshToken) return redirectToLogin(request);

  let res: Response | null = null;
  try {
    res = await fetch(`${API_URL}/api/token/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }),
      cache: "no-store",
    });
  } catch {
    // API injoignable : on ne déconnecte pas, la page affichera son erreur.
    return NextResponse.next();
  }

  if (res.status === 401) return redirectToLogin(request);
  if (!res.ok) return NextResponse.next();

  const data: { token: string; refresh_token?: string } = await res.json();

  // 1) la requête en cours (layout, pages, actions) voit déjà le nouveau token
  request.cookies.set("token", data.token);
  if (data.refresh_token)
    request.cookies.set("refresh_token", data.refresh_token);
  const response = NextResponse.next({ request });

  // 2) le navigateur stocke les nouveaux cookies
  response.cookies.set("token", data.token, {
    ...baseOptions,
    maxAge: Math.max(secondsLeft(data.token), 60),
  });
  if (data.refresh_token) {
    response.cookies.set("refresh_token", data.refresh_token, {
      ...baseOptions,
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  return response;
}

export const config = {
  matcher: ["/((?!login|api/auth|_next/static|_next/image|favicon.ico).*)"],
};
