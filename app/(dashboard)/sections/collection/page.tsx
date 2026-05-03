"use client";
import useSWR from "swr";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useEffect } from "react";
import Link from "next/link";
import { fetcher, api } from "@/lib/api";
import { useToast } from "@/components/ui/toast";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Save, Package } from "lucide-react";

const schema = z.object({
  badge:         z.string(),
  headingMain:   z.string().min(1, "Bắt buộc"),
  headingItalic: z.string(),
  description:   z.string(),
});
type FormValues = z.infer<typeof schema>;

export default function CollectionEditor() {
  const { data, mutate } = useSWR<{ product_collection: FormValues }>("/api/admin/sections/product_collection", fetcher);
  const { toast } = useToast();

  const { register, handleSubmit, reset, formState: { errors, isSubmitting, isDirty } } =
    useForm<FormValues>({ resolver: zodResolver(schema) });

  useEffect(() => { if (data?.product_collection) reset(data.product_collection); }, [data, reset]);

  const onSubmit = async (values: FormValues) => {
    try {
      await api.put("/api/admin/sections/product_collection", values);
      mutate();
      toast("Đã lưu Collection Section");
    } catch { toast("Lưu thất bại", "error"); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link href="/sections" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink transition-colors mb-2">
            <ChevronLeft className="size-3.5" /> Landing Page
          </Link>
          <h1 className="text-xl font-bold text-ink tracking-tight">Bộ sưu tập</h1>
          <p className="text-sm text-muted mt-0.5">Phần header giới thiệu lưới sản phẩm thiệp</p>
        </div>
        <Button form="collection-form" type="submit" loading={isSubmitting} className="shrink-0 mt-7">
          <Save className="size-4" />
          {isDirty ? "Lưu thay đổi •" : "Lưu thay đổi"}
        </Button>
      </div>

      <form id="collection-form" onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-5 items-start">

          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <span className="size-9 rounded-xl bg-blue-100 flex items-center justify-center shrink-0">
                  <Package className="size-4.5 text-blue-600" />
                </span>
                <div>
                  <CardTitle>Header Bộ sưu tập</CardTitle>
                  <CardDescription>Tiêu đề và mô tả phía trên lưới sản phẩm</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <Input label="Badge" hint='Ví dụ: "✦ Bộ sưu tập"' {...register("badge")} />
              <div className="grid grid-cols-2 gap-4">
                <Input label="Tiêu đề chính (đậm)" error={errors.headingMain?.message} {...register("headingMain")} />
                <Input label="Tiêu đề italic" hint="Tên bộ sưu tập hoặc năm" {...register("headingItalic")} />
              </div>
              <Textarea
                label="Mô tả phụ"
                hint="1–2 câu giới thiệu collection — hiển thị dưới tiêu đề"
                rows={3}
                {...register("description")}
              />
            </CardContent>
          </Card>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="size-8 rounded-lg bg-blue-100 flex items-center justify-center">
                  <Package className="size-4 text-blue-600" />
                </span>
                <p className="text-[13px] font-semibold text-ink">Collection Section</p>
              </div>
              <p className="text-sm text-muted leading-relaxed">
                Phần header trước khi lưới sản phẩm xuất hiện. Các sản phẩm được quản lý riêng trong mục <strong className="text-ink">Sản phẩm</strong>.
              </p>
              <div className="rounded-lg bg-blue-50 border border-blue-100 p-3 space-y-2">
                <div className="h-2 bg-blue-200 rounded w-1/4 mx-auto" />
                <div className="h-3 bg-blue-300 rounded w-3/4 mx-auto" />
                <div className="h-2 bg-blue-200 rounded w-1/2 mx-auto" />
                <div className="grid grid-cols-3 gap-1 mt-2">
                  {[1,2,3,4,5,6].map(n => (
                    <div key={n} className="aspect-square bg-white rounded border border-blue-200" />
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-amber-50 rounded-xl border border-amber-200 p-4 space-y-2">
              <p className="text-xs font-bold text-amber-700">Lưu ý</p>
              <p className="text-xs text-amber-600 leading-relaxed">
                Section này chỉ chỉnh tiêu đề & mô tả. Để thêm/sửa sản phẩm, vào <strong>Sản phẩm</strong> trong sidebar.
              </p>
            </div>
          </div>

        </div>
      </form>
    </div>
  );
}
