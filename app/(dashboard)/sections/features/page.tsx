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
import { ChevronLeft, Save, Sparkles, Plus, Trash2, ArrowUp, ArrowDown, Type } from "lucide-react";

const featureSchema = z.object({
  order: z.number(),
  title: z.string().min(1, "Bắt buộc"),
  body:  z.string().min(1, "Bắt buộc"),
});
const schema = z.object({
  badge:         z.string(),
  headingMain:   z.string().min(1, "Bắt buộc"),
  headingItalic: z.string(),
  features:      z.array(featureSchema),
});
type FormValues = z.infer<typeof schema>;

export default function FeaturesEditor() {
  const { data, mutate } = useSWR<{ feature_grid: FormValues }>("/api/admin/sections/feature_grid", fetcher);
  const { toast } = useToast();

  const { register, handleSubmit, reset, control, formState: { errors, isSubmitting, isDirty } } =
    useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { features: [] } });

  const { fields, append, remove, move } = useFieldArray({ control, name: "features" });

  useEffect(() => {
    if (data?.feature_grid) {
      const d = data.feature_grid;
      reset({ ...d, features: [...d.features].sort((a, b) => a.order - b.order) });
    }
  }, [data, reset]);

  const onSubmit = async (values: FormValues) => {
    const payload = { ...values, features: values.features.map((f, i) => ({ ...f, order: i + 1 })) };
    try {
      await api.put("/api/admin/sections/feature_grid", payload);
      mutate();
      toast("Đã lưu Feature Grid");
    } catch { toast("Lưu thất bại", "error"); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link href="/sections" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink transition-colors mb-2">
            <ChevronLeft className="size-3.5" /> Landing Page
          </Link>
          <h1 className="text-xl font-bold text-ink tracking-tight">Feature Grid</h1>
          <p className="text-sm text-muted mt-0.5">Quy trình làm thiệp & điểm nổi bật của studio</p>
        </div>
        <Button form="features-form" type="submit" loading={isSubmitting} className="shrink-0 mt-7">
          <Save className="size-4" />
          {isDirty ? "Lưu thay đổi •" : "Lưu thay đổi"}
        </Button>
      </div>

      <form id="features-form" onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-5 items-start">

          <div className="space-y-5">
            {/* Section header */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <span className="size-9 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
                    <Type className="size-4.5 text-amber-600" />
                  </span>
                  <div>
                    <CardTitle>Tiêu đề section</CardTitle>
                    <CardDescription>Phần đầu của block features</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                <Input label="Badge" hint='Ví dụ: "✦ Quy trình làm thiệp"' {...register("badge")} />
                <div className="grid grid-cols-2 gap-4">
                  <Input label="Tiêu đề chính (đậm)" hint="4–7 từ" error={errors.headingMain?.message} {...register("headingMain")} />
                  <Input label="Tiêu đề italic" hint="Phụ đề hoặc tagline" {...register("headingItalic")} />
                </div>
              </CardContent>
            </Card>

            {/* Feature list */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="size-9 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
                      <Sparkles className="size-4.5 text-amber-600" />
                    </span>
                    <div>
                      <CardTitle>Danh sách features ({fields.length})</CardTitle>
                      <CardDescription>Kéo lên/xuống để sắp xếp thứ tự hiển thị</CardDescription>
                    </div>
                  </div>
                  <Button
                    type="button" variant="outline" size="sm"
                    onClick={() => append({ order: fields.length + 1, title: "", body: "" })}
                  >
                    <Plus className="size-3.5" /> Thêm feature
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {fields.length === 0 && (
                  <div className="py-8 text-center border-2 border-dashed border-slate-200 rounded-xl">
                    <Sparkles className="size-7 mx-auto text-slate-300 mb-2" />
                    <p className="text-sm text-muted">Chưa có feature nào. Nhấn "Thêm feature" để bắt đầu.</p>
                  </div>
                )}
                {fields.map((field, i) => (
                  <div key={field.id} className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50/40">
                    {/* Feature header */}
                    <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 bg-white">
                      <div className="flex items-center gap-2">
                        <span className="size-6 rounded-full bg-amber-100 text-amber-700 text-[11px] font-bold flex items-center justify-center">{i + 1}</span>
                        <span className="text-xs font-semibold text-muted">Feature #{i + 1}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button type="button" onClick={() => i > 0 && move(i, i - 1)} disabled={i === 0}
                          className="size-7 flex items-center justify-center rounded-lg hover:bg-slate-100 disabled:opacity-30 transition-colors">
                          <ArrowUp className="size-3.5 text-slate-500" />
                        </button>
                        <button type="button" onClick={() => i < fields.length - 1 && move(i, i + 1)} disabled={i === fields.length - 1}
                          className="size-7 flex items-center justify-center rounded-lg hover:bg-slate-100 disabled:opacity-30 transition-colors">
                          <ArrowDown className="size-3.5 text-slate-500" />
                        </button>
                        <button type="button" onClick={() => remove(i)}
                          className="size-7 flex items-center justify-center rounded-lg text-danger hover:bg-red-50 transition-colors">
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </div>
                    {/* Feature body */}
                    <div className="p-4 space-y-4">
                      <Input
                        label="Tiêu đề"
                        placeholder="Làm thủ công 100%"
                        {...register(`features.${i}.title`)}
                        error={(errors.features?.[i]?.title as { message?: string } | undefined)?.message}
                      />
                      <Textarea
                        label="Mô tả"
                        rows={3}
                        placeholder="Mỗi chiếc thiệp được làm bằng tay, tỉ mỉ từng chi tiết..."
                        {...register(`features.${i}.body`)}
                        error={(errors.features?.[i]?.body as { message?: string } | undefined)?.message}
                      />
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
                <span className="size-8 rounded-lg bg-amber-100 flex items-center justify-center">
                  <Sparkles className="size-4 text-amber-600" />
                </span>
                <p className="text-[13px] font-semibold text-ink">Feature Grid</p>
              </div>
              <p className="text-sm text-muted leading-relaxed">
                Hiển thị các điểm mạnh và quy trình làm việc của studio dưới dạng lưới cards.
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {[1, 2, 3, 4].map(n => (
                  <div key={n} className="rounded-lg bg-amber-50 border border-amber-100 p-2">
                    <div className="h-2 bg-amber-200 rounded w-1/2 mb-1.5" />
                    <div className="h-1.5 bg-amber-100 rounded w-full" />
                    <div className="h-1.5 bg-amber-100 rounded w-3/4 mt-1" />
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
              <p className="text-[11px] font-bold text-muted uppercase tracking-wider">Gợi ý</p>
              <ul className="space-y-2.5">
                {[
                  "3–6 feature là tối ưu cho UX",
                  "Tiêu đề ngắn: 3–5 từ, dùng động từ",
                  "Mô tả 1–2 câu, cụ thể & thực tế",
                  "Sắp xếp theo thứ tự quan trọng",
                  "Focus vào lợi ích cho khách hàng",
                ].map((tip, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-muted leading-relaxed">
                    <span className="size-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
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
