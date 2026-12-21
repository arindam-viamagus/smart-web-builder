import { NextResponse, type NextRequest } from "next/server";

// Password-protects the draft preview deployment (DRAFT_MODE=1) when
// DRAFT_PASSWORD is set. Does nothing on the live site.
export function proxy(request: NextRequest) {
  const password = process.env.DRAFT_PASSWORD;
  if (process.env.DRAFT_MODE !== "1" || !password) return NextResponse.next();
  const [scheme, encoded] = (request.headers.get("authorization") ?? "").split(" ");
  if (scheme === "Basic" && encoded) {
    const pass = atob(encoded).split(":").slice(1).join(":");
    if (pass === password) return NextResponse.next();
  }
  return new NextResponse("Draft preview: password required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Draft preview"' },
  });
}

export const config = { matcher: "/((?!_next/static|_next/image|favicon.ico).*)" };
