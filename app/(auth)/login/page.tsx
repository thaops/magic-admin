"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, saveToken } from "@/lib/api";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";

export default function LoginPage() {
  const router                      = useRouter();
  const [email, setEmail]           = useState("");
  const [password, setPassword]     = useState("");
  const [error, setError]           = useState("");
  const [loading, setLoading]       = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api.post<{ token: string }>("/api/auth/login", { email, password });
      saveToken(data.token);
      router.push("/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Đăng nhập thất bại");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left panel — branding */}
      <div className="hidden lg:flex flex-col justify-between w-[45%] bg-sidebar p-12 relative overflow-hidden">
        {/* Gradient accent */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(99,102,241,0.3)_0%,transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(99,102,241,0.15)_0%,transparent_60%)]" />

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="size-9 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/30">
            <span className="text-white font-bold text-lg leading-none">M</span>
          </div>
          <span className="text-white font-bold text-[15px] tracking-tight">Magic Studio</span>
        </div>

        {/* Quote */}
        <div className="relative z-10 space-y-6">
          <blockquote className="text-2xl font-semibold text-white leading-relaxed tracking-tight">
            "Mỗi tấm thiệp là một câu chuyện được gấp lại bằng tình yêu và sự tỉ mỉ."
          </blockquote>
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-full bg-white/10 flex items-center justify-center">
              <span className="text-sm font-bold text-white">P</span>
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Phuoc</p>
              <p className="text-xs text-slate-400">Kinetic Paper Studio · Hà Nội</p>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <p className="relative z-10 text-[11px] text-slate-500 font-medium">
          © {new Date().getFullYear()} Kinetic Paper Studio. All rights reserved.
        </p>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-slate-50">
        <div className="w-full max-w-sm animate-fade-in">
          {/* Mobile logo */}
          <div className="flex items-center gap-2.5 mb-10 lg:hidden">
            <div className="size-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-white font-bold text-sm">M</span>
            </div>
            <span className="font-bold text-ink">Magic Studio</span>
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-bold text-ink tracking-tight">Đăng nhập</h1>
            <p className="text-sm text-muted mt-1.5">Quản lý nội dung Kinetic Paper Studio</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@kineticpaper.studio"
              required
              autoFocus
            />
            <Input
              label="Mật khẩu"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />

            {error && (
              <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3">
                <AlertCircle className="size-4 text-danger shrink-0 mt-0.5" />
                <p className="text-sm text-danger font-medium">{error}</p>
              </div>
            )}

            <Button
              type="submit"
              className="w-full h-10 mt-2"
              loading={loading}
            >
              Vào Dashboard
            </Button>
          </form>

          <p className="mt-8 text-center text-[11px] text-slate-400 font-medium">
            Admin Dashboard · v2.0
          </p>
        </div>
      </div>
    </div>
  );
}
