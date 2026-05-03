"use client";
import useSWR from "swr";
import { useForm, useFieldArray } from "react-hook-form";
import { useEffect, useState } from "react";
import { fetcher, api } from "@/lib/api";
import { useToast } from "@/components/ui/toast";
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Save, Plus, Trash2, Globe, Mail, Layout, Search } from "lucide-react";
import { cn } from "@/lib/utils";

type Tab = "navigation" | "contact" | "footer" | "seo";

interface SiteConfig {
  navigation: { logoText: string; logoAccent: string; links: { label: string; href: string; order: number }[]; ctaButton: { label: string; href: string } };
  contact:    { email: string; messengerUrl: string; instagramHandle: string; instagramUrl: string; location: string };
  footer:     { copyright: string; tagline: string };
  seo:        { title: string; description: string; keywords: string[] };
}

const TABS: { id: Tab; label: string; icon: React.ElementType; desc: string }[] = [
  { id: "navigation", label: "Điều hướng", icon: Layout, desc: "Logo, menu links và nút CTA" },
  { id: "contact",    label: "Liên hệ",    icon: Mail,   desc: "Email, Messenger, Instagram" },
  { id: "footer",     label: "Footer",     icon: Globe,  desc: "Bản quyền và tagline" },
  { id: "seo",        label: "SEO",        icon: Search, desc: "Tiêu đề trang và meta" },
];

export default function SiteConfigPage() {
  const { data, mutate } = useSWR<SiteConfig>("/api/admin/site-config", fetcher);
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>("navigation");

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-ink tracking-tight">Cấu hình site</h1>
        <p className="text-sm text-muted mt-0.5">Quản lý logo, menu, SEO và thông tin liên hệ</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[220px_1fr] gap-5 items-start">
        {/* Tab sidebar */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-2 space-y-0.5">
            {TABS.map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors",
                  tab === t.id
                    ? "bg-primary/10 text-primary"
                    : "text-muted hover:bg-slate-50 hover:text-ink"
                )}
              >
                <t.icon className={cn("size-4 shrink-0", tab === t.id ? "text-primary" : "text-slate-400")} />
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold leading-tight">{t.label}</p>
                  <p className="text-[11px] opacity-70 truncate mt-0.5">{t.desc}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Tab content */}
        <div>
          {tab === "navigation" && data && (
            <NavForm data={data.navigation}
              onSave={async (v) => { await api.patch("/api/admin/site-config/navigation", v); mutate(); toast("Đã lưu Điều hướng"); }} />
          )}
          {tab === "contact" && data && (
            <ContactForm data={data.contact}
              onSave={async (v) => { await api.patch("/api/admin/site-config/contact", v); mutate(); toast("Đã lưu Liên hệ"); }} />
          )}
          {tab === "footer" && data && (
            <FooterForm data={data.footer}
              onSave={async (v) => { await api.patch("/api/admin/site-config/footer", v); mutate(); toast("Đã lưu Footer"); }} />
          )}
          {tab === "seo" && data && (
            <SeoForm data={data.seo}
              onSave={async (v) => { await api.patch("/api/admin/site-config/seo", v); mutate(); toast("Đã lưu SEO"); }} />
          )}
        </div>
      </div>
    </div>
  );
}

