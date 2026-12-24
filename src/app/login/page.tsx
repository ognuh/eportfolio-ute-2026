"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useAppContext } from "@/components/AppProviders";
import {
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  MailIcon,
  ShieldSealIcon,
} from "@/components/Icons";

const TeddyLoginMascot = dynamic(
  () =>
    import("@/features/auth/components/TeddyLoginMascot").then(
      (mod) => mod.TeddyLoginMascot
    ),
  {
    ssr: false,
    loading: () => (
      <div
        className="mx-auto w-40 h-40 sm:w-44 sm:h-44 rounded-full border-2"
        style={{
          backgroundColor: "var(--bg-seal)",
          borderColor: "var(--border-hairline)",
        }}
        aria-hidden="true"
      />
    ),
  }
);

export default function LoginPage() {
  const router = useRouter();
  const { setSession } = useAppContext();
  const cardRef = useRef<HTMLDivElement | null>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [authSucceeded, setAuthSucceeded] = useState(false);

  // Rive State Machine controls
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [pointerTracking, setPointerTracking] = useState(false);
  const [lookValue, setLookValue] = useState(50);
  const [successTrigger, setSuccessTrigger] = useState(0);
  const [failTrigger, setFailTrigger] = useState(0);

  const isHandsUp = passwordFocused && !showPassword && !authSucceeded;
  const isChecking =
    !isHandsUp &&
    !authSucceeded &&
    (emailFocused || (passwordFocused && showPassword) || pointerTracking);

  const mascotMood: "default" | "error" | "success" = authSucceeded
    ? "success"
    : error
      ? "error"
      : "default";

  const updateLookFromText = (text: string) => {
    const ratio = Math.min(1, text.length / 26);
    setLookValue(Math.round(ratio * 100));
  };

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (emailFocused || passwordFocused || authSucceeded) return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setPointerTracking(true);
    setLookValue(Math.round(ratio * 100));
  };

  const handleCardPointerLeave = () => {
    setPointerTracking(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setEmailFocused(false);
    setPasswordFocused(false);
    setPointerTracking(false);

    if (!email.trim() || !password) {
      setError("Vui lòng nhập đầy đủ email và mật khẩu.");
      setFailTrigger((n) => n + 1);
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
        setFailTrigger((n) => n + 1);
        return;
      }

      setAuthSucceeded(true);
      setSuccessTrigger((n) => n + 1);
      setSession(json.user);

      // Brief pause so the user sees Teddy celebrate before navigating
      const targetRoute = json.user.role === "ADMIN" ? "/admin" : "/verifier";
      window.setTimeout(() => {
        router.push(targetRoute);
        router.refresh();
      }, 700);
    } catch {
      setError("Không thể kết nối máy chủ xác thực. Vui lòng thử lại.");
      setFailTrigger((n) => n + 1);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative w-full min-h-[calc(100vh-148px)] flex items-center justify-center px-4 sm:px-6 py-6 sm:py-8 overflow-hidden">
      {/* Subtle ambient cobalt aura behind the centered auth card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 opacity-60"
        style={{
          background:
            "radial-gradient(ellipse 56% 52% at 50% 0%, var(--bg-seal), transparent 72%)",
        }}
      />

      <div
        ref={cardRef}
        onPointerMove={handleCardPointerMove}
        onPointerLeave={handleCardPointerLeave}
        className="relative w-full max-w-[432px] space-y-4"
      >
        <div
          className="rounded-2xl border overflow-hidden"
          style={{
            backgroundColor: "var(--bg-canvas)",
            borderColor: "var(--border-hairline)",
            boxShadow: "var(--shadow-sheet)",
          }}
        >
          {/* Portrait Medallion & Centered Heading */}
          <div className="px-6 sm:px-8 pt-6 pb-4 text-center space-y-3">
            <TeddyLoginMascot
              isChecking={isChecking}
              isHandsUp={isHandsUp}
              lookValue={lookValue}
              successTrigger={successTrigger}
              failTrigger={failTrigger}
              mood={mascotMood}
            />

            <div className="space-y-1">
              <p
                className="font-mono-tech text-[11px] font-semibold tracking-wider uppercase"
                style={{ color: "var(--accent-seal)" }}
              >
                RBAC AUTHENTICATION
              </p>
              <h1
                className="text-xl sm:text-[22px] font-bold tracking-tight"
                style={{ color: "var(--ink-primary)" }}
              >
                Đăng nhập hệ thống
              </h1>
              <p className="text-xs leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                Dành cho Quản trị viên và Người xác thực minh chứng Ed25519
              </p>
            </div>
          </div>

          {/* Auth Form */}
          <form onSubmit={handleSubmit} className="px-6 sm:px-8 pb-7 space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold"
                style={{ color: "var(--ink-secondary)" }}
              >
                Email tài khoản
              </label>
              <div className="relative">
                <span
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2"
                  style={{ color: emailFocused ? "var(--accent-seal)" : "var(--ink-muted)" }}
                >
                  <MailIcon className="w-4 h-4 transition-colors duration-150" />
                </span>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onFocus={() => {
                    setEmailFocused(true);
                    setPasswordFocused(false);
                    updateLookFromText(email);
                  }}
                  onBlur={() => setEmailFocused(false)}
                  onChange={(e) => {
                    const next = e.target.value;
                    setEmail(next);
                    setError("");
                    updateLookFromText(next);
                  }}
                  placeholder="Nhập email tài khoản"
                  className="input-field !pl-10 !rounded-xl"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold"
                style={{ color: "var(--ink-secondary)" }}
              >
                Mật khẩu
              </label>
              <div className="relative">
                <span
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2"
                  style={{ color: passwordFocused ? "var(--accent-seal)" : "var(--ink-muted)" }}
                >
                  <LockIcon className="w-4 h-4 transition-colors duration-150" />
                </span>
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onFocus={() => {
                    setPasswordFocused(true);
                    setEmailFocused(false);
                    if (showPassword) updateLookFromText(password);
                  }}
                  onBlur={() => setPasswordFocused(false)}
                  onChange={(e) => {
                    const next = e.target.value;
                    setPassword(next);
                    setError("");
                    if (showPassword) updateLookFromText(next);
                  }}
                  placeholder="Nhập mật khẩu"
                  className="input-field !pl-10 !pr-11 !rounded-xl"
                  required
                />
                <button
                  type="button"
                  onClick={() => {
                    setShowPassword((prev) => !prev);
                    if (!passwordFocused) {
                      setPasswordFocused(true);
                    }
                  }}
                  aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  title={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg inline-flex items-center justify-center transition-colors hover:bg-[var(--bg-subtle)]"
                  style={{ color: showPassword ? "var(--accent-seal)" : "var(--ink-muted)" }}
                >
                  {showPassword ? <EyeOffIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="p-3 rounded-xl border text-xs font-semibold"
                style={{
                  backgroundColor: "var(--bg-alert)",
                  borderColor: "var(--alert-crimson)",
                  color: "var(--alert-crimson)",
                }}
              >
                {error}
              </div>
            )}

            {authSucceeded && (
              <div
                role="status"
                className="p-3 rounded-xl border text-xs font-semibold"
                style={{
                  backgroundColor: "var(--bg-seal)",
                  borderColor: "var(--accent-seal)",
                  color: "var(--accent-seal)",
                }}
              >
                Xác thực thành công. Đang chuyển hướng vào bảng điều khiển...
              </div>
            )}

            <button
              type="submit"
              disabled={loading || authSucceeded}
              className="btn-primary w-full !rounded-xl text-sm mt-1"
            >
              <ShieldSealIcon />
              <span>
                {authSucceeded
                  ? "Đã xác thực"
                  : loading
                    ? "Đang xác thực..."
                    : "Đăng nhập hệ thống"}
              </span>
            </button>
          </form>

          {/* Quiet Footer Strip for Competition Judges */}
          <div
            className="px-6 sm:px-8 py-3.5 border-t text-[11px] leading-relaxed"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-hairline)",
              color: "var(--ink-muted)",
            }}
          >
            Tài khoản thử nghiệm cho Ban Giám khảo (Admin / Verifier) được cung cấp riêng qua biểu mẫu nộp bài theo quy định an toàn thông tin.
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
          <Link
            href="/"
            className="min-h-[36px] inline-flex items-center font-semibold underline decoration-[var(--border-control)] underline-offset-4 hover:decoration-[var(--accent-seal)]"
            style={{ color: "var(--ink-secondary)" }}
          >
            Quay lại hồ sơ công khai
          </Link>
          <a
            href="https://rive.app/marketplace/2244-7248-animated-login-character/"
            target="_blank"
            rel="noreferrer"
            className="text-[11px] hover:underline underline-offset-2"
            style={{ color: "var(--ink-muted)" }}
          >
            Mascot: JcToon / dexterc (CC BY)
          </a>
        </div>
      </div>
    </div>
  );
}
