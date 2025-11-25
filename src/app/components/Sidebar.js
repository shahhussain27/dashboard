"use client";

// Old Side bar

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Image from "next/image";
import Logo from "../../../public/image/logo.png";

export default function Sidebar() {
  const pathname = usePathname();
  const [user, setUser] = useState(null);

  useEffect(() => {
    async function fetchUser() {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      }
    }
    fetchUser();
  }, []);

  if (!user) return null;

  const LINKS = [
    { name: "All Stations", path: "/dashboard", key: "dashboard" },
    { name: "CTQ Stations", path: "/ctq", key: "ctq" },
    { name: "Effective Management", path: "/management", key: "management" },
    {
      name: "Dashboard Management",
      path: "/dashboardManagement",
      key: "dashboard-management",
    },
    { name: "Daily Entry", path: "/dailyEntry", key: "daily-entry" },
    { name: "Manage User", path: "/manageuser", key: "manage-user" },
  ];

  const visibleLinks =
    user.role === "admin"
      ? LINKS
      : LINKS.filter((link) => user.permissions.includes(link.key));

  function isActive(path) {
    return pathname === path || pathname.startsWith(path + "/");
  }

  return (
    <div className="w-64 h-screen bg-gray-100 p-4 fixed">
      <Image src={Logo} alt="logo" width={120} height={120} />

      <nav className="flex flex-col mt-10 gap-2">
        {visibleLinks.map((link) => (
          <Link
            key={link.path}
            href={link.path}
            className={`p-3 ${
              isActive(link.path)
                ? "bg-gray-300 font-semibold"
                : "hover:bg-gray-200"
            }`}
          >
            {link.name}
          </Link>
        ))}
      </nav>
    </div>
  );
}
