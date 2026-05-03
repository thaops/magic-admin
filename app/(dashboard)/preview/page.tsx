"use client";
import { useState, useRef, useEffect } from "react";
import useSWR from "swr";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { fetcher, api } from "@/lib/api";
import { useToast } from "@/components/ui/toast";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { MediaPicker, type MediaFile } from "@/components/ui/media-picker";
import {
  RefreshCw, Plus, Trash2, ArrowUp, ArrowDown,
  Monitor, Sparkles, Star, Package, BookOpen, User, Mail, PanelRight, PanelRightClose,
  Layers, X, ImagePlus, Images, ImageIcon, Film, ChevronDown, ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

const SHOWCASE_URL = process.env.NEXT_PUBLIC_SHOWCASE_URL ?? "http://localhost:5173";

// ── Section metadata ──────────────────────────────────────────────────────────
type SectionKey = "hero" | "feature_grid" | "product_collection" | "about" | "story" | "cta";

const SECTIONS: { key: SectionKey; label: string; icon: React.ElementType; color: string }[] = [
  { key: "hero",               label: "Hero",        icon: Star,      color: "text-violet-500 bg-violet-50" },
  { key: "feature_grid",       label: "Tính năng",   icon: Sparkles,  color: "text-amber-500 bg-amber-50" },
  { key: "product_collection", label: "Bộ sưu tập",  icon: Package,   color: "text-blue-500 bg-blue-50" },
  { key: "about",              label: "Về chúng tôi", icon: User,      color: "text-pink-500 bg-pink-50" },
  { key: "story",              label: "Câu chuyện",  icon: BookOpen,  color: "text-green-500 bg-green-50" },
  { key: "cta",                label: "CTA",         icon: Mail,      color: "text-orange-500 bg-orange-50" },
];

// ── Shared sub-components ─────────────────────────────────────────────────────
function FieldGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2.5">
      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{label}</p>
      {children}
    </div>
  );
}

function Divider() {
  return <div className="border-t border-slate-100" />;
}

// ── Hero form ─────────────────────────────────────────────────────────────────
const heroSchema = z.object({
  badge:        z.string().optional(),
  headingMain:  z.string().min(1, "Bắt buộc"),
  headingItalic:z.string().optional(),
  description:  z.string().optional(),
  primaryCta:   z.object({ label: z.string(), href: z.string() }),
  secondaryCta: z.object({ label: z.string(), href: z.string() }),
});
type HeroValues = z.infer<typeof heroSchema>;

function HeroForm({ onSaved }: { onSaved: () => void }) {
  const { toast } = useToast();
  const { data, mutate } = useSWR<{ hero: HeroValues }>("/api/admin/sections/hero", fetcher);
  const { register, handleSubmit, reset, formState: { isDirty, isSubmitting } } = useForm<HeroValues>({
    resolver: zodResolver(heroSchema),
    defaultValues: { badge: "", headingMain: "", headingItalic: "", description: "", primaryCta: { label: "", href: "" }, secondaryCta: { label: "", href: "" } },
  });

  useEffect(() => { if (data?.hero) reset(data.hero); }, [data, reset]);

  const onSubmit = async (values: HeroValues) => {
    try {
      await api.put("/api/admin/sections/hero", values);
      await mutate();
      toast("Đã lưu Hero section");
      onSaved();
    } catch { toast("Lỗi khi lưu", "error"); }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <FieldGroup label="Tiêu đề">
          <Input placeholder="Badge (vd: Handmade)" {...register("badge")} />
          <Input placeholder="Heading chính *" {...register("headingMain")} />
          <Input placeholder="Heading in nghiêng" {...register("headingItalic")} />
          <Textarea placeholder="Mô tả ngắn" rows={3} {...register("description")} />
        </FieldGroup>
        <Divider />
        <FieldGroup label="Nút chính">
          <Input placeholder="Label (vd: Khám phá ngay)" {...register("primaryCta.label")} />
          <Input placeholder="Link" {...register("primaryCta.href")} />
        </FieldGroup>
        <Divider />
        <FieldGroup label="Nút phụ">
          <Input placeholder="Label" {...register("secondaryCta.label")} />
          <Input placeholder="Link" {...register("secondaryCta.href")} />
        </FieldGroup>
      </div>
      <SaveBar isDirty={isDirty} isSubmitting={isSubmitting} onReset={() => data?.hero && reset(data.hero)} />
    </form>
  );
}

