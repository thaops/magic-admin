"use client";
import useSWR from "swr";
import { fetcher, api } from "@/lib/api";
import { useToast } from "@/components/ui/toast";
import { formatBytes } from "@/lib/utils";
import { useState, useRef } from "react";
import { Upload, Trash2, ImageIcon, Film, Copy, Check, FolderOpen, Info, HardDrive } from "lucide-react";
import { cn } from "@/lib/utils";

interface MediaFile {
  _id: string; filename: string; url: string; thumbnailUrl?: string;
  size: number; mimeType: string; folder: string; alt?: string;
  dimensions?: { width: number; height: number }; createdAt: string;
}

const FOLDERS = ["all", "products", "sections", "misc"] as const;
type Folder = typeof FOLDERS[number];

const FOLDER_META: Record<Folder, { label: string; desc: string; color: string }> = {
  all:      { label: "Tất cả",    desc: "Mọi file đã upload",        color: "bg-slate-100 text-slate-600" },
  products: { label: "Sản phẩm",  desc: "Ảnh cover & gallery thiệp", color: "bg-blue-100 text-blue-600" },
  sections: { label: "Sections",  desc: "Ảnh dùng trong landing page", color: "bg-violet-100 text-violet-600" },
  misc:     { label: "Khác",      desc: "File không thuộc nhóm nào",  color: "bg-slate-100 text-slate-500" },
};

