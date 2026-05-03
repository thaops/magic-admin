"use client";
import useSWR from "swr";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { fetcher, api } from "@/lib/api";
import { useToast } from "@/components/ui/toast";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { MediaPicker, type MediaFile } from "@/components/ui/media-picker";
import {
  ChevronLeft, Save, Plus, Trash2, Package, Tag, ListOrdered,
  Eye, ImagePlus, Images, Film, X, ArrowUp, ArrowDown, ImageIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ── Schema ────────────────────────────────────────────────────────────────────
const schema = z.object({
  name:            z.string().min(1, "Tên sản phẩm bắt buộc"),
  category:        z.string().min(1, "Danh mục bắt buộc"),
  gridSize:        z.enum(["sm", "md", "lg"]),
  description:     z.string().min(1, "Mô tả ngắn bắt buộc"),
  longDescription: z.string(),
  specs:           z.array(z.object({ label: z.string(), value: z.string(), order: z.number() })),
  tags:            z.string(),
  isVisible:       z.string(),
});
type FormValues = z.infer<typeof schema>;

const GRID_OPTIONS = [
  { value: "sm", label: "Nhỏ — 1 cột" },
  { value: "md", label: "Vừa — 2 cột" },
  { value: "lg", label: "Lớn — 3 cột" },
];

// ── Gallery item (client-side) ─────────────────────────────────────────────────
interface GalleryItem {
  key: string;
  mediaId: string;
  url: string;
  thumbnailUrl?: string;
  mimeType: string;
  alt: string;
}

const resolveUrl = (url: string) =>
  url.startsWith("http") ? url : `http://localhost:4000${url}`;

// ── Page ───────────────────────────────────────────────────────────────────────
export default function ProductEditor() {
  const { id }    = useParams<{ id: string }>();
  const router    = useRouter();
  const isNew     = id === "new";

  const { data, mutate } = useSWR<Record<string, unknown>>(
    isNew ? null : `/api/admin/products/${id}`,
    fetcher
  );
  const { toast } = useToast();

  // ── Media state ──────────────────────────────────────────────────────────────
  const [cover, setCover]               = useState<MediaFile | null>(null);
  const [gallery, setGallery]           = useState<GalleryItem[]>([]);
  const [coverPickerOpen, setCoverOpen] = useState(false);
  const [galleryPickerOpen, setGalleryOpen] = useState(false);

  // ── Form ─────────────────────────────────────────────────────────────────────
  const {
    register, handleSubmit, reset, control,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { gridSize: "sm", specs: [], tags: "", isVisible: "true" },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "specs" });

  useEffect(() => {
    if (!data) return;
    const d = data as Record<string, unknown>;

    reset({
      name:            (d.name as string) ?? "",
      category:        (d.category as string) ?? "",
      gridSize:        (d.gridSize as "sm" | "md" | "lg") ?? "sm",
      description:     (d.description as string) ?? "",
      longDescription: (d.longDescription as string) ?? "",
      specs:           (d.specs as FormValues["specs"]) ?? [],
      tags:            ((d.tags as string[]) ?? []).join(", "),
      isVisible:       String((d.isVisible as boolean) ?? true),
    });

    // Cover image
    const ci = d.coverImage as (MediaFile & { _id: string }) | null;
    setCover(ci ? { ...ci } : null);

    // Gallery
    const rawMedia = (d.media ?? []) as Array<{
      mediaId: MediaFile & { _id: string; type?: string };
      type: string;
      alt?: string;
    }>;
    setGallery(
      rawMedia.map((item, i) => {
        const m = item.mediaId;
        return {
          key:          m._id + "-" + i,
          mediaId:      m._id,
          url:          m.url,
          thumbnailUrl: m.thumbnailUrl,
          mimeType:     m.mimeType ?? (item.type === "video" ? "video/mp4" : "image/jpeg"),
          alt:          item.alt ?? "",
        };
      })
    );
  }, [data, reset]);

  // ── Submit ───────────────────────────────────────────────────────────────────
  const onSubmit = async (values: FormValues) => {
    const payload = {
      ...values,
      isVisible: values.isVisible === "true",
      tags:  values.tags.split(",").map(t => t.trim()).filter(Boolean),
      specs: values.specs.map((s, i) => ({ ...s, order: i + 1 })),
      coverImage: cover?._id ?? null,
      media: gallery.map((item, i) => ({
        mediaId: item.mediaId,
        type:    item.mimeType.startsWith("video/") ? "video" : "image",
        alt:     item.alt,
        order:   i + 1,
      })),
    };
    try {
      if (isNew) {
        const created = await api.post<{ _id: string }>("/api/admin/products", {
          ...payload, order: 99,
        });
        toast("Đã tạo sản phẩm");
        router.push(`/products/${created._id}`);
      } else {
        await api.put(`/api/admin/products/${id}`, payload);
        mutate();
        toast("Đã lưu sản phẩm");
      }
    } catch { toast("Lưu thất bại", "error"); }
  };

  // ── Gallery helpers ───────────────────────────────────────────────────────────
  const addToGallery = (items: MediaFile[]) => {
    setGallery(prev => [
      ...prev,
      ...items
        .filter(m => !prev.some(g => g.mediaId === m._id))
        .map((m, idx) => ({
          key:          m._id + "-" + Date.now() + idx,
          mediaId:      m._id,
          url:          m.url,
          thumbnailUrl: m.thumbnailUrl,
          mimeType:     m.mimeType,
          alt:          "",
        })),
    ]);
  };

  const removeFromGallery = (key: string) =>
    setGallery(prev => prev.filter(g => g.key !== key));

  const moveGallery = (from: number, to: number) => {
    setGallery(prev => {
      const arr = [...prev];
      const [item] = arr.splice(from, 1);
      arr.splice(to, 0, item);
      return arr;
    });
  };

  // ── Render ────────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link
            href="/products"
            className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink transition-colors mb-2"
          >
            <ChevronLeft className="size-3.5" /> Sản phẩm
          </Link>
          <h1 className="text-xl font-bold text-ink tracking-tight">
            {isNew ? "Thêm sản phẩm mới" : "Chỉnh sửa sản phẩm"}
          </h1>
          <p className="text-sm text-muted mt-0.5">
            {isNew ? "Điền thông tin để tạo sản phẩm mới" : "Cập nhật thông tin, ảnh và video sản phẩm"}
          </p>
        </div>
        <Button form="product-form" type="submit" loading={isSubmitting} className="shrink-0 mt-7">
          <Save className="size-4" />
          {isNew ? "Tạo sản phẩm" : (isDirty ? "Lưu thay đổi •" : "Lưu thay đổi")}
        </Button>
      </div>

      <form id="product-form" onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-5 items-start">

          {/* ── Left column ──────────────────────────────────────────────────── */}
          <div className="space-y-5">

            {/* Basic info */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <span className="size-9 rounded-xl bg-blue-100 flex items-center justify-center shrink-0">
                    <Package className="size-[18px] text-blue-600" />
                  </span>
                  <div>
                    <CardTitle>Thông tin cơ bản</CardTitle>
                    <CardDescription>Tên, danh mục và mô tả sản phẩm</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  label="Tên sản phẩm"
                  hint="Tên đầy đủ hiển thị trên card và modal"
                  error={errors.name?.message}
                  {...register("name")}
                />
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Danh mục"
                    hint='Ví dụ: "Butterfly", "Wedding"'
                    error={errors.category?.message}
                    {...register("category")}
                  />
                  <Select
                    label="Kích thước ô lưới"
                    options={GRID_OPTIONS}
                    {...register("gridSize")}
                  />
                </div>
                <Textarea
                  label="Mô tả ngắn"
                  hint="Hiển thị dưới tên trên card — 1 câu, tối đa 100 ký tự"
                  rows={2}
                  error={errors.description?.message}
                  {...register("description")}
                />
                <Textarea
                  label="Mô tả dài"
                  hint="Hiển thị trong popup khi khách click vào sản phẩm"
                  rows={5}
                  {...register("longDescription")}
                />
              </CardContent>
            </Card>

            {/* Cover Image */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="size-9 rounded-xl bg-pink-100 flex items-center justify-center shrink-0">
                      <ImagePlus className="size-[18px] text-pink-600" />
                    </span>
                    <div>
                      <CardTitle>Ảnh bìa</CardTitle>
                      <CardDescription>Hiển thị trên card trong lưới sản phẩm</CardDescription>
                    </div>
                  </div>
                  <Button type="button" variant="outline" size="sm" onClick={() => setCoverOpen(true)}>
                    <ImagePlus className="size-3.5" />
                    {cover ? "Đổi ảnh" : "Chọn ảnh"}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {cover ? (
                  <div className="relative group w-full aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                    <img
                      src={resolveUrl(cover.url)}
                      alt={cover.alt ?? cover.filename}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => setCoverOpen(true)}
                        className="px-3 h-8 rounded-lg bg-white text-[12px] font-semibold text-ink hover:bg-slate-50 transition-colors"
                      >
                        Đổi ảnh
                      </button>
                      <button
                        type="button"
                        onClick={() => setCover(null)}
                        className="size-8 rounded-lg bg-white flex items-center justify-center text-danger hover:bg-red-50 transition-colors"
                      >
                        <X className="size-4" />
                      </button>
                    </div>
                    <div className="absolute top-2 right-2 bg-black/50 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-md backdrop-blur-sm">
                      Ảnh bìa
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setCoverOpen(true)}
                    className="w-full aspect-[4/3] rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 hover:border-pink-300 hover:bg-pink-50/50 transition-all flex flex-col items-center justify-center gap-3 group"
                  >
                    <div className="size-12 rounded-xl bg-slate-100 group-hover:bg-pink-100 flex items-center justify-center transition-colors">
                      <ImageIcon className="size-6 text-slate-400 group-hover:text-pink-500 transition-colors" />
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-semibold text-muted group-hover:text-pink-600 transition-colors">Chọn ảnh bìa</p>
                      <p className="text-xs text-slate-400 mt-0.5">Từ thư viện ảnh đã upload</p>
                    </div>
                  </button>
                )}
              </CardContent>
            </Card>

            {/* Gallery */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="size-9 rounded-xl bg-violet-100 flex items-center justify-center shrink-0">
                      <Images className="size-[18px] text-violet-600" />
                    </span>
                    <div>
                      <CardTitle>Gallery ảnh & video ({gallery.length})</CardTitle>
                      <CardDescription>Hiển thị trong popup khi khách click vào sản phẩm</CardDescription>
                    </div>
                  </div>
                  <Button type="button" variant="outline" size="sm" onClick={() => setGalleryOpen(true)}>
                    <Plus className="size-3.5" /> Thêm
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {gallery.length === 0 ? (
                  <button
                    type="button"
                    onClick={() => setGalleryOpen(true)}
                    className="w-full py-10 rounded-xl border-2 border-dashed border-slate-200 hover:border-violet-300 hover:bg-violet-50/40 transition-all flex flex-col items-center justify-center gap-3 group"
                  >
                    <div className="size-12 rounded-xl bg-slate-100 group-hover:bg-violet-100 flex items-center justify-center transition-colors">
                      <Images className="size-6 text-slate-400 group-hover:text-violet-500 transition-colors" />
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-semibold text-muted group-hover:text-violet-600 transition-colors">Thêm ảnh / video vào gallery</p>
                      <p className="text-xs text-slate-400 mt-0.5">Chọn nhiều file cùng lúc từ thư viện</p>
                    </div>
                  </button>
                ) : (
                  <div className="space-y-2">
                    {gallery.map((item, i) => {
                      const isVideo = item.mimeType.startsWith("video/");
                      return (
                        <div
                          key={item.key}
                          className="group flex items-center gap-3 p-2 rounded-xl border border-slate-200 bg-slate-50/80 hover:bg-white hover:border-slate-300 hover:shadow-sm transition-all"
                        >
                          {/* Thumbnail */}
                          <div className="size-14 rounded-lg overflow-hidden shrink-0 bg-slate-200 relative">
                            {isVideo ? (
                              <>
                                {item.thumbnailUrl
                                  ? <img src={resolveUrl(item.thumbnailUrl)} alt="" className="w-full h-full object-cover opacity-70" />
                                  : <div className="w-full h-full bg-slate-700 flex items-center justify-center"><Film className="size-5 text-white" /></div>
                                }
                                <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                                  <Film className="size-4 text-white drop-shadow" />
                                </div>
                              </>
                            ) : (
                              <img src={resolveUrl(item.url)} alt={item.alt || ""} className="w-full h-full object-cover" />
                            )}
                          </div>

                          {/* Info + alt */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 mb-1.5">
                              <span className={cn(
                                "inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded",
                                isVideo ? "bg-violet-100 text-violet-600" : "bg-blue-100 text-blue-600"
                              )}>
                                {isVideo ? <Film className="size-2.5" /> : <ImageIcon className="size-2.5" />}
                                {isVideo ? "Video" : "Ảnh"}
                              </span>
                              <span className="text-[10px] text-slate-400">#{i + 1}</span>
                            </div>
                            <input
                              type="text"
                              value={item.alt}
                              onChange={e => setGallery(prev =>
                                prev.map(g => g.key === item.key ? { ...g, alt: e.target.value } : g)
                              )}
                              placeholder="Alt text (mô tả ảnh)"
                              className="w-full h-7 rounded-md border border-slate-200 bg-white px-2 text-xs text-ink placeholder:text-slate-400 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-colors"
                            />
                          </div>

                          {/* Order controls */}
                          <div className="flex flex-col gap-0.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => i > 0 && moveGallery(i, i - 1)}
                              disabled={i === 0}
                              className="size-6 rounded flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-200 disabled:opacity-25 transition-all"
                            >
                              <ArrowUp className="size-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => i < gallery.length - 1 && moveGallery(i, i + 1)}
                              disabled={i === gallery.length - 1}
                              className="size-6 rounded flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-200 disabled:opacity-25 transition-all"
                            >
                              <ArrowDown className="size-3" />
                            </button>
                          </div>

                          {/* Delete */}
                          <button
                            type="button"
                            onClick={() => removeFromGallery(item.key)}
                            className="size-8 rounded-lg flex items-center justify-center text-danger hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all shrink-0"
                          >
                            <X className="size-4" />
                          </button>
                        </div>
                      );
                    })}

                    <button
                      type="button"
                      onClick={() => setGalleryOpen(true)}
                      className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl border-2 border-dashed border-slate-200 text-[12px] font-semibold text-muted hover:border-violet-300 hover:text-violet-600 hover:bg-violet-50/40 transition-all"
                    >
                      <Plus className="size-3.5" /> Thêm ảnh / video
                    </button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Tags */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <span className="size-9 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
                    <Tag className="size-[18px] text-amber-600" />
                  </span>
                  <div>
                    <CardTitle>Tags</CardTitle>
                    <CardDescription>Phân loại và lọc sản phẩm</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Input
                  label="Tags"
                  hint='Phân cách bằng dấu phẩy. Ví dụ: "bướm, sưu tầm, popup"'
                  placeholder="bướm, wedding, popup, handmade"
                  {...register("tags")}
                />
              </CardContent>
            </Card>

            {/* Specs */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="size-9 rounded-xl bg-green-100 flex items-center justify-center shrink-0">
                      <ListOrdered className="size-[18px] text-green-600" />
                    </span>
                    <div>
                      <CardTitle>Thông số kỹ thuật ({fields.length})</CardTitle>
                      <CardDescription>Vật liệu, kích thước, kỹ thuật...</CardDescription>
                    </div>
                  </div>
                  <Button
                    type="button" variant="outline" size="sm"
                    onClick={() => append({ label: "", value: "", order: fields.length + 1 })}
                  >
                    <Plus className="size-3.5" /> Thêm dòng
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {fields.length === 0 ? (
                  <div className="py-8 text-center border-2 border-dashed border-slate-200 rounded-xl">
                    <p className="text-sm text-muted">Chưa có thông số. Ví dụ: Chất liệu → Giấy Gmund 300gsm.</p>
                  </div>
                ) : (
                  <>
                    <div className="flex gap-3 px-1">
                      <p className="text-[10px] font-bold text-muted uppercase tracking-widest w-40">Tên thông số</p>
                      <p className="text-[10px] font-bold text-muted uppercase tracking-widest flex-1">Giá trị</p>
                      <div className="w-10" />
                    </div>
                    {fields.map((field, i) => (
                      <div key={field.id} className="flex gap-3 items-center">
                        <Input placeholder="Chất liệu" {...register(`specs.${i}.label`)} className="w-40" />
                        <Input placeholder="Giấy Gmund 300gsm" {...register(`specs.${i}.value`)} className="flex-1" />
                        <button
                          type="button"
                          onClick={() => remove(i)}
                          className="size-10 flex items-center justify-center rounded-lg text-danger hover:bg-red-50 transition-colors shrink-0"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    ))}
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          {/* ── Sidebar ───────────────────────────────────────────────────────── */}
          <div className="space-y-4">

            {/* Visibility */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2.5">
                  <Eye className="size-4 text-muted" />
                  <CardTitle>Hiển thị</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <select
                  className="w-full h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-ink focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/10 transition-colors cursor-pointer"
                  {...register("isVisible")}
                >
                  <option value="true">✓ Hiển thị công khai</option>
                  <option value="false">✗ Ẩn khỏi trang</option>
                </select>
                <p className="text-xs text-muted mt-2">Ẩn/hiện không ảnh hưởng đến dữ liệu</p>
              </CardContent>
            </Card>

            {/* Grid size preview */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3 shadow-sm">
              <p className="text-[13px] font-semibold text-ink">Kích thước lưới</p>
              <div className="space-y-2">
                {[
                  { v: "sm", label: "Nhỏ — 1/3",  pct: "33%",  color: "bg-slate-300" },
                  { v: "md", label: "Vừa — 1/2",  pct: "50%",  color: "bg-blue-300" },
                  { v: "lg", label: "Lớn — 2/3",  pct: "66%",  color: "bg-violet-400" },
                ].map(opt => (
                  <div key={opt.v} className="flex items-center gap-2.5">
                    <div className="flex-1 h-5 bg-slate-100 rounded-lg overflow-hidden">
                      <div
                        className={cn("h-full rounded-lg transition-all duration-300", opt.color)}
                        style={{ width: opt.pct }}
                      />
                    </div>
                    <span className="text-[10px] text-muted font-medium w-16 shrink-0">{opt.label}</span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted leading-relaxed">Sản phẩm lớn chiếm nhiều cột hơn trong lưới masonry</p>
            </div>

            {/* Media summary — only when editing */}
            {!isNew && (
              <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3 shadow-sm">
                <p className="text-[13px] font-semibold text-ink">Media</p>
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-blue-50 rounded-xl p-3 text-center border border-blue-100">
                    <p className="text-2xl font-bold text-blue-600">
                      {gallery.filter(g => !g.mimeType.startsWith("video/")).length + (cover ? 1 : 0)}
                    </p>
                    <p className="text-[10px] text-blue-500 font-medium mt-0.5">Ảnh</p>
                  </div>
                  <div className="bg-violet-50 rounded-xl p-3 text-center border border-violet-100">
                    <p className="text-2xl font-bold text-violet-600">
                      {gallery.filter(g => g.mimeType.startsWith("video/")).length}
                    </p>
                    <p className="text-[10px] text-violet-500 font-medium mt-0.5">Video</p>
                  </div>
                </div>
              </div>
            )}

            {/* Tips */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3 shadow-sm">
              <p className="text-[11px] font-bold text-muted uppercase tracking-wider">Gợi ý</p>
              <ul className="space-y-2.5">
                {[
                  "Ảnh bìa: tỷ lệ 4:3 hoặc vuông cho đẹp nhất",
                  "Gallery: thêm nhiều góc độ & chi tiết",
                  "Video demo mở sản phẩm rất ấn tượng",
                  "Mô tả ngắn: tối đa 100 ký tự, 1 câu",
                  "Tags giúp lọc và tìm kiếm sản phẩm",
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
      </form>

      {/* ── Media pickers ────────────────────────────────────────────────────── */}
      <MediaPicker
        open={coverPickerOpen}
        onClose={() => setCoverOpen(false)}
        title="Chọn ảnh bìa"
        accept="image"
        multiple={false}
        onSelect={([item]) => { if (item) setCover(item); }}
      />
      <MediaPicker
        open={galleryPickerOpen}
        onClose={() => setGalleryOpen(false)}
        title="Thêm ảnh / video vào gallery"
        accept="all"
        multiple={true}
        onSelect={addToGallery}
      />
    </div>
  );
}