// ── Features form ─────────────────────────────────────────────────────────────
const featuresSchema = z.object({
  badge:        z.string().optional(),
  headingMain:  z.string().min(1, "Bắt buộc"),
  headingItalic:z.string().optional(),
  features:     z.array(z.object({ order: z.number(), title: z.string().min(1), body: z.string().min(1) })),
});
type FeaturesValues = z.infer<typeof featuresSchema>;

function FeaturesForm({ onSaved }: { onSaved: () => void }) {
  const { toast } = useToast();
  const { data, mutate } = useSWR<{ feature_grid: FeaturesValues }>("/api/admin/sections/feature_grid", fetcher);
  const { register, handleSubmit, reset, control, formState: { isDirty, isSubmitting } } = useForm<FeaturesValues>({
    resolver: zodResolver(featuresSchema),
    defaultValues: { badge: "", headingMain: "", headingItalic: "", features: [] },
  });
  const { fields, append, remove, move } = useFieldArray({ control, name: "features" });

  useEffect(() => { if (data?.feature_grid) reset(data.feature_grid); }, [data, reset]);

  const onSubmit = async (values: FeaturesValues) => {
    const payload = { ...values, features: values.features.map((f, i) => ({ ...f, order: i + 1 })) };
    try {
      await api.put("/api/admin/sections/feature_grid", payload);
      await mutate();
      toast("Đã lưu Tính năng");
      onSaved();
    } catch { toast("Lỗi khi lưu", "error"); }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <FieldGroup label="Tiêu đề">
          <Input placeholder="Badge" {...register("badge")} />
          <Input placeholder="Heading chính *" {...register("headingMain")} />
          <Input placeholder="Heading in nghiêng" {...register("headingItalic")} />
        </FieldGroup>
        <Divider />
        <FieldGroup label={`Tính năng (${fields.length})`}>
          <div className="space-y-3">
            {fields.map((f, i) => (
              <div key={f.id} className="bg-slate-50 rounded-xl p-3 space-y-2 border border-slate-200">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-bold text-slate-400">#{i + 1}</span>
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => i > 0 && move(i, i - 1)} className="size-6 rounded flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-white transition-colors"><ArrowUp className="size-3" /></button>
                    <button type="button" onClick={() => i < fields.length - 1 && move(i, i + 1)} className="size-6 rounded flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-white transition-colors"><ArrowDown className="size-3" /></button>
                    <button type="button" onClick={() => remove(i)} className="size-6 rounded flex items-center justify-center text-danger hover:bg-white transition-colors"><Trash2 className="size-3" /></button>
                  </div>
                </div>
                <Input placeholder="Tiêu đề tính năng" {...register(`features.${i}.title`)} />
                <Textarea placeholder="Mô tả" rows={2} {...register(`features.${i}.body`)} />
              </div>
            ))}
            <button
              type="button"
              onClick={() => append({ order: fields.length + 1, title: "", body: "" })}
              className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl border-2 border-dashed border-slate-200 text-[12px] font-semibold text-muted hover:border-primary hover:text-primary transition-colors"
            >
              <Plus className="size-3.5" /> Thêm tính năng
            </button>
          </div>
        </FieldGroup>
      </div>
      <SaveBar isDirty={isDirty} isSubmitting={isSubmitting} onReset={() => data?.feature_grid && reset(data.feature_grid)} />
    </form>
  );
}

// ── Collection form ───────────────────────────────────────────────────────────
const collectionSchema = z.object({
  badge:        z.string().optional(),
  headingMain:  z.string().min(1, "Bắt buộc"),
  headingItalic:z.string().optional(),
  description:  z.string().optional(),
});
type CollectionValues = z.infer<typeof collectionSchema>;

function CollectionForm({ onSaved }: { onSaved: () => void }) {
  const { toast } = useToast();
  const { data, mutate } = useSWR<{ product_collection: CollectionValues }>("/api/admin/sections/product_collection", fetcher);
  const { register, handleSubmit, reset, formState: { isDirty, isSubmitting } } = useForm<CollectionValues>({
    resolver: zodResolver(collectionSchema),
    defaultValues: { badge: "", headingMain: "", headingItalic: "", description: "" },
  });

  useEffect(() => { if (data?.product_collection) reset(data.product_collection); }, [data, reset]);

  const onSubmit = async (values: CollectionValues) => {
    try {
      await api.put("/api/admin/sections/product_collection", values);
      await mutate();
      toast("Đã lưu Bộ sưu tập");
      onSaved();
    } catch { toast("Lỗi khi lưu", "error"); }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <FieldGroup label="Tiêu đề">
          <Input placeholder="Badge" {...register("badge")} />
          <Input placeholder="Heading chính *" {...register("headingMain")} />
          <Input placeholder="Heading in nghiêng" {...register("headingItalic")} />
          <Textarea placeholder="Mô tả" rows={3} {...register("description")} />
        </FieldGroup>
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-[11px] text-blue-600 leading-relaxed">
          Sản phẩm được quản lý riêng tại trang <strong>Sản phẩm</strong>.
        </div>
      </div>
      <SaveBar isDirty={isDirty} isSubmitting={isSubmitting} onReset={() => data?.product_collection && reset(data.product_collection)} />
    </form>
  );
}

