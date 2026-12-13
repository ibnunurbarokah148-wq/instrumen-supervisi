import { NextRequest, NextResponse } from "next/server";
import {
  COOKIE_NAME,
  getDashboardPathByRole,
  verifyToken,
} from "@/lib/auth";

const PROTECTED_API_PREFIXES = [
  "/api/admin",
  "/api/kepsek",
  "/api/guru",
  "/api/auth",
  "/api/export",
];

function isProtectedApiPath(pathname: string): boolean {
  return PROTECTED_API_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

function generateCspNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return btoa(String.fromCharCode(...bytes));
}

function applySecurityHeaders(
  req: NextRequest,
  res: NextResponse,
  isApi: boolean
): NextResponse {
  if (isApi) {
    res.headers.set(
      "Vary",
      "Sec-Fetch-Dest, Sec-Fetch-Mode, Sec-Fetch-Site"
    );
    return res;
  }

  const nonce = generateCspNonce();
  const reportOnlyCsp = [
    `script-src 'nonce-${nonce}' 'strict-dynamic' 'report-sample'`,
    "object-src 'none'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
    "require-trusted-types-for 'script'",
    "report-to csp-endpoint",
  ].join("; ");

  res.headers.set("Content-Security-Policy-Report-Only", reportOnlyCsp);
  res.headers.set("x-csp-nonce", nonce);
  return res;
}

