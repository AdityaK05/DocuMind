"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Menu } from "lucide-react";
import { Sidebar } from "./sidebar";
import { RightSidebar } from "./right-sidebar";
import { ErrorState, LoadingState } from "@/components/ui/states";
import { ApiError, getMe } from "@/services/api";
import { useAuthStore } from "@/stores/auth-store";
import { useUIStore } from "@/stores/ui-store";

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const menuOpen = useUIStore((state) => state.sidebarMobileOpen);
  const setMenuOpen = useUIStore((state) => state.setSidebarMobileOpen);
  const [error, setError] = React.useState<string>();
  const [attempt, setAttempt] = React.useState(0);
  const menuButtonRef = React.useRef<HTMLButtonElement>(null);

  // Rechecked on every navigation so an expired session ends up at the login page.
  React.useEffect(() => {
    let active = true;
    getMe().then(
      (session) => {
        if (!active) return;
        setError(undefined);
        setUser(session.user);
      },
      (failure: Error) => {
        if (!active) return;
        if (failure instanceof ApiError && failure.status === 401) {
          setUser(null);
          router.replace("/login");
        } else {
          setError(failure.message);
        }
      },
    );
    return () => {
      active = false;
    };
  }, [pathname, attempt, router, setUser]);

  React.useEffect(() => {
    setMenuOpen(false);
  }, [pathname, setMenuOpen]);

  React.useEffect(() => {
    if (!menuOpen) return;
    const menuButton = menuButtonRef.current;
    const desktop = window.matchMedia("(min-width: 64rem)");
    const close = () => setMenuOpen(false);
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("keydown", handleKeyDown);
    desktop.addEventListener("change", close);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      desktop.removeEventListener("change", close);
      menuButton?.focus();
    };
  }, [menuOpen, setMenuOpen]);

  if (!user) {
    return (
      <main className="min-h-screen bg-[#F4F7FE] px-4 py-16">
        <div className="mx-auto max-w-md">
          {error ? (
            <ErrorState
              message={error}
              onRetry={() => {
                setError(undefined);
                setAttempt((current) => current + 1);
              }}
            />
          ) : (
            <LoadingState label="Checking your session" />
          )}
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F7FE] text-[#2B3674] font-sans">
      {!menuOpen && (
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-xl focus:bg-white focus:px-4 focus:py-3 focus:font-semibold focus:text-[#4318FF]"
        >
          Skip to main content
        </a>
      )}
      <Sidebar />
      {menuOpen && (
        <div aria-hidden="true" className="fixed inset-0 z-40 bg-[#2B3674]/40 lg:hidden" onClick={() => setMenuOpen(false)} />
      )}
      <div inert={menuOpen}>
        <div className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-[#E9EDF7] bg-white px-2 lg:hidden">
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={menuOpen}
            aria-controls="primary-sidebar"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-[#2B3674] hover:bg-[#F4F7FE]"
          >
            <Menu size={22} aria-hidden="true" />
          </button>
          <Link href="/" className="text-lg font-bold text-[#2B3674]">DocuMind</Link>
        </div>
        <main id="main-content" tabIndex={-1} className="min-w-0 px-4 pt-6 pb-12 sm:px-8 lg:ml-[240px] lg:pt-8 xl:mr-[300px]">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="w-full max-w-[1200px] mx-auto"
          >
            {children}
          </motion.div>
        </main>
      </div>
      <RightSidebar />
    </div>
  );
}
