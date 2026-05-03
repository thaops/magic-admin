"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, Layers, Package, ImageIcon, Settings2,
  MessageSquare, LogOut, Globe, Monitor,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { clearToken } from "@/lib/api";

const nav = [
  {
    label: "Tổng quan",
    items: [
      { href: "/dashboard",   icon: LayoutDashboard, label: "Dashboard" },
    ],
  },
  {
    label: "Nội dung",
    items: [
      { href: "/preview",     icon: Monitor,         label: "Preview" },
      { href: "/sections",    icon: Layers,          label: "Landing Page" },
      { href: "/products",    icon: Package,         label: "Sản phẩm" },
      { href: "/media",       icon: ImageIcon,       label: "Thư viện ảnh" },
    ],
  },
  {
    label: "Cài đặt",
    items: [
      { href: "/site-config", icon: Globe,           label: "Cấu hình site" },
      { href: "/contacts",    icon: MessageSquare,   label: "Liên hệ" },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const router   = useRouter();

  const isActive = (href: string) =>
    pathname === href || (href !== "/dashboard" && pathname.startsWith(href + "/"));

  const logout = () => {
    clearToken();
    router.push("/login");
  };

  return (
    <aside className="fixed inset-y-0 left-0 w-60 flex flex-col z-30 bg-sidebar border-r border-sidebar-border">
      {/* Brand */}
      <div className="h-[60px] flex items-center px-5 shrink-0 border-b border-sidebar-border">
        <div className="flex items-center gap-2.5">
          <div className="size-8 rounded-lg bg-primary flex items-center justify-center shadow-lg shadow-primary/30 shrink-0">
            <span className="text-white font-bold text-[15px] leading-none">M</span>
          </div>
          <div>
            <p className="text-sidebar-fg text-[13px] font-bold tracking-tight leading-none">Magic Studio</p>
            <p className="text-sidebar-muted text-[10px] font-medium mt-0.5">Admin Panel</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-5 px-3 space-y-6">
        {nav.map((group) => (
          <div key={group.label}>
            <p className="px-2.5 mb-1.5 text-[10px] uppercase tracking-[0.15em] text-sidebar-muted/50 font-bold">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map(({ href, icon: Icon, label }) => {
                const active = isActive(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    className={cn(
                      "group flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-all duration-150",
                      active
                        ? "bg-sidebar-active text-primary-fg bg-opacity-100"
                        : "text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-fg"
                    )}
                  >
                    <Icon className={cn(
                      "size-4 shrink-0",
                      active ? "text-indigo-400" : "text-sidebar-muted group-hover:text-slate-300"
                    )} />
                    <span className={active ? "text-white" : ""}>{label}</span>
                    {active && (
                      <span className="ml-auto size-1.5 rounded-full bg-indigo-400 opacity-80" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-sidebar-border shrink-0">
        <button
          onClick={logout}
          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium text-sidebar-muted hover:bg-red-500/10 hover:text-red-400 transition-all duration-150"
        >
          <LogOut className="size-4 shrink-0" />
          Đăng xuất
        </button>
      </div>
    </aside>
  );
}
