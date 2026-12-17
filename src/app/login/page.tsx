"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppContext } from "@/components/AppProviders";
import { ShieldSealIcon } from "@/components/Icons";

export default function LoginPage() {
  const router = useRouter();
  const { setSession } = useAppContext();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Vui lòng nhập đầy đủ email và mật khẩu.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Đăng nhập không thành công.");
        return;
      }
      setSession(json.user);
      if (json.user.role === "ADMIN") {
        router.push("/admin");
      } else {
        router.push("/verifier");
      }
      router.refresh();
    } catch {
      setError("Không thể kết nối máy chủ xác thực. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-md mx-auto space-y-6">
        <div className="space-y-2">
          <p className="font-mono-tech text-xs font-semibold" style={{ color: "var(--accent-seal)" }}>
            RBAC AUTHENTICATION
          </p>
          <h1 className="heading-section" style={{ color: "var(--ink-primary)" }}>
            Đăng nhập Quản trị hoặc Người xác thực
          </h1>
          <p className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
            Tài khoản thử nghiệm cho Ban Giám khảo (Admin và Verifier) được cung cấp riêng qua biểu mẫu nộp bài theo quy định an toàn thông tin.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="dossier-panel p-6 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="login-email" className="block text-sm font-medium" style={{ color: "var(--ink-primary)" }}>
              Email tài khoản
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@phamhung08.id.vn"
              className="input-field"
              required
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="login-password" className="block text-sm font-medium" style={{ color: "var(--ink-primary)" }}>
                Mật khẩu
              </label>
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="text-xs font-medium underline underline-offset-4"
                style={{ color: "var(--accent-seal)" }}
              >
                {showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              </button>
            </div>
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu"
              className="input-field"
              required
            />
          </div>

          {error && (
            <div
              role="alert"
              className="p-3 rounded-lg border text-xs font-semibold"
              style={{
                backgroundColor: "var(--bg-alert)",
                borderColor: "var(--alert-crimson)",
                color: "var(--alert-crimson)",
              }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full text-sm"
          >
            <ShieldSealIcon />
            <span>{loading ? "Đang xác thực..." : "Đăng nhập hệ thống"}</span>
          </button>
        </form>

        <div className="text-center">
          <Link
            href="/"
            className="min-h-[44px] inline-flex items-center text-xs font-semibold underline underline-offset-4"
            style={{ color: "var(--ink-secondary)" }}
          >
            Quay lại trang hồ sơ công khai
          </Link>
        </div>
      </div>
    </div>
  );
}
