"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Spinner } from "@/components/ui/spinner";

const ROUTE_TO_PERMISSION = [
  { prefix: "/dashboard", key: "dashboard" },
  { prefix: "/ctq", key: "ctq" },
  { prefix: "/management", key: "management" },
  { prefix: "/dashboardManagement", key: "dashboard-management" },
  { prefix: "/dailyEntry", key: "daily-entry" },
  { prefix: "/manageuser", key: "manage-user" },
];

export function ProtectedPage({ children }) {
  const router = useRouter();
  const pathname = usePathname();

  const [allowed, setAllowed] = useState(null);

  useEffect(() => {
    async function checkAccess() {
      try {
        const res = await fetch("/api/auth/me");
        if (!res.ok) {
          return router.push("/login");
        }

        const { user } = await res.json();

        // Admin has access to everything
        if (user.role === "admin") {
          setAllowed(true);
          return;
        }

        const match = ROUTE_TO_PERMISSION.find(
          (r) =>
            // pathname.startsWith(r.prefix)
            pathname === r.prefix || pathname.startsWith(r.prefix + "/")
        );

        // If no mapping, allow default
        if (!match) {
          setAllowed(true);
          return;
        }

        const pageKey = match.key;

        // If user lacks permission → show no permission UI
        if (!user.permissions.includes(pageKey)) {
          router.push("/unauthorized");
          return;
        }

        setAllowed(true);
      } catch (err) {
        router.push("/login");
      }
    }

    checkAccess();
  }, [router, pathname]);

  if (allowed === null) {
    return (
      <div className="flex justify-center items-center gap-4 p-16">
        <Spinner /> <h2>Checking access...</h2>
      </div>
    );
  }

  return children;
}
