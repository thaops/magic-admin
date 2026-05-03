"use client";
import { useState } from "react";
import useSWR from "swr";
import { fetcher } from "@/lib/api";
import { cn } from "@/lib/utils";
import { X, Check, ImageIcon, Film, Upload } from "lucide-react";

export interface MediaFile {
  _id: string;
  filename: string;
  url: string;
  thumbnailUrl?: string;
  size: number;
  mimeType: string;
  folder: string;
  alt?: string;
  dimensions?: { width: number; height: number };
  type?: string;
  createdAt: string;
}

type Folder = "all" | "products" | "sections" | "misc";

const FOLDERS: { key: Folder; label: string }[] = [
  { key: "all",      label: "Tất cả" },
  { key: "products", label: "Sản phẩm" },
  { key: "sections", label: "Sections" },
  { key: "misc",     label: "Khác" },
];

interface MediaPickerProps {
  open: boolean;
  onClose: () => void;
  onSelect: (items: MediaFile[]) => void;
  multiple?: boolean;
  title?: string;
  accept?: "image" | "video" | "all";
}

export function MediaPicker({
  open, onClose, onSelect,
  multiple = false,
  title = "Chọn ảnh",
  accept = "all",
}: MediaPickerProps) {
  const [folder, setFolder] = useState<Folder>("products");
  const [selected, setSelected] = useState<Map<string, MediaFile>>(new Map());

  const apiUrl = folder === "all" ? "/api/admin/media" : `/api/admin/media?folder=${folder}`;
  const { data } = useSWR<MediaFile[]>(open ? apiUrl : null, fetcher);

  const filtered = (data ?? []).filter(m => {
    if (accept === "image") return m.mimeType.startsWith("image/");
    if (accept === "video") return m.mimeType.startsWith("video/");
    return true;
  });

  const toggle = (m: MediaFile) => {
    if (!multiple) {
      onSelect([m]);
      handleClose();
      return;
    }
    setSelected(prev => {
      const next = new Map(prev);
      if (next.has(m._id)) next.delete(m._id);
      else next.set(m._id, m);
      return next;
    });
  };

  const confirm = () => {
    onSelect(Array.from(selected.values()));
    handleClose();
  };

  const handleClose = () => {
    setSelected(new Map());
    onClose();
  };

  if (!open) return null;

  const imgSrc = (m: MediaFile) =>
    m.url.startsWith("http") ? m.url : `http://localhost:4000${m.url}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.55)", backdropFilter: "blur(4px)" }}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-[820px] max-h-[88vh] flex flex-col overflow-hidden animate-scale-in">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 shrink-0">
          <div>
            <h2 className="text-[15px] font-bold text-ink">{title}</h2>
            <p className="text-[11px] text-muted mt-0.5">
              {multiple ? "Click để chọn nhiều file, xác nhận khi xong" : "Click vào ảnh để chọn ngay"}
            </p>
          </div>
          <button
            onClick={handleClose}
            className="size-8 rounded-lg flex items-center justify-center text-muted hover:bg-slate-100 hover:text-ink transition-colors"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Folder tabs */}
        <div className="flex items-center gap-0.5 px-5 border-b border-slate-100 shrink-0">
          {FOLDERS.map(f => (
            <button
              key={f.key}
              onClick={() => setFolder(f.key)}
              className={cn(
                "px-3.5 py-2.5 text-[13px] font-medium border-b-2 -mb-px transition-colors",
                folder === f.key
                  ? "border-primary text-primary"
                  : "border-transparent text-muted hover:text-ink"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="flex-1 overflow-y-auto p-4">
          {filtered.length === 0 ? (
            <div className="py-20 text-center">
              <div className="size-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
                <ImageIcon className="size-7 text-slate-300" />
              </div>
              <p className="text-sm font-semibold text-muted">Thư mục này trống</p>
              <p className="text-xs text-slate-400 mt-1">Upload ảnh tại trang Thư viện ảnh</p>
            </div>
          ) : (
            <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-2.5">
              {filtered.map(m => {
                const isSelected = selected.has(m._id);
                const isImage = m.mimeType.startsWith("image/");
                return (
                  <button
                    key={m._id}
                    type="button"
                    onClick={() => toggle(m)}
                    className={cn(
                      "group relative aspect-square rounded-xl overflow-hidden transition-all duration-150 cursor-pointer",
                      isSelected
                        ? "ring-2 ring-primary ring-offset-2 scale-[0.96]"
                        : "hover:scale-[0.97] hover:shadow-md"
                    )}
                  >
                    {isImage ? (
                      <img
                        src={imgSrc(m)}
                        alt={m.alt ?? m.filename}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-slate-800 flex items-center justify-center relative">
                        {m.thumbnailUrl && (
                          <img src={m.thumbnailUrl} alt={m.filename} className="absolute inset-0 w-full h-full object-cover opacity-60" />
                        )}
                        <Film className="size-5 text-white relative z-10" />
                      </div>
                    )}

                    {/* Selected overlay */}
                    {isSelected && (
                      <div className="absolute inset-0 bg-primary/25 flex items-end justify-end p-1.5">
                        <div className="size-6 rounded-full bg-primary flex items-center justify-center shadow-lg">
                          <Check className="size-3.5 text-white" />
                        </div>
                      </div>
                    )}

                    {/* Hover tooltip */}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent pt-4 pb-1.5 px-1.5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                      <p className="text-[9px] text-white font-medium truncate leading-tight">{m.filename}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer — only for multi-select */}
        {multiple && (
          <div className="shrink-0 flex items-center justify-between px-5 py-3 border-t border-slate-100 bg-slate-50/60">
            <p className="text-[13px] text-muted">
              {selected.size > 0
                ? <span className="font-semibold text-primary">{selected.size} file đã chọn</span>
                : "Chưa chọn file nào"}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 h-8 rounded-lg border border-slate-200 text-[13px] font-medium text-muted hover:bg-white hover:text-ink transition-colors"
              >
                Huỷ
              </button>
              <button
                type="button"
                onClick={confirm}
                disabled={selected.size === 0}
                className="px-4 h-8 rounded-lg bg-primary text-white text-[13px] font-semibold hover:bg-primary-hover disabled:opacity-50 disabled:pointer-events-none transition-colors"
              >
                Xác nhận {selected.size > 0 ? `(${selected.size})` : ""}
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
