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
import { ChevronLeft, Save, BookOpen } from "lucide-react";

const schema = z.object({
  badge:         z.string(),
  headingMain:   z.string().min(1, "Bắt buộc"),
  headingItalic: z.string(),
  body:          z.string(),
});
type FormValues = z.infer<typeof schema>;

export default function StoryEditor() {
  const { data, mutate } = useSWR<{ story: FormValues }>("/api/admin/sections/story", fetcher);
  const { toast } = useToast();

  const { register, handleSubmit, reset, formState: { errors, isSubmitting, isDirty } } =
    useForm<FormValues>({ resolver: zodResolver(schema) });

  useEffect(() => { if (data?.story) reset(data.story); }, [data, reset]);

  const onSubmit = async (values: FormValues) => {
    try {
      await api.put("/api/admin/sections/story", values);
      mutate();
      toast("Đã lưu Story Section");
    } catch { toast("Lưu thất bại", "error"); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link href="/sections" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink transition-colors mb-2">
            <ChevronLeft className="size-3.5" /> Landing Page
          </Link>
          <h1 className="text-xl font-bold text-ink tracking-tight">Story Section</h1>
          <p className="text-sm text-muted mt-0.5">Câu chuyện & hành trình của Kinetic Paper Studio</p>
        </div>
        <Button form="story-form" type="submit" loading={isSubmitting} className="shrink-0 mt-7">
          <Save className="size-4" />
          {isDirty ? "Lưu thay đổi •" : "Lưu thay đổi"}
        </Button>
      </div>

      <form id="story-form" onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-5 items-start">

          <div className="space-y-5">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <span className="size-9 rounded-xl bg-green-100 flex items-center justify-center shrink-0">
                    <BookOpen className="size-4.5 text-green-600" />
                  </span>
                  <div>
                    <CardTitle>Nội dung Story</CardTitle>
                    <CardDescription>Tiêu đề và câu chuyện dài của studio</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                <Input label="Badge" hint='Ví dụ: "✦ Câu chuyện của chúng tôi"' {...register("badge")} />
                <div className="grid grid-cols-2 gap-4">
                  <Input label="Tiêu đề chính (đậm)" hint="4–6 từ" error={errors.headingMain?.message} {...register("headingMain")} />
                  <Input label="Tiêu đề italic" hint="Phụ đề hoặc năm thành lập" {...register("headingItalic")} />
                </div>
                <Textarea
                  label="Nội dung chính"
                  hint="Kể câu chuyện studio — 3–5 đoạn văn. Dùng Enter để xuống dòng."
                  rows={12}
                  {...register("body")}
                />
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="size-8 rounded-lg bg-green-100 flex items-center justify-center">
                  <BookOpen className="size-4 text-green-600" />
                </span>
                <p className="text-[13px] font-semibold text-ink">Story Section</p>
              </div>
              <p className="text-sm text-muted leading-relaxed">
                Phần kể câu chuyện hành trình của studio — tạo sự tin tưởng và kết nối cảm xúc với khách hàng.
              </p>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
              <p className="text-[11px] font-bold text-muted uppercase tracking-wider">Gợi ý viết story</p>
              <ul className="space-y-2.5">
                {[
                  "Bắt đầu với 'tại sao' — vì sao bạn làm thiệp?",
                  "Kể về hành trình học hỏi & phát triển",
                  "Thêm cột mốc quan trọng (năm tháng)",
                  "Kết thúc bằng tầm nhìn hoặc triết lý",
                  "Viết chân thực, không quá trang trọng",
                  "Độ dài lý tưởng: 200–400 từ",
                ].map((tip, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-muted leading-relaxed">
                    <span className="size-1.5 rounded-full bg-green-400 mt-1.5 shrink-0" />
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
