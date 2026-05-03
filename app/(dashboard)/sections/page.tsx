"use client";
import useSWR from "swr";
import Link from "next/link";
import { fetcher, api } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { Pencil, Layers, Star, Package, Sparkles, BookOpen, User, Mail } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface Section {
  _id: string; type: string; label: string;
  isVisible: boolean; order: number; updatedAt: string;
}

const EDITOR_PATHS: Record<string, string> = {
  hero:               "/sections/hero",
  product_collection: "/sections/collection",
  feature_grid:       "/sections/features",
  story:              "/sections/story",
  about:              "/sections/about",
  cta:                "/sections/cta",
};

const SECTION_META: Record<string, { icon: React.ElementType; color: string; desc: string }> = {
  hero:               { icon: Star,     color: "bg-violet-100 text-violet-600",  desc: "Phần đầu trang — tiêu đề & nút kêu gọi hành động" },
  product_collection: { icon: Package,  color: "bg-blue-100 text-blue-600",      desc: "Lưới hiển thị các sản phẩm thiệp" },
  feature_grid:       { icon: Sparkles, color: "bg-amber-100 text-amber-600",    desc: "Quy trình làm thiệp & điểm nổi bật" },
  story:              { icon: BookOpen, color: "bg-green-100 text-green-600",     desc: "Câu chuyện & hành trình của studio" },
  about:              { icon: User,     color: "bg-pink-100 text-pink-600",       desc: "Giới thiệu bản thân & số liệu thành tích" },
  cta:                { icon: Mail,     color: "bg-orange-100 text-orange-600",   desc: "Phần cuối trang — kêu gọi liên hệ" },
};

export default function SectionsPage() {
  const { data, mutate } = useSWR<Section[]>("/api/admin/sections", fetcher);
  const { toast } = useToast();

  const toggleVisibility = async (type: string, current: boolean) => {
    try {
      await api.patch(`/api/admin/sections/${type}/visibility`, { isVisible: !current });
      mutate();
      toast(!current ? "Section đã bật" : "Section đã tắt");
    } catch { toast("Có lỗi xảy ra", "error"); }
  };

  const sorted = [...(data ?? [])].sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-ink tracking-tight">Landing Page</h1>
        <p className="text-sm text-muted mt-0.5">Bật/tắt và chỉnh sửa từng section trên trang chủ</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
        {/* Table header */}
        <div className="px-5 py-3 border-b border-slate-100 bg-slate-50/60 grid grid-cols-[28px_1fr_90px_110px] gap-4 items-center">
          <span className="text-[11px] font-bold text-muted uppercase tracking-wider text-center">#</span>
          <span className="text-[11px] font-bold text-muted uppercase tracking-wider">Section</span>
          <span className="text-[11px] font-bold text-muted uppercase tracking-wider text-center">Hiển thị</span>
          <span className="text-[11px] font-bold text-muted uppercase tracking-wider text-right">Thao tác</span>
        </div>

        <div className="divide-y divide-slate-100">
          {sorted.map((section) => {
            const meta   = SECTION_META[section.type];
            const Icon   = meta?.icon ?? Layers;
            const edited = new Date(section.updatedAt);
            return (
              <div key={section._id}
                className="grid grid-cols-[28px_1fr_90px_110px] gap-4 items-center px-5 py-4 hover:bg-slate-50/50 transition-colors"
              >
                <span className="text-center text-sm font-bold text-slate-300">{section.order}</span>

                <div className="flex items-center gap-3 min-w-0">
                  <div className={`size-10 rounded-xl flex items-center justify-center shrink-0 ${meta?.color ?? "bg-slate-100 text-slate-500"}`}>
                    <Icon className="size-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold text-ink leading-tight">{section.label}</p>
                    <p className="text-xs text-muted mt-0.5 truncate">{meta?.desc}</p>
                    <p className="text-[10px] text-slate-300 mt-1">
                      Sửa lần cuối {edited.toLocaleDateString("vi-VN")}
                    </p>
                  </div>
                </div>

                <div className="flex justify-center">
                  <Switch checked={section.isVisible} onChange={() => toggleVisibility(section.type, section.isVisible)} />
                </div>

                <div className="flex justify-end">
                  <Link href={EDITOR_PATHS[section.type] ?? "#"}>
                    <Button variant="outline" size="sm" className="gap-1.5 w-full">
                      <Pencil className="size-3.5" /> Chỉnh sửa
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
