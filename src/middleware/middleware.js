import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";

const ROUTE_TO_PERMISSION = [
  { prefix: "/dashboard", key: "dashboard" },
  { prefix: "/ctq", key: "ctq" },
  { prefix: "/management", key: "management" },
  { prefix: "/dashboardManagement", key: "dashboard-management" },
  { prefix: "/dailyEntry", key: "daily-entry" },
  { prefix: "/manageuser", key: "manage-user" },
];

export function middleware(req) {
  const token = req.cookies.get("token")?.value;

  if (!token) return NextResponse.redirect(new URL("/login", req.url));

  let user;
  try {
    user = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // Admin always allowed
  if (user.role === "admin") return NextResponse.next();

  const pathname = req.nextUrl.pathname;

  const match = ROUTE_TO_PERMISSION.find((r) =>
    pathname.startsWith(r.prefix)
  );

  // If route has no permission mapping → allow
  if (!match) return NextResponse.next();

  // Check permission
  if (!user.permissions.includes(match.key)) {
    return NextResponse.redirect(new URL("/unauthorized", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/ctq/:path*",
    "/management/:path*",
    "/dashboardManagement/:path*",
    "/dailyEntry/:path*",
    "/manageuser/:path*",
    "/admin/:path*",
  ],
};