function NavForm({ data, onSave }: { data: SiteConfig["navigation"]; onSave: (v: unknown) => Promise<void> }) {
  const { register, handleSubmit, reset, control, formState: { isSubmitting } } = useForm({ defaultValues: data });
  const { fields, append, remove } = useFieldArray({ control, name: "links" });
  useEffect(() => { reset(data); }, [data, reset]);

  return (
    <form onSubmit={handleSubmit(onSave)} className="space-y-5">
      <Card>
        <CardHeader>
          <CardTitle>Logo</CardTitle>
          <CardDescription>Tên thương hiệu hiển thị trên thanh điều hướng</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4">
          <Input label="Tên chính (đậm)" hint='Ví dụ: "Magic"' {...register("logoText")} />
          <Input label="Phần phụ (mờ hơn)" hint='Ví dụ: "Studio"' {...register("logoAccent")} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Menu Links</CardTitle>
              <CardDescription>Các liên kết trong thanh điều hướng</CardDescription>
            </div>
            <Button type="button" variant="outline" size="sm"
              onClick={() => append({ label: "", href: "", order: fields.length + 1 })}>
              <Plus className="size-3.5" /> Thêm link
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {fields.length === 0 && (
            <p className="text-sm text-muted text-center py-4">Chưa có link nào.</p>
          )}
          {fields.map((f, i) => (
            <div key={f.id} className="flex gap-3 items-end p-3 rounded-xl bg-slate-50 border border-slate-200">
              <Input label={i === 0 ? "Nhãn hiển thị" : undefined} placeholder="Sản phẩm" {...register(`links.${i}.label`)} className="w-40" />
              <Input label={i === 0 ? "Đường dẫn" : undefined} placeholder="/products" {...register(`links.${i}.href`)} className="flex-1" />
              <button type="button" onClick={() => remove(i)}
                className="size-10 flex items-center justify-center rounded-lg text-danger hover:bg-red-50 transition-colors mb-0.5 shrink-0">
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
          <div className="pt-3 border-t border-slate-200 space-y-3">
            <p className="text-xs font-bold text-muted uppercase tracking-wider">Nút CTA (góc phải navbar)</p>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Label nút" placeholder="Đặt thiệp" {...register("ctaButton.label")} />
              <Input label="Đường dẫn" placeholder="#contact" {...register("ctaButton.href")} />
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <Button type="submit" loading={isSubmitting}><Save className="size-4" /> Lưu điều hướng</Button>
        </CardFooter>
      </Card>
    </form>
  );
}

function ContactForm({ data, onSave }: { data: SiteConfig["contact"]; onSave: (v: unknown) => Promise<void> }) {
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm({ defaultValues: data });
  useEffect(() => { reset(data); }, [data, reset]);
  return (
    <form onSubmit={handleSubmit(onSave)}>
      <Card>
        <CardHeader>
          <CardTitle>Thông tin liên hệ</CardTitle>
          <CardDescription>Dùng trong CTA section và footer</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input label="Email" hint="Hiển thị trong nút email CTA" type="email" {...register("email")} />
          <Input label="Messenger URL" hint="Link trang Messenger (m.me/...)" {...register("messengerUrl")} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Instagram Handle" hint="@tên_tài_khoản" {...register("instagramHandle")} />
            <Input label="Instagram URL" hint="Link đầy đủ instagram.com/..." {...register("instagramUrl")} />
          </div>
          <Input label="Địa điểm" hint="Ví dụ: Hà Nội, Việt Nam" {...register("location")} />
        </CardContent>
        <CardFooter><Button type="submit" loading={isSubmitting}><Save className="size-4" /> Lưu liên hệ</Button></CardFooter>
      </Card>
    </form>
  );
}

function FooterForm({ data, onSave }: { data: SiteConfig["footer"]; onSave: (v: unknown) => Promise<void> }) {
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm({ defaultValues: data });
  useEffect(() => { reset(data); }, [data, reset]);
  return (
    <form onSubmit={handleSubmit(onSave)}>
      <Card>
        <CardHeader>
          <CardTitle>Footer</CardTitle>
          <CardDescription>Nội dung cuối trang</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input label="Dòng bản quyền" hint='Ví dụ: "© 2024 Kinetic Paper Studio"' {...register("copyright")} />
          <Input label="Tagline" hint="Câu slogan ngắn dưới bản quyền" {...register("tagline")} />
        </CardContent>
        <CardFooter><Button type="submit" loading={isSubmitting}><Save className="size-4" /> Lưu Footer</Button></CardFooter>
      </Card>
    </form>
  );
}

function SeoForm({ data, onSave }: { data: SiteConfig["seo"]; onSave: (v: unknown) => Promise<void> }) {
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm({
    defaultValues: { ...data, keywords: (data.keywords ?? []).join(", ") },
  });
  useEffect(() => { reset({ ...data, keywords: (data.keywords ?? []).join(", ") }); }, [data, reset]);

  const submit = (v: { title: string; description: string; keywords: string }) =>
    onSave({ ...v, keywords: v.keywords.split(",").map(k => k.trim()).filter(Boolean) });

  return (
    <form onSubmit={handleSubmit(submit as never)}>
      <Card>
        <CardHeader>
          <CardTitle>SEO Meta Tags</CardTitle>
          <CardDescription>Ảnh hưởng đến kết quả tìm kiếm Google</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            label="Tiêu đề trang (title)"
            hint="Nên có 50–60 ký tự. Hiển thị trên tab trình duyệt và Google"
            {...register("title")}
          />
          <Textarea
            label="Mô tả (meta description)"
            hint="120–160 ký tự. Hiển thị dưới tiêu đề trong kết quả Google"
            rows={3}
            {...register("description")}
          />
          <Input
            label="Keywords (phân cách bằng dấu phẩy)"
            hint='Ví dụ: "thiệp pop-up, thiệp handmade, thiệp 3D Hà Nội"'
            {...register("keywords")}
          />
        </CardContent>
        <CardFooter><Button type="submit" loading={isSubmitting}><Save className="size-4" /> Lưu SEO</Button></CardFooter>
      </Card>
    </form>
  );
}
