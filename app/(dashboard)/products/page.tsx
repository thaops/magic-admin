"use client";
import useSWR from "swr";
import Link from "next/link";
import { fetcher, api } from "@/lib/api";
import { useToast } from "@/components/ui/toast";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Plus, Pencil, Trash2, Package, Eye, EyeOff, LayoutGrid, Info } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface Product {
  _id: string; slug: string; name: string; category: string;
  gridSize: string; isVisible: boolean; order: number;
  coverImageUrl: string | null;
}

const GRID_SIZE_CONFIG: Record<string, { label: string; color: string }> = {
  sm: { label: "Nhỏ",  color: "bg-slate-100 text-slate-600 border-slate-200" },
  md: { label: "Vừa",  color: "bg-blue-50 text-blue-600 border-blue-200" },
  lg: { label: "Lớn",  color: "bg-violet-50 text-violet-600 border-violet-200" },
};

export default function ProductsPage() {
  const { data, mutate } = useSWR<Product[]>("/api/admin/products", fetcher);
  const { toast }        = useToast();
  const [deleting, setDeleting] = useState<string | null>(null);

  const toggleVisibility = async (id: string, current: boolean) => {
    try {
      await api.patch(`/api/admin/products/${id}/visibility`, { isVisible: !current });
      mutate();
      toast(!current ? "Đã hiện sản phẩm" : "Đã ẩn sản phẩm");
    } catch { toast("Có lỗi xảy ra", "error"); }
  };

  const deleteProduct = async (id: string, name: string) => {
    if (!confirm(`Xoá sản phẩm "${name}"?`)) return;
    setDeleting(id);
    try {
      await api.delete(`/api/admin/products/${id}`);
      mutate();
      toast("Đã xoá sản phẩm");
    } catch { toast("Xoá thất bại", "error"); }
    finally { setDeleting(null); }
  };

  const total   = data?.length ?? 0;
  const visible = data?.filter(p => p.isVisible).length ?? 0;
  const hidden  = total - visible;

  // Đếm theo danh mục
  const categories = data
    ? Object.entries(
        data.reduce<Record<string, number>>((acc, p) => {
          acc[p.category] = (acc[p.category] ?? 0) + 1;
          return acc;
        }, {})
      ).sort((a, b) => b[1] - a[1])
    : [];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-ink tracking-tight">Sản phẩm</h1>
          <p className="text-sm text-muted mt-0.5">{total} sản phẩm · {visible} đang hiển thị</p>
        </div>
        <Link href="/products/new">
          <Button size="md">
            <Plus className="size-4" /> Thêm sản phẩm
          </Button>
        </Link>
      </div>

      {/* 2-col layout */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_260px] gap-5 items-start">

        {/* ── Product list ── */}
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
          {/* Table header */}
          <div className="grid grid-cols-[56px_1fr_80px_80px_100px] gap-4 items-center px-5 py-3 border-b border-slate-100 bg-slate-50/60">
            <span className="text-[11px] font-bold text-muted uppercase tracking-wider">Ảnh</span>
            <span className="text-[11px] font-bold text-muted uppercase tracking-wider">Sản phẩm</span>
            <span className="text-[11px] font-bold text-muted uppercase tracking-wider text-center">Grid</span>
            <span className="text-[11px] font-bold text-muted uppercase tracking-wider text-center">Hiện</span>
            <span className="text-[11px] font-bold text-muted uppercase tracking-wider text-right">Thao tác</span>
          </div>

          <div className="divide-y divide-slate-100">
            {(data ?? []).map((p) => {
              const gridCfg = GRID_SIZE_CONFIG[p.gridSize] ?? GRID_SIZE_CONFIG.sm;
              return (
                <div
                  key={p._id}
                  className="group grid grid-cols-[56px_1fr_80px_80px_100px] gap-4 items-center px-5 py-3.5 hover:bg-slate-50/60 transition-colors"
                >
                  {/* Thumbnail */}
                  <div className="size-14 rounded-xl bg-slate-100 overflow-hidden border border-slate-200/60 shrink-0">
                    {p.coverImageUrl ? (
                      <img src={p.coverImageUrl} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package className="size-5 text-slate-300" />
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold text-ink truncate group-hover:text-primary transition-colors leading-tight">{p.name}</p>
                    <div className="flex items-center gap-1.5 mt-1.5">
                      <Badge variant="outline">{p.category}</Badge>
                    </div>
                  </div>

                  {/* Grid size */}
                  <div className="flex justify-center">
                    <span className={cn("inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold", gridCfg.color)}>
                      {gridCfg.label}
                    </span>
                  </div>

                  {/* Visibility toggle */}
                  <div className="flex flex-col items-center gap-1">
                    <Switch checked={p.isVisible} onChange={() => toggleVisibility(p._id, p.isVisible)} />
                    <span className={cn("text-[10px] font-semibold", p.isVisible ? "text-emerald-600" : "text-slate-400")}>
                      {p.isVisible ? "Hiện" : "Ẩn"}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1.5 justify-end">
                    <Link href={`/products/${p._id}`}>
                      <Button variant="outline" size="sm" className="size-8 p-0" title="Chỉnh sửa">
                        <Pencil className="size-3.5" />
                      </Button>
                    </Link>
                    <Button
                      variant="danger" size="sm"
                      className="size-8 p-0"
                      loading={deleting === p._id}
                      onClick={() => deleteProduct(p._id, p.name)}
                      title="Xoá sản phẩm"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Empty state */}
          {data?.length === 0 && (
            <div className="py-20 text-center">
              <div className="size-14 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
                <Package className="size-7 text-slate-300" />
              </div>
              <p className="text-sm font-semibold text-muted">Chưa có sản phẩm nào</p>
              <p className="text-xs text-slate-400 mt-1 mb-4">Thêm thiệp đầu tiên vào danh mục</p>
              <Link href="/products/new">
                <Button size="sm"><Plus className="size-3.5" /> Thêm sản phẩm</Button>
              </Link>
            </div>
          )}
        </div>

        {/* ── Sidebar ── */}
        <div className="space-y-4">
          {/* Stats */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100">
              <p className="text-[13px] font-semibold text-ink">Thống kê</p>
            </div>
            <div className="divide-y divide-slate-100">
              <div className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <span className="size-7 rounded-lg bg-slate-100 flex items-center justify-center">
                    <Package className="size-3.5 text-slate-500" />
                  </span>
                  <span className="text-[13px] text-muted">Tổng sản phẩm</span>
                </div>
                <span className="text-[15px] font-bold text-ink">{total}</span>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <span className="size-7 rounded-lg bg-emerald-50 flex items-center justify-center">
                    <Eye className="size-3.5 text-emerald-600" />
                  </span>
                  <span className="text-[13px] text-muted">Đang hiển thị</span>
                </div>
                <span className="text-[15px] font-bold text-emerald-600">{visible}</span>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <span className="size-7 rounded-lg bg-slate-50 flex items-center justify-center">
                    <EyeOff className="size-3.5 text-slate-400" />
                  </span>
                  <span className="text-[13px] text-muted">Đang ẩn</span>
                </div>
                <span className="text-[15px] font-bold text-slate-400">{hidden}</span>
              </div>
            </div>
          </div>

          {/* Categories */}
          {categories.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-100">
                <p className="text-[13px] font-semibold text-ink flex items-center gap-1.5">
                  <LayoutGrid className="size-3.5 text-muted" /> Danh mục
                </p>
              </div>
              <div className="divide-y divide-slate-100">
                {categories.map(([cat, count]) => (
                  <div key={cat} className="flex items-center justify-between px-4 py-2.5">
                    <span className="text-[13px] text-muted truncate">{cat}</span>
                    <span className="text-[12px] font-bold text-ink ml-2 shrink-0">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tips */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
            <p className="text-[11px] font-bold text-muted uppercase tracking-wider flex items-center gap-1.5">
              <Info className="size-3.5" /> Hướng dẫn
            </p>
            <ul className="space-y-2.5">
              {[
                "Bật/tắt hiển thị không xoá dữ liệu",
                "Grid Lớn chiếm nhiều ô hơn trong lưới",
                "Thêm ảnh vào sản phẩm qua Thư viện ảnh",
                "Sắp xếp theo thứ tự bằng cách kéo (sắp ra mắt)",
                "Tags giúp khách hàng lọc sản phẩm",
              ].map((tip, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-muted leading-relaxed">
                  <span className="size-1.5 rounded-full bg-blue-400 mt-1.5 shrink-0" />
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </div>

      </div>
    </div>
  );
}
