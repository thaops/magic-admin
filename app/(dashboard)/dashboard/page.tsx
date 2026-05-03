"use client";
import useSWR from "swr";
import { fetcher } from "@/lib/api";
import { Package, Layers, MessageSquare, ImageIcon, ArrowRight, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";

interface Stats {
  products: { total: number; visible: number };
  contacts: { new: number; total: number };
  sections: { visible: number; total: number };
}

const shortcuts = [
  { href: "/sections/hero",     label: "Hero Section",    desc: "Tiêu đề & hình ảnh chính" },
  { href: "/sections/features", label: "Cách làm thiệp",  desc: "Quy trình & tính năng" },
  { href: "/sections/about",    label: "Về tôi",          desc: "Bio & số liệu" },
  { href: "/products",          label: "Sản phẩm",        desc: "Thêm / chỉnh sửa thiệp" },
  { href: "/media",             label: "Upload ảnh",      desc: "Thư viện phương tiện" },
  { href: "/site-config",       label: "Cấu hình site",   desc: "SEO · Menu · Footer" },
];

export default function DashboardPage() {
  const { data } = useSWR<Stats>("/api/admin/dashboard/stats", fetcher);

  const statCards = [
    {
      label: "Sản phẩm",
      value: data?.products.total ?? "—",
      sub:   `${data?.products.visible ?? 0} đang hiển thị`,
      icon:  Package,
      href:  "/products",
      accent: "bg-blue-500",
      light:  "bg-blue-50 text-blue-600",
    },
    {
      label: "Sections",
      value: data?.sections.total ?? "—",
      sub:   `${data?.sections.visible ?? 0} đang bật`,
      icon:  Layers,
      href:  "/sections",
      accent: "bg-violet-500",
      light:  "bg-violet-50 text-violet-600",
    },
    {
      label: "Liên hệ mới",
      value: data?.contacts.new ?? "—",
      sub:   `${data?.contacts.total ?? 0} tổng liên hệ`,
      icon:  MessageSquare,
      href:  "/contacts",
      accent: "bg-amber-500",
      light:  "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <div className="max-w-5xl space-y-8">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl font-bold text-ink tracking-tight">Chào mừng trở lại 👋</h1>
        <p className="text-sm text-muted mt-1">Kinetic Paper Studio · Admin Dashboard</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {statCards.map((c) => (
          <Link key={c.label} href={c.href}>
            <div className="group bg-white rounded-xl border border-slate-200/80 shadow-sm p-5 hover:shadow-md hover:border-slate-300 transition-all duration-200 cursor-pointer">
              <div className="flex items-start justify-between">
                <div className={cn("size-10 rounded-xl flex items-center justify-center shrink-0", c.light)}>
                  <c.icon className="size-5" />
                </div>
                <TrendingUp className="size-4 text-slate-300 group-hover:text-slate-400 transition-colors" />
              </div>
              <div className="mt-4">
                <p className="text-3xl font-bold text-ink tracking-tight">{c.value}</p>
                <p className="text-[13px] font-semibold text-muted mt-0.5">{c.label}</p>
              </div>
              <div className="mt-3 pt-3 border-t border-slate-100">
                <p className="text-xs text-muted">{c.sub}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick access */}
        <div className="lg:col-span-2 space-y-3">
          <h2 className="text-[15px] font-semibold text-ink">Truy cập nhanh</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {shortcuts.map((s) => (
              <Link
                key={s.href}
                href={s.href}
                className="group flex items-center justify-between px-4 py-3.5 bg-white rounded-xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-primary/30 hover:bg-primary/[0.02] transition-all duration-200"
              >
                <div>
                  <p className="text-[13px] font-semibold text-ink group-hover:text-primary transition-colors">{s.label}</p>
                  <p className="text-xs text-muted mt-0.5">{s.desc}</p>
                </div>
                <ArrowRight className="size-4 text-slate-300 group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
              </Link>
            ))}
          </div>
        </div>

        {/* Status panel */}
        <div className="space-y-3">
          <h2 className="text-[15px] font-semibold text-ink">Hệ thống</h2>
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
            {/* Status item */}
            <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <span className="text-[13px] font-medium text-muted">MongoDB</span>
              <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
                <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Online
              </span>
            </div>
            <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <span className="text-[13px] font-medium text-muted">API Server</span>
              <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
                <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Port 4000
              </span>
            </div>
            <div className="px-4 py-3.5 flex items-center justify-between">
              <span className="text-[13px] font-medium text-muted">Admin Panel</span>
              <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                v2.0
              </span>
            </div>
          </div>

          {/* Media shortcut */}
          <Link href="/media">
            <div className="group flex items-center gap-3 px-4 py-3.5 bg-white rounded-xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-primary/30 transition-all duration-200 cursor-pointer">
              <div className="size-9 rounded-xl bg-slate-100 flex items-center justify-center group-hover:bg-primary/10 transition-colors shrink-0">
                <ImageIcon className="size-4.5 text-slate-500 group-hover:text-primary transition-colors" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-semibold text-ink">Thư viện ảnh</p>
                <p className="text-xs text-muted">Upload · Quản lý file</p>
              </div>
              <ArrowRight className="size-4 text-slate-300 group-hover:text-primary transition-colors shrink-0" />
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