// ── About form ────────────────────────────────────────────────────────────────
const aboutSchema = z.object({
  badge:        z.string().optional(),
  headingMain:  z.string().min(1, "Bắt buộc"),
  headingItalic:z.string().optional(),
  bio:          z.array(z.object({ text: z.string() })),
  stats:        z.array(z.object({ value: z.string().min(1), label: z.string().min(1), order: z.number() })),
});
type AboutValues = z.infer<typeof aboutSchema>;

// Raw API shape has bio as string[], we convert for useFieldArray
interface AboutApiData {
  badge?: string; headingMain: string; headingItalic?: string;
  bio: string[];
  stats: { value: string; label: string; order: number }[];
}

function AboutForm({ onSaved }: { onSaved: () => void }) {
  const { toast } = useToast();
  const { data, mutate } = useSWR<{ about: AboutApiData }>("/api/admin/sections/about", fetcher);
  const { register, handleSubmit, reset, control, formState: { isDirty, isSubmitting } } = useForm<AboutValues>({
    resolver: zodResolver(aboutSchema),
    defaultValues: { badge: "", headingMain: "", headingItalic: "", bio: [{ text: "" }], stats: [] },
  });
  const { fields: bioFields, append: addBio, remove: removeBio } = useFieldArray({ control, name: "bio" });
  const { fields: statFields, append: addStat, remove: removeStat } = useFieldArray({ control, name: "stats" });

  useEffect(() => {
    if (data?.about) reset({
      ...data.about,
      bio: (data.about.bio ?? [""]).map(t => ({ text: t })),
    });
  }, [data, reset]);

  const onSubmit = async (values: AboutValues) => {
    const payload = {
      ...values,
      bio:   values.bio.map(b => b.text),
      stats: values.stats.map((s, i) => ({ ...s, order: i + 1 })),
    };
    try {
      await api.put("/api/admin/sections/about", payload);
      await mutate();
      toast("Đã lưu Về chúng tôi");
      onSaved();
    } catch { toast("Lỗi khi lưu", "error"); }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <FieldGroup label="Tiêu đề">
          <Input placeholder="Badge" {...register("badge")} />
          <Input placeholder="Heading chính *" {...register("headingMain")} />
          <Input placeholder="Heading in nghiêng" {...register("headingItalic")} />
        </FieldGroup>
        <Divider />
        <FieldGroup label={`Bio (${bioFields.length} đoạn)`}>
          <div className="space-y-2">
            {bioFields.map((f, i) => (
              <div key={f.id} className="flex gap-1.5">
                <Textarea placeholder={`Đoạn ${i + 1}`} rows={2} {...register(`bio.${i}.text`)} className="flex-1" />
                <button type="button" onClick={() => removeBio(i)} className="size-7 mt-1 rounded flex items-center justify-center text-danger hover:bg-slate-100 shrink-0"><Trash2 className="size-3" /></button>
              </div>
            ))}
            <button type="button" onClick={() => addBio({ text: "" })} className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl border-2 border-dashed border-slate-200 text-[12px] font-semibold text-muted hover:border-primary hover:text-primary transition-colors">
              <Plus className="size-3.5" /> Thêm đoạn
            </button>
          </div>
        </FieldGroup>
        <Divider />
        <FieldGroup label={`Thống kê (${statFields.length})`}>
          <div className="space-y-2">
            {statFields.map((f, i) => (
              <div key={f.id} className="flex gap-1.5 items-start">
                <Input placeholder="Giá trị (vd: 500+)" {...register(`stats.${i}.value`)} className="w-24 shrink-0" />
                <Input placeholder="Nhãn" {...register(`stats.${i}.label`)} className="flex-1" />
                <button type="button" onClick={() => removeStat(i)} className="size-7 mt-1.5 rounded flex items-center justify-center text-danger hover:bg-slate-100 shrink-0"><Trash2 className="size-3" /></button>
              </div>
            ))}
            <button type="button" onClick={() => addStat({ value: "", label: "", order: statFields.length + 1 })} className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl border-2 border-dashed border-slate-200 text-[12px] font-semibold text-muted hover:border-primary hover:text-primary transition-colors">
              <Plus className="size-3.5" /> Thêm số liệu
            </button>
          </div>
        </FieldGroup>
      </div>
      <SaveBar isDirty={isDirty} isSubmitting={isSubmitting} onReset={() => data?.about && reset({ ...data.about, bio: (data.about.bio ?? [""]).map(t => ({ text: t })) })} />
    </form>
  );
}

