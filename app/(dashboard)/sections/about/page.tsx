"use client";
import useSWR from "swr";
import { useForm, useFieldArray } from "react-hook-form";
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
import { ChevronLeft, Save, User, Type, AlignLeft, BarChart2, Plus, Trash2 } from "lucide-react";

const schema = z.object({
  badge:         z.string(),
  headingMain:   z.string().min(1),
  headingItalic: z.string(),
  bio:           z.array(z.string()),
  stats:         z.array(z.object({ value: z.string().min(1), label: z.string().min(1), order: z.number() })),
});
type FormValues = z.infer<typeof schema>;

export default function AboutEditor() {
  const { data, mutate } = useSWR<{ about: FormValues }>("/api/admin/sections/about", fetcher);
  const { toast } = useToast();

  const { register, handleSubmit, reset, control, formState: { errors, isSubmitting, isDirty } } =
    useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { bio: [], stats: [] } });

  const { fields: bioFields, append: addBio, remove: removeBio }   = useFieldArray({ control, name: "bio" } as never);
  const { fields: statFields, append: addStat, remove: removeStat } = useFieldArray({ control, name: "stats" });

  useEffect(() => { if (data?.about) reset(data.about); }, [data, reset]);

  const onSubmit = async (values: FormValues) => {
    const payload = { ...values, stats: values.stats.map((s, i) => ({ ...s, order: i + 1 })) };
    try {
      await api.put("/api/admin/sections/about", payload);
      mutate();
      toast("Đã lưu About Section");
    } catch { toast("Lưu thất bại", "error"); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link href="/sections" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink transition-colors mb-2">
            <ChevronLeft className="size-3.5" /> Landing Page
          </Link>
          <h1 className="text-xl font-bold text-ink tracking-tight">About Section</h1>
          <p className="text-sm text-muted mt-0.5">Giới thiệu bản thân, câu chuyện và số liệu thành tích</p>
        </div>
        <Button form="about-form" type="submit" loading={isSubmitting} className="shrink-0 mt-7">
          <Save className="size-4" />
          {isDirty ? "Lưu thay đổi •" : "Lưu thay đổi"}
        </Button>
      </div>

      <form id="about-form" onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-5 items-start">

          <div className="space-y-5">
            {/* Header */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <span className="size-9 rounded-xl bg-pink-100 flex items-center justify-center shrink-0">
                    <Type className="size-4.5 text-pink-600" />
                  </span>
                  <div>
                    <CardTitle>Tiêu đề section</CardTitle>
                    <CardDescription>Phần đầu của block About</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                <Input label="Badge" hint='Ví dụ: "✦ Về tôi"' {...register("badge")} />
                <div className="grid grid-cols-2 gap-4">
                  <Input label="Tiêu đề chính (đậm)" error={errors.headingMain?.message} {...register("headingMain")} />
                  <Input label="Tiêu đề italic" hint="Tên hoặc tagline cá nhân" {...register("headingItalic")} />
                </div>
              </CardContent>
            </Card>

            {/* Bio */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="size-9 rounded-xl bg-pink-100 flex items-center justify-center shrink-0">
                      <AlignLeft className="size-4.5 text-pink-600" />
                    </span>
                    <div>
                      <CardTitle>Tiểu sử</CardTitle>
                      <CardDescription>Mỗi ô là một đoạn văn — hiển thị theo thứ tự</CardDescription>
                    </div>
                  </div>
                  <Button type="button" variant="outline" size="sm" onClick={() => (addBio as (v: string) => void)("")}>
                    <Plus className="size-3.5" /> Thêm đoạn
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {bioFields.length === 0 && (
                  <div className="py-6 text-center border-2 border-dashed border-slate-200 rounded-xl">
                    <p className="text-sm text-muted">Chưa có đoạn nào. Nhấn "Thêm đoạn" để bắt đầu.</p>
                  </div>
                )}
                {bioFields.map((field, i) => (
                  <div key={field.id} className="flex gap-2 items-start">
                    <div className="size-6 rounded-full bg-pink-100 text-pink-600 text-[11px] font-bold flex items-center justify-center mt-2.5 shrink-0">{i + 1}</div>
                    <Textarea rows={3} className="flex-1" placeholder={`Đoạn ${i + 1}...`} {...register(`bio.${i}` as never)} />
                    <button type="button" onClick={() => removeBio(i)}
                      className="size-9 flex items-center justify-center rounded-lg text-danger hover:bg-red-50 transition-colors mt-0.5 shrink-0">
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Stats */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="size-9 rounded-xl bg-pink-100 flex items-center justify-center shrink-0">
                      <BarChart2 className="size-4.5 text-pink-600" />
                    </span>
                    <div>
                      <CardTitle>Số liệu thành tích</CardTitle>
                      <CardDescription>Hiển thị dạng lưới — con số + nhãn</CardDescription>
                    </div>
                  </div>
                  <Button type="button" variant="outline" size="sm"
                    onClick={() => addStat({ value: "", label: "", order: statFields.length + 1 })}>
                    <Plus className="size-3.5" /> Thêm stat
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {statFields.length === 0 && (
                  <div className="py-6 text-center border-2 border-dashed border-slate-200 rounded-xl">
                    <p className="text-sm text-muted">Chưa có stat nào. Ví dụ: 6+ năm kinh nghiệm.</p>
                  </div>
                )}
                {statFields.map((field, i) => (
                  <div key={field.id} className="flex gap-3 items-end p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <Input label={i === 0 ? "Giá trị (con số)" : undefined} placeholder="6+" {...register(`stats.${i}.value`)} className="w-32" />
                    <Input label={i === 0 ? "Nhãn mô tả" : undefined} placeholder="Năm kinh nghiệm" {...register(`stats.${i}.label`)} className="flex-1" />
                    <button type="button" onClick={() => removeStat(i)}
                      className="size-10 flex items-center justify-center rounded-lg text-danger hover:bg-red-50 transition-colors mb-0.5 shrink-0">
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="size-8 rounded-lg bg-pink-100 flex items-center justify-center">
                  <User className="size-4 text-pink-600" />
                </span>
                <p className="text-[13px] font-semibold text-ink">About Section</p>
              </div>
              <p className="text-sm text-muted leading-relaxed">
                Giới thiệu người nghệ nhân đằng sau studio — câu chuyện cá nhân tạo sự kết nối với khách hàng.
              </p>
              <div className="rounded-lg bg-pink-50 border border-pink-100 p-3 space-y-2">
                <div className="flex gap-2">
                  <div className="w-12 h-12 rounded-lg bg-pink-200 shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-2 bg-pink-300 rounded w-20" />
                    <div className="h-1.5 bg-pink-200 rounded w-full" />
                    <div className="h-1.5 bg-pink-200 rounded w-3/4" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-1 mt-2">
                  {[1,2,3].map(n => (
                    <div key={n} className="bg-white rounded p-1.5 text-center border border-pink-200">
                      <div className="h-2.5 bg-pink-300 rounded w-1/2 mx-auto mb-1" />
                      <div className="h-1.5 bg-pink-100 rounded w-full" />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
              <p className="text-[11px] font-bold text-muted uppercase tracking-wider">Gợi ý</p>
              <ul className="space-y-2.5">
                {[
                  "Tiểu sử: 2–3 đoạn ngắn, mỗi đoạn 2–4 câu",
                  "Viết theo ngôi thứ nhất (tôi, mình)",
                  "Kể câu chuyện: bắt đầu từ đâu, tại sao",
                  "Stats: chọn 3–4 con số ấn tượng nhất",
                  "Ví dụ: '200+ thiệp đã làm', '5 năm kinh nghiệm'",
                ].map((tip, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-muted leading-relaxed">
                    <span className="size-1.5 rounded-full bg-pink-400 mt-1.5 shrink-0" />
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
