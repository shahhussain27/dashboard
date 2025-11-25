"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // Validate token with backend API
    (async () => {
      const res = await fetch("/api/auth/me", {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });

      if (!res.ok) return;

      const data = await res.json();

      // Admin shortcut
      if (data.user.role === "admin") {
        router.push("/dashboard");
        return;
      }

      const allowed = data.user.permissions;
      const routeMap = {
        dashboard: "/dashboard",
        ctq: "/ctq",
        management: "/management",
        "dashboard-management": "/dashboardManagement",
        "daily-entry": "/dailyEntry",
        "manage-user": "/manageuser",
      };

      const firstAllowedKey = allowed[0];
      const target = routeMap[firstAllowedKey] || "/unauthorized";

      router.push(target);
    })();
  }, []);

  async function handleLogin(e) {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Invalid credentials");
        return;
      }

      // Store token in cookie
      // document.cookie = `token=${data.token}; path=/;`;

      //   router.push("/dashboard");
      // Decide where to redirect based on permissions
      if (data.user.role === "admin") {
        router.push("/dashboard");
      } else {
        const allowed = data.user.permissions;

        // Map permission keys to actual routes
        const routeMap = {
          dashboard: "/dashboard",
          ctq: "/ctq",
          management: "/management",
          "dashboard-management": "/dashboardManagement",
          "daily-entry": "/dailyEntry",
          "manage-user": "/manageuser",
        };

        // Find the FIRST allowed route
        const firstAllowedKey = allowed[0];
        const target = routeMap[firstAllowedKey] || "/unauthorized";

        router.push(target);
      }
    } catch (err) {
      setError("Something went wrong");
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-end bg-gray-100 px-16 bg-cover"
      style={{ backgroundImage: `url('/Image/bg.webp')` }}
    >
      <Card className="w-full max-w-sm bg-white shadow-md p-6">
        <CardHeader className="flex flex-col justify-center items-center gap-4">
          {" "}
          {/* <Image src="/Image/logo.png" alt="logo" width={100} height={100} /> */}
          <h2></h2>
          <CardTitle className="text-2xl font-bold mb-4 text-center">
            Login
          </CardTitle>
        </CardHeader>

        {error && (
          <p className="text-red-500 text-center mb-4 text-sm">{error}</p>
        )}
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <Label className="block mb-1 text-sm font-medium">Username</Label>
              <Input
                type="text"
                placeholder="Enter your username"
                required
                className="w-full border px-3 py-2"
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>

            <div className="relative">
              <Label className="block mb-1 text-sm font-medium">Password</Label>
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                required
                className="w-full border px-3 py-2"
                onChange={(e) => setPassword(e.target.value)}
              />
              <span
                className="absolute right-3 top-2/3 -translate-y-1/2 cursor-pointer"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </span>
            </div>

            <Button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 font-semibold cursor-pointer"
            >
              Login
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
