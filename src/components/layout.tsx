import { createPortal } from "react-dom";
import { Link, Outlet } from "react-router-dom";
import type { ReactNode } from "react";
import { useLayoutEffect, useState } from "react";
import { AnnouncementBanner } from "@/components/announcement-banner";
export function useHeaderSlots(center: ReactNode, right?: ReactNode) {
  const [ready, setReady] = useState(false);
  useLayoutEffect(() => {
    setReady(true);
  }, []);
  if (!ready) return null;
  const centerEl = document.getElementById("header-center");
  const rightEl = document.getElementById("header-right");
  if (!centerEl) return null;
  return (
    <>
      {createPortal(center, centerEl)}
      {right && rightEl ? createPortal(right, rightEl) : null}
    </>
  );
}
export function Layout() {
  return (
    <>
      <AnnouncementBanner />
      <header className="sticky top-0 z-30 py-3.5 glass-bar">
        <div className="max-w-7xl mx-auto flex items-center gap-3 px-4 sm:px-6 h-11">
          <Link
            to="/"
            className="text-xl font-bold bg-gradient-to-b from-white to-white/50 bg-clip-text text-transparent tracking-tight flex-shrink-0 hidden sm:block"
          >
            ArtistGrid
          </Link>
          <div id="header-center" className="flex-1 min-w-0 flex items-center" />
          <div id="header-right" className="flex items-center gap-1.5 flex-shrink-0" />
        </div>
      </header>
      <Outlet />
    </>
  );
}