// ── Story form ────────────────────────────────────────────────────────────────
const storySchema = z.object({
  badge:        z.string().optional(),
  headingMain:  z.string().min(1, "Bắt buộc"),
  headingItalic:z.string().optional(),
  body:         z.string().optional(),
});
type StoryValues = z.infer<typeof storySchema>;

function StoryForm({ onSaved }: { onSaved: () => void }) {
  const { toast } = useToast();
  const { data, mutate } = useSWR<{ story: StoryValues }>("/api/admin/sections/story", fetcher);
  const { register, handleSubmit, reset, formState: { isDirty, isSubmitting } } = useForm<StoryValues>({
    resolver: zodResolver(storySchema),
    defaultValues: { badge: "", headingMain: "", headingItalic: "", body: "" },
  });

  useEffect(() => { if (data?.story) reset(data.story); }, [data, reset]);

  const onSubmit = async (values: StoryValues) => {
    try {
      await api.put("/api/admin/sections/story", values);
      await mutate();
      toast("Đã lưu Câu chuyện");
      onSaved();
    } catch { toast("Lỗi khi lưu", "error"); }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <FieldGroup label="Tiêu đề">
          <Input placeholder="Badge" {...register("badge")} />
          <Input placeholder="Heading chính *" {...register("headingMain")} />
          <Input placeholder="Heading in nghiêng" {...register("headingItalic")} />
        </FieldGroup>
        <Divider />
        <FieldGroup label="Nội dung câu chuyện">
          <Textarea placeholder="Viết câu chuyện của bạn..." rows={10} {...register("body")} />
        </FieldGroup>
      </div>
      <SaveBar isDirty={isDirty} isSubmitting={isSubmitting} onReset={() => data?.story && reset(data.story)} />
    </form>
  );
}

// ── CTA form ──────────────────────────────────────────────────────────────────
const ctaSchema = z.object({
  badge:           z.string().optional(),
  headingMain:     z.string().min(1, "Bắt buộc"),
  headingItalic:   z.string().optional(),
  description:     z.string().optional(),
  emailButton:     z.object({ label: z.string(), href: z.string() }),
  messengerButton: z.object({ label: z.string(), href: z.string() }),
  mobileCta:       z.object({ label: z.string(), href: z.string() }),
});
type CTAValues = z.infer<typeof ctaSchema>;

function CTAForm({ onSaved }: { onSaved: () => void }) {
  const { toast } = useToast();
  const { data, mutate } = useSWR<{ cta: CTAValues }>("/api/admin/sections/cta", fetcher);
  const { register, handleSubmit, reset, formState: { isDirty, isSubmitting } } = useForm<CTAValues>({
    resolver: zodResolver(ctaSchema),
    defaultValues: { badge: "", headingMain: "", headingItalic: "", description: "", emailButton: { label: "", href: "" }, messengerButton: { label: "", href: "" }, mobileCta: { label: "", href: "" } },
  });

  useEffect(() => { if (data?.cta) reset(data.cta); }, [data, reset]);

  const onSubmit = async (values: CTAValues) => {
    try {
      await api.put("/api/admin/sections/cta", values);
      await mutate();
      toast("Đã lưu CTA");
      onSaved();
    } catch { toast("Lỗi khi lưu", "error"); }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <FieldGroup label="Tiêu đề">
          <Input placeholder="Badge" {...register("badge")} />
          <Input placeholder="Heading chính *" {...register("headingMain")} />
          <Input placeholder="Heading in nghiêng" {...register("headingItalic")} />
          <Textarea placeholder="Mô tả" rows={2} {...register("description")} />
        </FieldGroup>
        <Divider />
        <FieldGroup label="Nút Email">
          <Input placeholder="Label" {...register("emailButton.label")} />
          <Input placeholder="mailto: hoặc link" {...register("emailButton.href")} />
        </FieldGroup>
        <Divider />
        <FieldGroup label="Nút Messenger">
          <Input placeholder="Label" {...register("messengerButton.label")} />
          <Input placeholder="Link Messenger" {...register("messengerButton.href")} />
        </FieldGroup>
        <Divider />
        <FieldGroup label="Nút Mobile CTA">
          <Input placeholder="Label" {...register("mobileCta.label")} />
          <Input placeholder="Link" {...register("mobileCta.href")} />
        </FieldGroup>
      </div>
      <SaveBar isDirty={isDirty} isSubmitting={isSubmitting} onReset={() => data?.cta && reset(data.cta)} />
    </form>
  );
}

