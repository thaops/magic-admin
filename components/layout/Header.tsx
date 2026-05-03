"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, ChevronRight } from "lucide-react";

const titles: Record<string, string> = {
  "/dashboard":           "Dashboard",
  "/sections":            "Landing Page",
  "/sections/hero":       "Hero Section",
  "/sections/collection": "Bộ sưu tập",
  "/sections/features":   "Cách tôi làm thiệp",
  "/sections/story":      "Story Section",
  "/sections/about":      "Về tôi",
  "/sections/cta":        "Liên hệ & CTA",
  "/products":            "Sản phẩm",
  "/media":               "Thư viện ảnh",
  "/site-config":         "Cấu hình site",
  "/contacts":            "Liên hệ",
};

export function Header() {
  const pathname = usePathname();
  const parts    = pathname.split("/").filter(Boolean);
  const title    = titles[pathname] ?? parts[parts.length - 1] ?? "Admin";

  return (
    <header className="sticky top-0 h-[60px] bg-white border-b border-slate-200/80 flex items-center justify-between px-6 z-20 shrink-0">
      {/* Breadcrumb */}
      <div className="flex items-center gap-1.5 text-[13px]">
        <span className="text-muted font-medium">Admin</span>
        {parts.map((part, i) => {
          const href    = "/" + parts.slice(0, i + 1).join("/");
          const isLast  = i === parts.length - 1;
          const label   = titles[href] ?? part;
          return (
            <span key={href} className="flex items-center gap-1.5">
              <ChevronRight className="size-3.5 text-slate-300" />
              {isLast ? (
                <span className="font-semibold text-ink">{label}</span>
              ) : (
                <Link href={href} className="text-muted hover:text-ink transition-colors">{label}</Link>
              )}
            </span>
          );
        })}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <a
          href="http://localhost:5173"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 px-3 h-8 rounded-lg border border-slate-200 text-[13px] font-medium text-slate-600 bg-white hover:bg-slate-50 hover:border-slate-300 transition-all duration-150 shadow-sm shadow-slate-100"
        >
          <ExternalLink className="size-3.5" />
          Xem trang
        </a>
      </div>
    </header>
  );
}