export default function MediaPage() {
  const [folder, setFolder]       = useState<Folder>("all");
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting]   = useState<string | null>(null);
  const [dragOver, setDragOver]   = useState(false);
  const [copied, setCopied]       = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const url = folder === "all" ? "/api/admin/media" : `/api/admin/media?folder=${folder}`;
  const { data, mutate } = useSWR<MediaFile[]>(url, fetcher);

  // Stats từ all files
  const { data: allData } = useSWR<MediaFile[]>("/api/admin/media", fetcher);
  const totalSize = allData?.reduce((acc, f) => acc + f.size, 0) ?? 0;
  const countByFolder = (f: Folder) => allData?.filter(m => m.folder === f).length ?? 0;

  const uploadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    let ok = 0;
    for (const file of Array.from(files)) {
      const form = new FormData();
      form.append("file", file);
      form.append("folder", folder === "all" ? "misc" : folder);
      try { await api.upload("/api/admin/media/upload", form); ok++; }
      catch { toast(`Lỗi upload: ${file.name}`, "error"); }
    }
    if (ok > 0) { mutate(); toast(`Đã upload ${ok} file`); }
    setUploading(false);
  };

  const deleteFile = async (id: string, filename: string) => {
    if (!confirm(`Xoá "${filename}"?`)) return;
    setDeleting(id);
    try { await api.delete(`/api/admin/media/${id}`); mutate(); toast("Đã xoá file"); }
    catch { toast("Xoá thất bại", "error"); }
    finally { setDeleting(null); }
  };

  const copyUrl = async (fileUrl: string, id: string) => {
    // Cloudinary URLs are absolute; legacy local files have relative paths
    const fullUrl = fileUrl.startsWith("http") ? fileUrl : `http://localhost:4000${fileUrl}`;
    await navigator.clipboard.writeText(fullUrl);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); setDragOver(false);
    uploadFiles(e.dataTransfer.files);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-ink tracking-tight">Thư viện ảnh</h1>
          <p className="text-sm text-muted mt-0.5">
            {allData?.length ?? 0} file · {formatBytes(totalSize)} dung lượng
          </p>
        </div>
        <Button onClick={() => inputRef.current?.click()} uploading={uploading} />
      </div>

      {/* 2-col layout */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_260px] gap-5 items-start">

        {/* ── Main content ── */}
        <div className="space-y-4">
          {/* Upload zone */}
          <div
            onDrop={handleDrop}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onClick={() => inputRef.current?.click()}
            className={cn(
              "border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200 select-none",
              dragOver
                ? "border-primary bg-primary/5 scale-[1.005]"
                : uploading
                  ? "border-primary/50 bg-primary/5"
                  : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/80"
            )}
          >
            <div className={cn(
              "size-12 rounded-xl mx-auto mb-3 flex items-center justify-center transition-all duration-200",
              dragOver || uploading ? "bg-primary text-white scale-110" : "bg-slate-100 text-slate-400"
            )}>
              <Upload className={cn("size-6", uploading && "animate-bounce")} />
            </div>
            <p className="text-sm font-semibold text-ink">
              {uploading ? "Đang upload..." : dragOver ? "Thả file vào đây!" : "Kéo thả ảnh/video vào đây"}
            </p>
            <p className="text-xs text-muted mt-1">hoặc <span className="text-primary font-semibold">click để chọn file</span> · JPG, PNG, WebP, GIF, MP4 · tối đa 20MB</p>
            <input ref={inputRef} type="file" multiple accept="image/*,video/*" className="hidden"
              onChange={(e) => uploadFiles(e.target.files)} />
          </div>

          {/* Folder tabs */}
          <div className="flex border-b border-slate-200 bg-white rounded-t-xl overflow-hidden">
            {FOLDERS.map(f => {
              const meta  = FOLDER_META[f];
              const count = f === "all" ? (allData?.length ?? 0) : countByFolder(f);
              return (
                <button
                  key={f}
                  onClick={() => setFolder(f)}
                  className={cn(
                    "flex items-center gap-1.5 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap",
                    folder === f
                      ? "border-primary text-primary bg-primary/5"
                      : "border-transparent text-muted hover:text-ink hover:bg-slate-50"
                  )}
                >
                  {meta.label}
                  <span className={cn(
                    "inline-flex items-center justify-center min-w-[18px] h-[18px] rounded-full text-[10px] font-bold px-1",
                    folder === f ? "bg-primary text-white" : "bg-slate-100 text-slate-500"
                  )}>{count}</span>
                </button>
              );
            })}
          </div>

          {/* Empty state */}
          {data?.length === 0 && (
            <div className="py-16 text-center bg-white rounded-b-xl border border-slate-200 border-t-0 -mt-px">
              <div className="size-14 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
                <ImageIcon className="size-7 text-slate-300" />
              </div>
              <p className="text-sm font-semibold text-muted">Chưa có file trong mục này</p>
              <p className="text-xs text-slate-400 mt-1">Kéo thả hoặc click upload ở trên để thêm ảnh</p>
            </div>
          )}

          {/* Grid */}
          {(data?.length ?? 0) > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-4 gap-3 bg-white rounded-b-xl border border-slate-200 border-t-0 -mt-px p-4">
              {(data ?? []).map((f) => (
                <div key={f._id}
                  className="group bg-slate-50 rounded-xl border border-slate-200 overflow-hidden hover:shadow-md hover:border-slate-300 transition-all duration-200 cursor-default"
                >
                  {/* Preview */}
                  <div className="aspect-square bg-slate-100 relative overflow-hidden">
                    {f.mimeType.startsWith("image/") ? (
                      <img
                        src={f.url.startsWith("http") ? f.url : `http://localhost:4000${f.url}`}
                        alt={f.alt ?? f.filename}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-slate-100">
                        <Film className="size-7 text-slate-300" />
                        <span className="text-[10px] text-slate-400 font-bold tracking-wider">VIDEO</span>
                      </div>
                    )}
                    {/* Hover overlay */}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button
                        onClick={() => copyUrl(f.url, f._id)}
                        title="Sao chép URL"
                        className="size-9 rounded-xl bg-white/90 backdrop-blur-sm flex items-center justify-center text-slate-700 hover:bg-white hover:scale-110 transition-all shadow-md"
                      >
                        {copied === f._id
                          ? <Check className="size-4 text-emerald-600" />
                          : <Copy className="size-4" />}
                      </button>
                      <button
                        onClick={() => deleteFile(f._id, f.filename)}
                        disabled={deleting === f._id}
                        title="Xoá file"
                        className="size-9 rounded-xl bg-white/90 backdrop-blur-sm flex items-center justify-center text-danger hover:bg-white hover:scale-110 transition-all shadow-md disabled:opacity-50"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                    {/* Folder badge */}
                    {folder === "all" && (
                      <span className="absolute top-2 left-2 text-[9px] font-bold uppercase tracking-wider bg-black/50 text-white rounded px-1.5 py-0.5 backdrop-blur-sm">
                        {f.folder}
                      </span>
                    )}
                  </div>

                  {/* Info */}
                  <div className="px-3 py-2.5 space-y-0.5">
                    <p className="text-[11px] font-semibold text-ink truncate leading-tight" title={f.filename}>
                      {f.filename}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-muted font-medium">{formatBytes(f.size)}</span>
                      {f.dimensions && (
                        <span className="text-[10px] text-slate-400">{f.dimensions.width}×{f.dimensions.height}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── Sidebar ── */}
        <div className="space-y-4">
          {/* Storage overview */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100">
              <p className="text-[13px] font-semibold text-ink flex items-center gap-1.5">
                <HardDrive className="size-3.5 text-muted" /> Dung lượng
              </p>
            </div>
            <div className="p-4 space-y-3">
              <div className="flex items-end justify-between">
                <span className="text-2xl font-bold text-ink">{formatBytes(totalSize)}</span>
                <span className="text-xs text-muted">{allData?.length ?? 0} file</span>
              </div>
              {/* Progress bar */}
              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-500"
                  style={{ width: `${Math.min((totalSize / (500 * 1024 * 1024)) * 100, 100)}%` }}
                />
              </div>
              <p className="text-[10px] text-slate-400">Dung lượng ổ đĩa local server</p>
            </div>
          </div>

          {/* Folder breakdown */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100">
              <p className="text-[13px] font-semibold text-ink flex items-center gap-1.5">
                <FolderOpen className="size-3.5 text-muted" /> Thư mục
              </p>
            </div>
            <div className="divide-y divide-slate-100">
              {(["products", "sections", "misc"] as Folder[]).map(f => {
                const meta  = FOLDER_META[f];
                const count = countByFolder(f);
                return (
                  <button
                    key={f}
                    onClick={() => setFolder(f)}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-3 text-left transition-colors",
                      folder === f ? "bg-primary/5" : "hover:bg-slate-50"
                    )}
                  >
                    <span className={cn("size-7 rounded-lg flex items-center justify-center shrink-0", meta.color)}>
                      <FolderOpen className="size-3.5" />
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className={cn("text-[13px] font-semibold leading-tight", folder === f ? "text-primary" : "text-ink")}>
                        {meta.label}
                      </p>
                      <p className="text-[10px] text-muted truncate">{meta.desc}</p>
                    </div>
                    <span className={cn(
                      "text-[11px] font-bold shrink-0",
                      folder === f ? "text-primary" : "text-slate-400"
                    )}>{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tips */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
            <p className="text-[11px] font-bold text-muted uppercase tracking-wider flex items-center gap-1.5">
              <Info className="size-3.5" /> Hướng dẫn
            </p>
            <ul className="space-y-2.5">
              {[
                "Hover lên ảnh → copy URL để dùng trong code",
                "Upload nhiều file cùng lúc bằng drag & drop",
                "Đặt vào đúng thư mục để dễ quản lý",
                "Định dạng tốt nhất: WebP hoặc JPG",
                "Ảnh nên resize trước khi upload (< 2MB)",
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
    </div>
  );
}

// Tách riêng để tránh lặp lại className dài
function Button({ onClick, uploading }: { onClick: () => void; uploading: boolean }) {
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-2 px-4 h-9 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary-hover active:scale-[0.98] transition-all shadow-sm shadow-primary/20 shrink-0"
    >
      <Upload className="size-4" />
      {uploading ? "Đang upload..." : "Upload file"}
    </button>
  );
}