// ── Save bar ──────────────────────────────────────────────────────────────────
function SaveBar({ isDirty, isSubmitting, onReset }: { isDirty: boolean; isSubmitting: boolean; onReset: () => void }) {
  return (
    <div className="shrink-0 border-t border-slate-100 px-4 py-3 flex items-center gap-2 bg-white">
      <Button type="submit" loading={isSubmitting} className="flex-1 h-9 text-sm">
        {isDirty ? "Lưu thay đổi •" : "Lưu thay đổi"}
      </Button>
      {isDirty && (
        <button
          type="button"
          onClick={onReset}
          className="h-9 px-3 rounded-lg border border-slate-200 text-[13px] text-muted hover:bg-slate-50 hover:text-ink transition-colors"
        >
          Huỷ
        </button>
      )}
    </div>
  );
}

// ── Form router ───────────────────────────────────────────────────────────────
function SectionForm({ section, onSaved }: { section: SectionKey; onSaved: () => void }) {
  switch (section) {
    case "hero":               return <HeroForm onSaved={onSaved} />;
    case "feature_grid":       return <FeaturesForm onSaved={onSaved} />;
    case "product_collection": return <CollectionForm onSaved={onSaved} />;
    case "about":              return <AboutForm onSaved={onSaved} />;
    case "story":              return <StoryForm onSaved={onSaved} />;
    case "cta":                return <CTAForm onSaved={onSaved} />;
  }
}

// ── Products panel ────────────────────────────────────────────────────────────
interface ProductItem {
  _id: string;
  name: string;
  category: string;
  coverImage: (MediaFile & { _id: string }) | null;
  media: Array<{ mediaId: MediaFile & { _id: string; type?: string }; type: string; alt?: string }>;
}

interface GalleryEntry {
  key: string;
  mediaId: string;
  url: string;
  thumbnailUrl?: string;
  mimeType: string;
  alt: string;
}

const resolveUrl = (url: string) =>
  url.startsWith("http") ? url : `http://localhost:4000${url}`;

