import { NextResponse, type NextRequest } from "next/server";

// Password-protects the draft preview deployment (DRAFT_MODE=1) when
// DRAFT_PASSWORD is set. Does nothing on the live site.
//
// Uses a plain password page (not the browser's Basic-auth box, which some
// in-app browsers can't show). A correct password sets an http-only cookie
// holding an HMAC of the password, so the password itself is never stored, and
// changing DRAFT_PASSWORD signs everyone out.

const COOKIE = "draft_access";
const LOGIN_PATH = "/draft-login";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

async function token(password: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode("draft-preview-access"));
  return Buffer.from(sig).toString("base64url");
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// Only same-site paths, so the form can't be used to redirect elsewhere.
function safeNext(value: unknown): string {
  return typeof value === "string" && value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\")
    ? value
    : "/";
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function loginPage(next: string, wrong: boolean): NextResponse {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Draft preview</title>
<style>
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 1.5rem;
    background: #f6f8fa; color: #1d2733; font: 16px/1.5 ui-sans-serif, system-ui, sans-serif; }
  main { width: 100%; max-width: 22rem; background: #fff; border: 1px solid #d9dfe6;
    border-radius: 0.5rem; padding: 2rem 1.75rem; }
  h1 { margin: 0 0 0.25rem; font-size: 1.25rem; color: #12395b; }
  p { margin: 0 0 1.5rem; color: #5b6776; font-size: 0.9375rem; }
  label { display: block; font-weight: 600; font-size: 0.9375rem; margin-bottom: 0.375rem; }
  input { width: 100%; padding: 0.625rem 0.75rem; font: inherit; color: inherit;
    border: 1px solid #d9dfe6; border-radius: 0.375rem; }
  input[aria-invalid="true"] { border-color: #b42318; }
  .error { color: #b42318; font-size: 0.875rem; margin: 0.5rem 0 0; }
  button { margin-top: 1.25rem; width: 100%; padding: 0.625rem; font: inherit; font-weight: 600;
    color: #fff; background: #12395b; border: 0; border-radius: 0.375rem; cursor: pointer; }
  button:hover { background: #0b2740; }
  :focus-visible { outline: 2px solid #b5762a; outline-offset: 2px; }
</style>
</head>
<body>
<main>
  <h1>Draft preview</h1>
  <p>Enter the draft password to see unpublished changes.</p>
  <form method="post" action="${LOGIN_PATH}">
    <input type="hidden" name="next" value="${escapeHtml(next)}">
    <label for="password">Password</label>
    <input id="password" name="password" type="password" autocomplete="current-password" required autofocus${
      wrong ? ' aria-invalid="true" aria-describedby="error"' : ""
    }>
    ${wrong ? '<p class="error" id="error" role="alert">That password is not right. Please try again.</p>' : ""}
    <button type="submit">Open draft</button>
  </form>
</main>
</body>
</html>`;
  return new NextResponse(html, {
    status: 401,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}

export async function proxy(request: NextRequest) {
  const password = process.env.DRAFT_PASSWORD;
  if (process.env.DRAFT_MODE !== "1" || !password) return NextResponse.next();

  const expected = await token(password);
  const { pathname, search } = request.nextUrl;

  if (pathname === LOGIN_PATH && request.method === "POST") {
    const form = await request.formData().catch(() => null);
    const next = safeNext(form?.get("next"));
    const given = form?.get("password");
    if (typeof given !== "string" || !safeEqual(await token(given), expected)) return loginPage(next, true);
    const response = NextResponse.redirect(new URL(next, request.url), 303);
    response.cookies.set(COOKIE, expected, {
      httpOnly: true,
      secure: request.nextUrl.protocol === "https:",
      sameSite: "lax",
      path: "/",
      maxAge: MAX_AGE,
    });
    return response;
  }

  const cookie = request.cookies.get(COOKIE)?.value;
  if (cookie && safeEqual(cookie, expected)) {
    if (pathname === LOGIN_PATH) return NextResponse.redirect(new URL("/", request.url));
    return NextResponse.next();
  }

  // API calls (the draft layer's polling) get a plain 401, not the page.
  if (pathname.startsWith("/api/")) {
    return new NextResponse("Draft preview: password required", { status: 401 });
  }
  return loginPage(pathname === LOGIN_PATH ? "/" : safeNext(pathname + search), false);
}

export const config = { matcher: "/((?!_next/static|_next/image|favicon.ico).*)" };
