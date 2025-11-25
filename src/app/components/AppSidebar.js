"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

import Logo from "../../../public/image/logo.png";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

import {
  Home,
  Calendar,
  Inbox,
  Settings,
  NotebookPen,
  User
} from "lucide-react";

export default function AppSidebar() {
  const pathname = usePathname();
  const [user, setUser] = useState(null);

  // -----------------------------
  // FETCH USER AUTH DATA
  // -----------------------------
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

  // -----------------------------------------
  // YOUR ORIGINAL LINK PERMISSIONS
  // -----------------------------------------
  const LINKS = [
    { name: "All Stations", path: "/dashboard", key: "dashboard", icon: Home },
    { name: "CTQ Stations", path: "/ctq", key: "ctq", icon: Calendar },
    { name: "Effective Management", path: "/management", key: "management", icon: Inbox },
    { name: "Dashboard Management", path: "/dashboardManagement", key: "dashboard-management", icon: Settings },
    { name: "Daily Entry", path: "/dailyEntry", key: "daily-entry", icon: NotebookPen },
    { name: "Manage User", path: "/manageuser", key: "manage-user", icon: User },
  ];

  const visibleLinks =
    user.role === "admin"
      ? LINKS
      : LINKS.filter((link) => user.permissions.includes(link.key));

  const isActive = (path) =>
    pathname === path || pathname.startsWith(path + "/");

  return (
    <Sidebar>
      <SidebarContent>
        
        {/* Logo */}
        <div className="flex justify-left px-4 pt-2">
          {/* <Image src={Logo} alt="Logo" width={100} height={100} /> */}
        </div>

        <SidebarGroup>
          <SidebarGroupLabel>Main Menu</SidebarGroupLabel>

          <SidebarGroupContent>
            <SidebarMenu>
              {visibleLinks.map((item) => (
                <SidebarMenuItem key={item.path}>
                  <SidebarMenuButton
                    asChild
                    className={
                      isActive(item.path)
                        ? "bg-gray-200 font-semibold"
                        : "hover:bg-gray-100"
                    }
                  >
                    <Link href={item.path}>
                      <item.icon className="mr-2 h-4 w-4" />
                      <span>{item.name}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

      </SidebarContent>
    </Sidebar>
  );
}