function ProductsPanel({ onSaved }: { onSaved: () => void }) {
  const { toast } = useToast();
  const { data: products, mutate } = useSWR<ProductItem[]>("/api/admin/products", fetcher);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [coverByProduct, setCoverByProduct] = useState<Record<string, MediaFile | null>>({});
  const [galleryByProduct, setGalleryByProduct] = useState<Record<string, GalleryEntry[]>>({});
  const [coverPickerFor, setCoverPickerFor]   = useState<string | null>(null);
  const [galleryPickerFor, setGalleryPickerFor] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);

  // Initialise local state when a product is expanded
  const expand = (p: ProductItem) => {
    if (expanded === p._id) { setExpanded(null); return; }
    setExpanded(p._id);
    if (!coverByProduct[p._id]) {
      setCoverByProduct(prev => ({ ...prev, [p._id]: p.coverImage ?? null }));
    }
    if (!galleryByProduct[p._id]) {
      setGalleryByProduct(prev => ({
        ...prev,
        [p._id]: (p.media ?? []).map((item, i) => {
          const m = item.mediaId;
          return {
            key: m._id + "-" + i,
            mediaId: m._id,
            url: m.url,
            thumbnailUrl: m.thumbnailUrl,
            mimeType: m.mimeType ?? (item.type === "video" ? "video/mp4" : "image/jpeg"),
            alt: item.alt ?? "",
          };
        }),
      }));
    }
  };

  const saveMedia = async (productId: string) => {
    setSaving(productId);
    const cover   = coverByProduct[productId];
    const gallery = galleryByProduct[productId] ?? [];
    try {
      await api.patch(`/api/admin/products/${productId}/media`, {
        coverImage: cover?._id ?? null,
        media: gallery.map((g, i) => ({
          mediaId: g.mediaId,
          type:    g.mimeType.startsWith("video/") ? "video" : "image",
          alt:     g.alt,
          order:   i + 1,
        })),
      });
      await mutate();
      toast("Đã lưu media sản phẩm");
      onSaved();
    } catch { toast("Lưu thất bại", "error"); }
    setSaving(null);
  };

  const addToGallery = (productId: string, items: MediaFile[]) => {
    setGalleryByProduct(prev => {
      const cur = prev[productId] ?? [];
      return {
        ...prev,
        [productId]: [
          ...cur,
          ...items
            .filter(m => !cur.some(g => g.mediaId === m._id))
            .map((m, idx) => ({
              key: m._id + "-" + Date.now() + idx,
              mediaId: m._id, url: m.url, thumbnailUrl: m.thumbnailUrl,
              mimeType: m.mimeType, alt: "",
            })),
        ],
      };
    });
  };

  const removeFromGallery = (productId: string, key: string) => {
    setGalleryByProduct(prev => ({
      ...prev,
      [productId]: (prev[productId] ?? []).filter(g => g.key !== key),
    }));
  };

  if (!products) return <div className="flex-1 flex items-center justify-center"><p className="text-sm text-muted">Đang tải...</p></div>;

  return (
    <div className="flex-1 overflow-y-auto">
      {products.length === 0 && (
        <div className="py-16 text-center">
          <Package className="size-8 text-slate-300 mx-auto mb-2" />
          <p className="text-sm text-muted">Chưa có sản phẩm nào</p>
        </div>
      )}

      <div className="divide-y divide-slate-100">
        {products.map(p => {
          const isExpanded = expanded === p._id;
          const cover   = coverByProduct[p._id] ?? p.coverImage;
          const gallery = galleryByProduct[p._id] ?? (p.media ?? []).map((item, i) => {
            const m = item.mediaId;
            return { key: m._id + i, mediaId: m._id, url: m.url, thumbnailUrl: m.thumbnailUrl, mimeType: m.mimeType ?? "image/jpeg", alt: item.alt ?? "" };
          });

          return (
            <div key={p._id}>
              {/* Product row */}
              <button
                onClick={() => expand(p)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50",
                  isExpanded && "bg-slate-50"
                )}
              >
                <div className="size-10 rounded-lg overflow-hidden bg-slate-200 shrink-0">
                  {cover ? (
                    <img src={resolveUrl(cover.url)} alt={p.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ImageIcon className="size-4 text-slate-400" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold text-ink truncate leading-tight">{p.name}</p>
                  <p className="text-[10px] text-muted">{p.category} · {gallery.length} media</p>
                </div>
                {isExpanded
                  ? <ChevronDown className="size-4 text-muted shrink-0" />
                  : <ChevronRight className="size-4 text-muted shrink-0" />
                }
              </button>

              {/* Expanded media editor */}
              {isExpanded && (
                <div className="px-4 pb-4 space-y-3 bg-slate-50 border-t border-slate-100">

                  {/* Cover image */}
                  <div className="space-y-2 pt-3">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Ảnh bìa</p>
                    {cover ? (
                      <div className="relative group h-28 rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                        <img src={resolveUrl(cover.url)} alt={p.name} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => setCoverPickerFor(p._id)}
                            className="px-2.5 h-7 rounded-lg bg-white text-[11px] font-semibold text-ink hover:bg-slate-50 transition-colors"
                          >Đổi</button>
                          <button
                            type="button"
                            onClick={() => setCoverByProduct(prev => ({ ...prev, [p._id]: null }))}
                            className="size-7 rounded-lg bg-white flex items-center justify-center text-danger hover:bg-red-50 transition-colors"
                          ><X className="size-3.5" /></button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setCoverPickerFor(p._id)}
                        className="w-full h-16 rounded-xl border-2 border-dashed border-slate-200 hover:border-primary hover:bg-primary/5 transition-all flex items-center justify-center gap-2 text-[12px] font-semibold text-muted hover:text-primary group"
                      >
                        <ImagePlus className="size-4" /> Chọn ảnh bìa
                      </button>
                    )}
                  </div>

                  {/* Gallery */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Gallery ({gallery.length})</p>
                      <button
                        type="button"
                        onClick={() => setGalleryPickerFor(p._id)}
                        className="flex items-center gap-1 text-[11px] font-semibold text-primary hover:text-primary-hover transition-colors"
                      >
                        <Plus className="size-3" /> Thêm
                      </button>
                    </div>

                    {gallery.length > 0 && (
                      <div className="grid grid-cols-4 gap-1.5">
                        {gallery.map(item => {
                          const isVid = item.mimeType.startsWith("video/");
                          return (
                            <div key={item.key} className="group relative aspect-square rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                              {isVid ? (
                                <div className="w-full h-full bg-slate-700 flex items-center justify-center">
                                  {item.thumbnailUrl
                                    ? <img src={resolveUrl(item.thumbnailUrl)} className="absolute inset-0 w-full h-full object-cover opacity-60" alt="" />
                                    : null}
                                  <Film className="size-4 text-white relative z-10" />
                                </div>
                              ) : (
                                <img src={resolveUrl(item.url)} alt={item.alt || ""} className="w-full h-full object-cover" />
                              )}
                              <button
                                type="button"
                                onClick={() => removeFromGallery(p._id, item.key)}
                                className="absolute top-0.5 right-0.5 size-5 rounded-md bg-black/60 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-danger"
                              >
                                <X className="size-2.5" />
                              </button>
                            </div>
                          );
                        })}
                        <button
                          type="button"
                          onClick={() => setGalleryPickerFor(p._id)}
                          className="aspect-square rounded-lg border-2 border-dashed border-slate-200 hover:border-primary hover:bg-primary/5 transition-all flex items-center justify-center text-muted hover:text-primary"
                        >
                          <Plus className="size-4" />
                        </button>
                      </div>
                    )}

                    {gallery.length === 0 && (
                      <button
                        type="button"
                        onClick={() => setGalleryPickerFor(p._id)}
                        className="w-full py-3 rounded-xl border-2 border-dashed border-slate-200 hover:border-violet-300 hover:bg-violet-50/50 transition-all flex items-center justify-center gap-2 text-[11px] font-semibold text-muted hover:text-violet-600"
                      >
                        <Images className="size-3.5" /> Thêm ảnh / video
                      </button>
                    )}
                  </div>

                  {/* Save button */}
                  <button
                    type="button"
                    disabled={saving === p._id}
                    onClick={() => saveMedia(p._id)}
                    className="w-full h-8 rounded-lg bg-primary text-white text-[12px] font-semibold hover:bg-primary-hover disabled:opacity-60 transition-colors flex items-center justify-center gap-1.5"
                  >
                    {saving === p._id
                      ? <span className="size-3.5 border-2 border-white/50 border-t-white rounded-full animate-spin" />
                      : null}
                    Lưu media
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Pickers */}
      {coverPickerFor && (
        <MediaPicker
          open={!!coverPickerFor}
          onClose={() => setCoverPickerFor(null)}
          title="Chọn ảnh bìa"
          accept="image"
          multiple={false}
          onSelect={([item]) => {
            if (item && coverPickerFor) setCoverByProduct(prev => ({ ...prev, [coverPickerFor]: item }));
          }}
        />
      )}
      {galleryPickerFor && (
        <MediaPicker
          open={!!galleryPickerFor}
          onClose={() => setGalleryPickerFor(null)}
          title="Thêm ảnh / video"
          accept="all"
          multiple={true}
          onSelect={items => { if (galleryPickerFor) addToGallery(galleryPickerFor, items); }}
        />
      )}
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function PreviewPage() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [active, setActive] = useState<SectionKey>("hero");
  const [panelOpen, setPanelOpen] = useState(true);
  const [reloading, setReloading] = useState(false);
  const [mode, setMode] = useState<"sections" | "products">("sections");

  const reloadIframe = () => {
    setReloading(true);
    if (iframeRef.current) {
      iframeRef.current.src = SHOWCASE_URL;
    }
    setTimeout(() => setReloading(false), 1200);
  };

  const handleSaved = () => {
    setTimeout(reloadIframe, 300);
  };

  return (
    // -m-6 breaks out of the main p-6 padding so the preview goes edge-to-edge
    <div className="-m-6 flex flex-col" style={{ height: "calc(100vh - 60px)" }}>

      {/* ── Top bar ── */}
      <div className="h-11 shrink-0 flex items-center justify-between gap-3 px-4 bg-white border-b border-slate-200 z-10">
        <div className="flex items-center gap-2 text-[13px] font-semibold text-ink">
          <Monitor className="size-4 text-primary shrink-0" />
          Preview trang web
          <span className="text-[11px] font-normal text-muted hidden sm:inline">· {SHOWCASE_URL}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={reloadIframe}
            disabled={reloading}
            className="inline-flex items-center gap-1.5 px-3 h-7 rounded-lg border border-slate-200 text-[12px] font-medium text-slate-600 bg-white hover:bg-slate-50 transition-colors disabled:opacity-60"
          >
            <RefreshCw className={cn("size-3.5", reloading && "animate-spin")} />
            Tải lại
          </button>
          <button
            onClick={() => setPanelOpen(v => !v)}
            className="inline-flex items-center gap-1.5 px-3 h-7 rounded-lg border border-slate-200 text-[12px] font-medium text-slate-600 bg-white hover:bg-slate-50 transition-colors"
          >
            {panelOpen
              ? <><PanelRightClose className="size-3.5" /> Ẩn panel</>
              : <><PanelRight className="size-3.5" /> Chỉnh sửa</>
            }
          </button>
        </div>
      </div>

      {/* ── Content ── */}
      <div className="flex flex-1 overflow-hidden">

        {/* iframe */}
        <div className="flex-1 bg-slate-100 overflow-hidden">
          <iframe
            ref={iframeRef}
            src={SHOWCASE_URL}
            className="w-full h-full border-0"
            title="Preview trang web"
            onLoad={() => setReloading(false)}
          />
        </div>

        {/* Edit panel */}
        {panelOpen && (
          <div className="w-[360px] shrink-0 flex flex-col border-l border-slate-200 bg-white overflow-hidden">

            {/* Mode toggle */}
            <div className="shrink-0 flex border-b border-slate-100 bg-white">
              <button
                onClick={() => setMode("sections")}
                className={cn(
                  "flex-1 flex items-center justify-center gap-1.5 py-2.5 text-[12px] font-semibold border-b-2 transition-colors",
                  mode === "sections" ? "border-primary text-primary" : "border-transparent text-muted hover:text-ink"
                )}
              >
                <Layers className="size-3.5" /> Sections
              </button>
              <button
                onClick={() => setMode("products")}
                className={cn(
                  "flex-1 flex items-center justify-center gap-1.5 py-2.5 text-[12px] font-semibold border-b-2 transition-colors",
                  mode === "products" ? "border-primary text-primary" : "border-transparent text-muted hover:text-ink"
                )}
              >
                <Package className="size-3.5" /> Sản phẩm
              </button>
            </div>

            {mode === "sections" ? (
              <>
                {/* Section selector */}
                <div className="shrink-0 p-3 border-b border-slate-100 grid grid-cols-3 gap-1.5">
                  {SECTIONS.map(({ key, label, icon: Icon, color }) => (
                    <button
                      key={key}
                      onClick={() => setActive(key)}
                      className={cn(
                        "flex flex-col items-center gap-1 py-2 px-1 rounded-xl border text-[11px] font-semibold transition-all duration-150",
                        active === key
                          ? "border-primary bg-primary/5 text-primary shadow-sm"
                          : "border-transparent text-muted hover:bg-slate-50 hover:border-slate-200 hover:text-ink"
                      )}
                    >
                      <span className={cn("size-7 rounded-lg flex items-center justify-center", active === key ? "bg-primary text-white" : color)}>
                        <Icon className="size-3.5" />
                      </span>
                      {label}
                    </button>
                  ))}
                </div>

                {/* Section title bar */}
                <div className="shrink-0 px-4 py-2.5 border-b border-slate-100 bg-slate-50/50">
                  {(() => {
                    const s = SECTIONS.find(s => s.key === active)!;
                    const Icon = s.icon;
                    return (
                      <div className="flex items-center gap-2">
                        <Icon className={cn("size-4", s.color.split(" ")[0])} />
                        <span className="text-[13px] font-semibold text-ink">{s.label}</span>
                      </div>
                    );
                  })()}
                </div>

                {/* Form — key forces remount when section changes */}
                <div className="flex-1 overflow-hidden">
                  <SectionForm key={active} section={active} onSaved={handleSaved} />
                </div>
              </>
            ) : (
              <>
                <div className="shrink-0 px-4 py-2.5 border-b border-slate-100 bg-slate-50/50">
                  <div className="flex items-center gap-2">
                    <Package className="size-4 text-blue-500" />
                    <span className="text-[13px] font-semibold text-ink">Ảnh & video sản phẩm</span>
                  </div>
                </div>
                <ProductsPanel onSaved={handleSaved} />
              </>
            )}

          </div>
        )}
      </div>
    </div>
  );
}
