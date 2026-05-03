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
import { ChevronLeft, Save, Star, MousePointerClick, Type } from "lucide-react";

const schema = z.object({
  badge:         z.string(),
  headingMain:   z.string().min(1, "Bắt buộc"),
  headingItalic: z.string(),
  description:   z.string(),
  primaryCta:    z.object({ label: z.string(), href: z.string() }),
  secondaryCta:  z.object({ label: z.string(), href: z.string() }),
});
type FormValues = z.infer<typeof schema>;

export default function HeroEditor() {
  const { data, mutate } = useSWR<{ hero: FormValues }>("/api/admin/sections/hero", fetcher);
  const { toast } = useToast();

  const { register, handleSubmit, reset, formState: { errors, isSubmitting, isDirty } } =
    useForm<FormValues>({ resolver: zodResolver(schema) });

  useEffect(() => { if (data?.hero) reset(data.hero); }, [data, reset]);

  const onSubmit = async (values: FormValues) => {
    try {
      await api.put("/api/admin/sections/hero", values);
      mutate();
      toast("Đã lưu Hero Section");
    } catch { toast("Lưu thất bại", "error"); }
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link href="/sections" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink transition-colors mb-2">
            <ChevronLeft className="size-3.5" /> Landing Page
          </Link>
          <h1 className="text-xl font-bold text-ink tracking-tight">Hero Section</h1>
          <p className="text-sm text-muted mt-0.5">Phần đầu tiên — tiêu đề lớn, mô tả và nút kêu gọi</p>
        </div>
        <Button form="hero-form" type="submit" loading={isSubmitting} className="shrink-0 mt-7">
          <Save className="size-4" />
          {isDirty ? "Lưu thay đổi •" : "Lưu thay đổi"}
        </Button>
      </div>

      <form id="hero-form" onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-5 items-start">

          {/* Main form */}
          <div className="space-y-5">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <span className="size-9 rounded-xl bg-violet-100 flex items-center justify-center shrink-0">
                    <Type className="size-4.5 text-violet-600" />
                  </span>
                  <div>
                    <CardTitle>Nội dung chính</CardTitle>
                    <CardDescription>Tiêu đề và mô tả hiển thị trên hero</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                <Input
                  label="Badge — dòng nhỏ phía trên tiêu đề"
                  hint='Ví dụ: "✦ Handcrafted in Hanoi"'
                  {...register("badge")}
                />
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Tiêu đề chính (đậm)"
                    hint="Ngắn gọn, 4–7 từ"
                    error={errors.headingMain?.message}
                    {...register("headingMain")}
                  />
                  <Input
                    label="Tiêu đề italic"
                    hint="Tên studio hoặc slogan phụ"
                    {...register("headingItalic")}
                  />
                </div>
                <Textarea
                  label="Mô tả ngắn"
                  hint="2–3 câu giới thiệu, hiển thị dưới tiêu đề (tối đa 60 từ)"
                  rows={4}
                  {...register("description")}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <span className="size-9 rounded-xl bg-blue-100 flex items-center justify-center shrink-0">
                    <MousePointerClick className="size-4.5 text-blue-600" />
                  </span>
                  <div>
                    <CardTitle>Nút kêu gọi hành động</CardTitle>
                    <CardDescription>Hai nút bấm hiển thị dưới mô tả</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-3">
                  <p className="text-xs font-bold text-muted uppercase tracking-wider">Nút chính — nền màu primary</p>
                  <div className="grid grid-cols-2 gap-4">
                    <Input label="Label hiển thị" placeholder="Xem bộ sưu tập" {...register("primaryCta.label")} />
                    <Input label="Đường dẫn (href)" placeholder="/products" {...register("primaryCta.href")} />
                  </div>
                </div>
                <div className="space-y-3 pt-1 border-t border-slate-100">
                  <p className="text-xs font-bold text-muted uppercase tracking-wider pt-1">Nút phụ — kiểu outline</p>
                  <div className="grid grid-cols-2 gap-4">
                    <Input label="Label hiển thị" placeholder="Liên hệ ngay" {...register("secondaryCta.label")} />
                    <Input label="Đường dẫn (href)" placeholder="#contact" {...register("secondaryCta.href")} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="size-8 rounded-lg bg-violet-100 flex items-center justify-center">
                  <Star className="size-4 text-violet-600" />
                </span>
                <p className="text-[13px] font-semibold text-ink">Hero Section</p>
              </div>
              <p className="text-sm text-muted leading-relaxed">
                Phần <strong className="text-ink font-semibold">đầu tiên</strong> người dùng thấy. Chiếm toàn màn hình, cần truyền thông điệp cốt lõi.
              </p>
              {/* Mini preview */}
              <div className="rounded-lg bg-gradient-to-b from-slate-100 to-slate-50 border border-slate-200 p-3 space-y-2">
                <div className="h-2 bg-violet-200 rounded-full w-16" />
                <div className="h-3 bg-slate-300 rounded w-full" />
                <div className="h-3 bg-slate-200 rounded w-4/5" />
                <div className="h-2 bg-slate-200 rounded w-full mt-0.5" />
                <div className="h-2 bg-slate-200 rounded w-5/6" />
                <div className="flex gap-2 mt-2">
                  <div className="h-5 bg-violet-500 rounded px-2 w-16 text-[8px] text-white flex items-center justify-center font-medium">CTA 1</div>
                  <div className="h-5 bg-transparent border border-slate-300 rounded px-2 w-14 text-[8px] text-slate-500 flex items-center justify-center">CTA 2</div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
              <p className="text-[11px] font-bold text-muted uppercase tracking-wider">Gợi ý viết nội dung</p>
              <ul className="space-y-2.5">
                {[
                  "Badge: dùng ký tự ✦ ◆ · để nổi bật",
                  "Tiêu đề chính ngắn gọn: 4–7 từ",
                  "Italic thường là tên studio hoặc slogan",
                  "Mô tả: 2–3 câu, không quá 60 từ",
                  "CTA 1 → xem sản phẩm / portfolio",
                  "CTA 2 → liên hệ hoặc cuộn xuống",
                ].map((tip, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-muted leading-relaxed">
                    <span className="size-1.5 rounded-full bg-violet-400 mt-1.5 shrink-0" />
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          </div>

        </div>
      </form>
    </div>
  );
}
