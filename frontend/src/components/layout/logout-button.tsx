"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import toast from "react-hot-toast";
import { useAuthStore } from "@/stores/auth-store";
import { cn } from "@/lib/utils";

export function LogoutButton({ className }: { className?: string }) {
  const router = useRouter();
  const logout = useAuthStore((state) => state.logout);
  const [isPending, setIsPending] = React.useState(false);

  const handleLogout = async () => {
    setIsPending(true);
    try {
      await logout();
      router.replace("/login");
    } catch (error) {
      toast.error((error as Error).message);
      setIsPending(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={isPending}
      className={cn(
        "flex min-h-11 items-center justify-between gap-3 text-sm font-semibold text-[#2B3674] transition-colors hover:text-destructive disabled:opacity-50",
        className,
      )}
    >
      <span>{isPending ? "Logging out…" : "Logout"}</span>
      <LogOut size={18} aria-hidden="true" />
    </button>
  );
}
