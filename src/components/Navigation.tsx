"use client";

import { Home, Compass, User } from "lucide-react";

const navItems = [
  { id: "home", label: "Trang chủ", icon: Home, active: true },
  { id: "explore", label: "Khám phá", icon: Compass, active: false },
  { id: "profile", label: "Hồ sơ", icon: User, active: false },
] as const;

export default function Navigation() {
  return (
    <>
      {/* Desktop (≥1024px): sidebar trái — ẩn trên điện thoại kể cả xoay ngang */}
      <aside className="hidden lg:flex fixed left-0 top-0 z-50 h-screen w-20 flex-col items-center gap-2 border-r border-white/10 bg-black py-8">
        <div className="mb-6 text-xl font-bold text-white">NV</div>
        {navItems.map(({ id, label, icon: Icon, active }) => (
          <button
            key={id}
            type="button"
            className={`flex flex-col items-center gap-1 rounded-xl px-3 py-3 transition-colors ${
              active
                ? "text-white"
                : "text-zinc-500 hover:text-zinc-300"
            }`}
            aria-label={label}
            aria-current={active ? "page" : undefined}
          >
            <Icon
              className={`h-7 w-7 ${active ? "fill-white stroke-white" : ""}`}
              strokeWidth={active ? 2.5 : 2}
            />
            <span className="text-[10px] font-medium">{label}</span>
          </button>
        ))}
      </aside>

      {/* Mobile: bottom nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 flex items-center justify-around border-t border-white/10 bg-black/95 px-4 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-sm">
        {navItems.map(({ id, label, icon: Icon, active }) => (
          <button
            key={id}
            type="button"
            className={`flex flex-col items-center gap-0.5 px-4 py-2 transition-colors ${
              active ? "text-white" : "text-zinc-500"
            }`}
            aria-label={label}
            aria-current={active ? "page" : undefined}
          >
            <Icon
              className={`h-6 w-6 ${active ? "fill-white stroke-white" : ""}`}
              strokeWidth={active ? 2.5 : 2}
            />
            <span className="text-[10px] font-medium">{label}</span>
          </button>
        ))}
      </nav>
    </>
  );
}
