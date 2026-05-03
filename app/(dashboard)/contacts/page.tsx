"use client";
import useSWR from "swr";
import { fetcher, api } from "@/lib/api";
import { useToast } from "@/components/ui/toast";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { useState } from "react";
import { MessageSquare, ChevronDown, ChevronUp, Phone, Mail, Clock, CheckCheck, Archive, Eye } from "lucide-react";
import { cn } from "@/lib/utils";

type Status = "new" | "read" | "replied" | "archived";
interface Contact {
  _id: string; name: string; email: string; message: string;
  status: Status; submittedAt: string; phone?: string;
}

const STATUS_CONFIG: Record<Status, { label: string; variant: "danger" | "warning" | "success" | "outline"; icon: React.ElementType; next: Status }> = {
  new:      { label: "Mới",         variant: "danger",  icon: MessageSquare, next: "read" },
  read:     { label: "Đã đọc",      variant: "warning", icon: Eye,           next: "replied" },
  replied:  { label: "Đã trả lời",  variant: "success", icon: CheckCheck,    next: "archived" },
  archived: { label: "Lưu trữ",     variant: "outline", icon: Archive,       next: "archived" },
};

const FILTERS: { value: string; label: string }[] = [
  { value: "all",      label: "Tất cả" },
  { value: "new",      label: "Mới" },
  { value: "read",     label: "Đã đọc" },
  { value: "replied",  label: "Đã trả lời" },
  { value: "archived", label: "Lưu trữ" },
];

export default function ContactsPage() {
  const [filter, setFilter]   = useState<string>("all");
  const [expanded, setExpanded] = useState<string | null>(null);
  const { toast } = useToast();

  const url = filter === "all" ? "/api/admin/contacts" : `/api/admin/contacts?status=${filter}`;
  const { data, mutate } = useSWR<Contact[]>(url, fetcher);

  const updateStatus = async (id: string, status: Status) => {
    try {
      await api.patch(`/api/admin/contacts/${id}/status`, { status });
      mutate();
      toast(`Đã cập nhật → ${STATUS_CONFIG[status].label}`);
    } catch { toast("Có lỗi xảy ra", "error"); }
  };

  const newCount = data?.filter(c => c.status === "new").length ?? 0;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-ink tracking-tight flex items-center gap-2">
            Hộp thư liên hệ
            {newCount > 0 && (
              <span className="inline-flex items-center justify-center size-5 rounded-full bg-danger text-white text-[10px] font-bold">{newCount}</span>
            )}
          </h1>
          <p className="text-sm text-muted mt-0.5">{data?.length ?? 0} liên hệ {filter !== "all" ? `· lọc: ${FILTERS.find(f => f.value === filter)?.label}` : ""}</p>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex border-b border-slate-200 bg-white rounded-t-xl overflow-hidden">
        {FILTERS.map(f => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={cn(
              "px-5 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap",
              filter === f.value
                ? "border-primary text-primary bg-primary/5"
                : "border-transparent text-muted hover:text-ink hover:bg-slate-50"
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="bg-white rounded-b-xl rounded-tl-none border border-slate-200 border-t-0 overflow-hidden shadow-sm -mt-px">
        {data?.length === 0 && (
          <div className="py-20 text-center">
            <MessageSquare className="size-10 mx-auto text-slate-200 mb-3" />
            <p className="text-sm font-medium text-muted">Không có liên hệ nào</p>
          </div>
        )}

        <div className="divide-y divide-slate-100">
          {(data ?? []).map((c) => {
            const cfg       = STATUS_CONFIG[c.status];
            const isOpen    = expanded === c._id;
            return (
              <div key={c._id} className={cn("transition-colors", isOpen && "bg-slate-50/60")}>
                {/* Row */}
                <button
                  className="w-full text-left px-5 py-4 flex items-start gap-4 hover:bg-slate-50 transition-colors"
                  onClick={() => {
                    setExpanded(isOpen ? null : c._id);
                    if (c.status === "new") updateStatus(c._id, "read");
                  }}
                >
                  {/* Status dot */}
                  <div className={cn(
                    "size-2 rounded-full mt-2 shrink-0",
                    c.status === "new"     ? "bg-danger animate-pulse" :
                    c.status === "read"    ? "bg-warning" :
                    c.status === "replied" ? "bg-success" : "bg-slate-300"
                  )} />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={cn("text-sm font-semibold", c.status === "new" ? "text-ink" : "text-slate-700")}>{c.name}</span>
                      <span className="text-slate-300">·</span>
                      <span className="text-sm text-muted">{c.email}</span>
                      <Badge variant={cfg.variant}>{cfg.label}</Badge>
                    </div>
                    <p className="text-sm text-muted mt-1 line-clamp-1 pr-4">{c.message}</p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs text-muted">{formatDate(c.submittedAt)}</span>
                    {isOpen ? <ChevronUp className="size-4 text-slate-400" /> : <ChevronDown className="size-4 text-slate-400" />}
                  </div>
                </button>

                {/* Expanded detail */}
                {isOpen && (
                  <div className="px-5 pb-5 pt-1 space-y-4 border-t border-slate-100">
                    {/* Contact info */}
                    <div className="flex items-center gap-4 text-sm text-muted">
                      <span className="flex items-center gap-1.5">
                        <Mail className="size-3.5 shrink-0" /> {c.email}
                      </span>
                      {c.phone && (
                        <span className="flex items-center gap-1.5">
                          <Phone className="size-3.5 shrink-0" /> {c.phone}
                        </span>
                      )}
                      <span className="flex items-center gap-1.5">
                        <Clock className="size-3.5 shrink-0" /> {formatDate(c.submittedAt)}
                      </span>
                    </div>

                    {/* Message */}
                    <div className="bg-white border border-slate-200 rounded-xl p-4">
                      <p className="text-xs font-bold text-muted uppercase tracking-wider mb-2">Nội dung tin nhắn</p>
                      <p className="text-sm text-ink leading-relaxed whitespace-pre-wrap">{c.message}</p>
                    </div>

                    {/* Status actions */}
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-xs font-bold text-muted uppercase tracking-wider">Đánh dấu là:</span>
                      {(["new", "read", "replied", "archived"] as Status[]).map((s) => (
                        <button
                          key={s}
                          onClick={() => updateStatus(c._id, s)}
                          className={cn(
                            "px-3 py-1.5 rounded-lg text-xs font-semibold transition-all",
                            c.status === s
                              ? "bg-primary text-white shadow-sm"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                          )}
                        >
                          {STATUS_CONFIG[s].label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
