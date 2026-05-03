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
import { ChevronLeft, Save, Mail, Type, MousePointerClick } from "lucide-react";

const ctaBtn = z.object({ label: z.string(), href: z.string() });
const schema = z.object({
  badge:           z.string(),
  headingMain:     z.string().min(1, "Bắt buộc"),
  headingItalic:   z.string(),
  description:     z.string(),
  emailButton:     ctaBtn,
  messengerButton: ctaBtn,
  mobileCta:       ctaBtn,
});
type FormValues = z.infer<typeof schema>;

const BUTTONS = [
  { field: "emailButton"     as const, name: "Email",        hint: "Mở ứng dụng email — dùng mailto:" },
  { field: "messengerButton" as const, name: "Messenger",    hint: "Link Messenger page hoặc m.me/..." },
  { field: "mobileCta"       as const, name: "Mobile CTA",   hint: "Nút hiển thị trên mobile thay thế" },
] as const;

export default function CtaEditor() {
  const { data, mutate } = useSWR<{ cta: FormValues }>("/api/admin/sections/cta", fetcher);
  const { toast } = useToast();

  const { register, handleSubmit, reset, formState: { errors, isSubmitting, isDirty } } =
    useForm<FormValues>({ resolver: zodResolver(schema) });

  useEffect(() => { if (data?.cta) reset(data.cta); }, [data, reset]);

  const onSubmit = async (values: FormValues) => {
    try {
      await api.put("/api/admin/sections/cta", values);
      mutate();
      toast("Đã lưu CTA Section");
    } catch { toast("Lưu thất bại", "error"); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link href="/sections" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink transition-colors mb-2">
            <ChevronLeft className="size-3.5" /> Landing Page
          </Link>
          <h1 className="text-xl font-bold text-ink tracking-tight">CTA Section</h1>
          <p className="text-sm text-muted mt-0.5">Phần cuối trang — kêu gọi khách hàng liên hệ đặt thiệp</p>
        </div>
        <Button form="cta-form" type="submit" loading={isSubmitting} className="shrink-0 mt-7">
          <Save className="size-4" />
          {isDirty ? "Lưu thay đổi •" : "Lưu thay đổi"}
        </Button>
      </div>

      <form id="cta-form" onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-5 items-start">

          <div className="space-y-5">
            {/* Content */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <span className="size-9 rounded-xl bg-orange-100 flex items-center justify-center shrink-0">
                    <Type className="size-4.5 text-orange-600" />
                  </span>
                  <div>
                    <CardTitle>Nội dung chính</CardTitle>
                    <CardDescription>Tiêu đề và mô tả kêu gọi liên hệ</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                <Input label="Badge" hint='Ví dụ: "✦ Đặt thiệp ngay"' {...register("badge")} />
                <div className="grid grid-cols-2 gap-4">
                  <Input label="Tiêu đề chính (đậm)" error={errors.headingMain?.message} {...register("headingMain")} />
                  <Input label="Tiêu đề italic" hint="Slogan hoặc tên studio" {...register("headingItalic")} />
                </div>
                <Textarea
                  label="Mô tả"
                  hint="1–2 câu kêu gọi — nhấn mạnh giá trị và tính độc đáo"
                  rows={3}
                  {...register("description")}
                />
              </CardContent>
            </Card>

            {/* Buttons */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <span className="size-9 rounded-xl bg-orange-100 flex items-center justify-center shrink-0">
                    <MousePointerClick className="size-4.5 text-orange-600" />
                  </span>
                  <div>
                    <CardTitle>Nút liên hệ</CardTitle>
                    <CardDescription>3 kênh liên hệ hiển thị trong section</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {BUTTONS.map(({ field, name, hint }, idx) => (
                  <div key={field} className={`space-y-3 ${idx > 0 ? "pt-4 border-t border-slate-100" : ""}`}>
                    <div>
                      <p className="text-xs font-bold text-muted uppercase tracking-wider">{name}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{hint}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <Input label="Label nút" placeholder={`Liên hệ qua ${name}`} {...register(`${field}.label`)} />
                      <Input label="Đường dẫn (href)" placeholder="mailto:..." {...register(`${field}.href`)} />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="size-8 rounded-lg bg-orange-100 flex items-center justify-center">
                  <Mail className="size-4 text-orange-600" />
                </span>
                <p className="text-[13px] font-semibold text-ink">CTA Section</p>
              </div>
              <p className="text-sm text-muted leading-relaxed">
                Phần cuối trang — quan trọng nhất để chuyển đổi visitor thành khách hàng. Cần rõ ràng và dễ liên hệ.
              </p>
              <div className="rounded-lg bg-orange-50 border border-orange-100 p-3 space-y-2">
                <div className="h-2.5 bg-orange-300 rounded w-1/3" />
                <div className="h-3 bg-orange-200 rounded w-full" />
                <div className="h-2 bg-orange-100 rounded w-4/5" />
                <div className="flex gap-1.5 mt-2">
                  <div className="flex-1 h-6 bg-orange-500 rounded text-[8px] text-white flex items-center justify-center">Email</div>
                  <div className="flex-1 h-6 bg-blue-500 rounded text-[8px] text-white flex items-center justify-center">Messenger</div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
              <p className="text-[11px] font-bold text-muted uppercase tracking-wider">Gợi ý</p>
              <ul className="space-y-2.5">
                {[
                  "Tiêu đề: câu hỏi hoặc lời mời gọi",
                  "Ví dụ: 'Bắt đầu câu chuyện của bạn'",
                  "Email: dùng mailto:email@... để mở mail app",
                  "Messenger: m.me/tên-page-facebook",
                  "Mobile CTA thường là 'Nhắn tin ngay'",
                ].map((tip, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-muted leading-relaxed">
                    <span className="size-1.5 rounded-full bg-orange-400 mt-1.5 shrink-0" />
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