function buildPublicUrl(req: NextRequest, targetPath: string): URL {
  const forwardedHost = req.headers
    .get("x-forwarded-host")
    ?.split(",")[0]
    ?.trim();
  const host = forwardedHost || req.headers.get("host")?.trim();
  const forwardedProto = req.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim();
  const proto =
    forwardedProto || req.nextUrl.protocol.replace(":", "") || "https";
  if (host) {
    return new URL(targetPath, `${proto}://${host}`);
  }
  return new URL(targetPath, req.url);
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isApi = pathname.startsWith("/api");

  // 0. Fetch Metadata Resource Isolation sebelum pengecekan sesi untuk mencegah CSRF / cross-site leakage
  if (isProtectedApiPath(pathname)) {
    const fetchSite = req.headers.get("sec-fetch-site");
    const fetchMode = req.headers.get("sec-fetch-mode");
    const fetchDest = req.headers.get("sec-fetch-dest");

    if (fetchSite && !["same-origin", "none"].includes(fetchSite)) {
      const isAllowedExportNav =
        pathname.startsWith("/api/export") &&
        fetchSite === "cross-site" &&
        fetchMode === "navigate" &&
        req.method === "GET" &&
        fetchDest !== "object" &&
        fetchDest !== "embed";

      if (!isAllowedExportNav) {
        return applySecurityHeaders(
          req,
          NextResponse.json(
            { error: "Permintaan lintas situs tidak diizinkan." },
            { status: 403 }
          ),
          true
        );
      }
    }
  }

  const token = req.cookies.get(COOKIE_NAME)?.value;
  const session = token ? await verifyToken(token) : null;

  // 1. Proteksi API Admin IT (/api/admin/*)
  if (pathname.startsWith("/api/admin")) {
    if (!session) {
      return applySecurityHeaders(
        req,
        NextResponse.json(
          { error: "Belum login. Silakan masuk terlebih dahulu." },
          { status: 401 }
        ),
        true
      );
    }
    if (session.role !== "admin") {
      return applySecurityHeaders(
        req,
        NextResponse.json(
          {
            error:
              "Akses ditolak (403): Endpoint ini khusus untuk Administrator IT.",
          },
          { status: 403 }
        ),
        true
      );
    }
    return applySecurityHeaders(req, NextResponse.next(), true);
  }

  // 2. Proteksi API Kepala Sekolah / Supervisor (/api/kepsek/*)
  if (pathname.startsWith("/api/kepsek")) {
    if (!session) {
      return applySecurityHeaders(
        req,
        NextResponse.json(
          { error: "Belum login. Silakan masuk terlebih dahulu." },
          { status: 401 }
        ),
        true
      );
    }
    if (session.role !== "kepala_sekolah") {
      return applySecurityHeaders(
        req,
        NextResponse.json(
          {
            error:
              "Akses ditolak (403): Endpoint ini khusus untuk Kepala Sekolah / Supervisor.",
          },
          { status: 403 }
        ),
        true
      );
    }
    return applySecurityHeaders(req, NextResponse.next(), true);
  }

  // 3. Proteksi API Guru (/api/guru/*)
  if (pathname.startsWith("/api/guru")) {
    if (!session) {
      return applySecurityHeaders(
        req,
        NextResponse.json(
          { error: "Belum login. Silakan masuk terlebih dahulu." },
          { status: 401 }
        ),
        true
      );
    }
    if (session.role !== "guru") {
      return applySecurityHeaders(
        req,
        NextResponse.json(
          { error: "Akses ditolak (403): Endpoint ini khusus untuk role Guru." },
          { status: 403 }
        ),
        true
      );
    }
    return applySecurityHeaders(req, NextResponse.next(), true);
  }

  // 4. Halaman Login Terpadu (/login) dan redirect /admin/login
  if (pathname === "/admin/login") {
    const target = session ? getDashboardPathByRole(session.role) : "/login";
    return applySecurityHeaders(
      req,
      NextResponse.redirect(buildPublicUrl(req, target)),
      false
    );
  }

  if (pathname === "/login") {
    if (session) {
      return applySecurityHeaders(
        req,
        NextResponse.redirect(
          buildPublicUrl(req, getDashboardPathByRole(session.role))
        ),
        false
      );
    }
    return applySecurityHeaders(req, NextResponse.next(), false);
  }

  // 5. Proteksi Halaman Admin IT (/admin/*)
  if (pathname.startsWith("/admin")) {
    if (!session) {
      const loginUrl = buildPublicUrl(req, "/login");
      loginUrl.searchParams.set("redirect", pathname);
      return applySecurityHeaders(req, NextResponse.redirect(loginUrl), false);
    }
    if (session.role !== "admin") {
      const targetUrl = buildPublicUrl(
        req,
        getDashboardPathByRole(session.role)
      );
      targetUrl.searchParams.set("error", "unauthorized");
      return applySecurityHeaders(
        req,
        NextResponse.redirect(targetUrl),
        false
      );
    }
    return applySecurityHeaders(req, NextResponse.next(), false);
  }

  // 6. Proteksi Halaman Kepala Sekolah (/kepsek/*)
  if (pathname.startsWith("/kepsek")) {
    if (!session) {
      const loginUrl = buildPublicUrl(req, "/login");
      loginUrl.searchParams.set("redirect", pathname);
      return applySecurityHeaders(req, NextResponse.redirect(loginUrl), false);
    }
    if (session.role !== "kepala_sekolah") {
      const targetUrl = buildPublicUrl(
        req,
        getDashboardPathByRole(session.role)
      );
      targetUrl.searchParams.set("error", "unauthorized");
      return applySecurityHeaders(
        req,
        NextResponse.redirect(targetUrl),
        false
      );
    }
    return applySecurityHeaders(req, NextResponse.next(), false);
  }

  // 7. Proteksi Halaman Guru (/guru/*)
  if (pathname.startsWith("/guru")) {
    if (!session) {
      const loginUrl = buildPublicUrl(req, "/login");
      loginUrl.searchParams.set("redirect", pathname);
      return applySecurityHeaders(req, NextResponse.redirect(loginUrl), false);
    }
    if (session.role !== "guru") {
      const targetUrl = buildPublicUrl(
        req,
        getDashboardPathByRole(session.role)
      );
      targetUrl.searchParams.set("error", "unauthorized");
      return applySecurityHeaders(
        req,
        NextResponse.redirect(targetUrl),
        false
      );
    }
    return applySecurityHeaders(req, NextResponse.next(), false);
  }

  return applySecurityHeaders(req, NextResponse.next(), isApi);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api/integrasi).*)",
  ],
};
