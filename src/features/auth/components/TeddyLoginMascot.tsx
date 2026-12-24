"use client";

import React, { useEffect } from "react";
import {
  Alignment,
  Fit,
  Layout,
  RuntimeLoader,
  useRive,
  useStateMachineInput,
} from "@rive-app/react-canvas";

const STATE_MACHINE_NAME = "Login Machine";

// Self-host Rive WASM from /public/rive/rive.wasm to keep connect-src 'self' strict
if (typeof window !== "undefined") {
  RuntimeLoader.setWasmUrl("/rive/rive.wasm");
}

export type TeddyStatus = "idle" | "checking" | "hands_up" | "peeking" | "success" | "fail";

export interface TeddyLoginMascotProps {
  isChecking: boolean;
  isHandsUp: boolean;
  lookValue: number;
  successTrigger: number;
  failTrigger: number;
  status: TeddyStatus;
}

const STATUS_LABELS: Record<TeddyStatus, { code: string; vi: string; tone: string }> = {
  idle: { code: "IDLE", vi: "Sẵn sàng xác thực", tone: "var(--accent-seal)" },
  checking: { code: "TRACKING", vi: "Đang theo dõi nhập liệu", tone: "var(--accent-seal)" },
  hands_up: { code: "PRIVACY ON", vi: "Che mắt bảo mật mật khẩu", tone: "var(--accent-seal)" },
  peeking: { code: "PEEKING", vi: "Đang hiển thị mật khẩu", tone: "var(--warn-amber)" },
  success: { code: "VERIFIED", vi: "Đăng nhập thành công", tone: "var(--accent-seal)" },
  fail: { code: "DENIED", vi: "Sai thông tin đăng nhập", tone: "var(--alert-crimson)" },
};

export function TeddyLoginMascot({
  isChecking,
  isHandsUp,
  lookValue,
  successTrigger,
  failTrigger,
  status,
}: TeddyLoginMascotProps) {
  const { rive, RiveComponent } = useRive({
    src: "/rive/teddy-login.riv",
    artboard: "Teddy",
    stateMachines: STATE_MACHINE_NAME,
    autoplay: true,
    layout: new Layout({
      fit: Fit.Contain,
      alignment: Alignment.BottomCenter,
    }),
  });

  const checkingInput = useStateMachineInput(rive, STATE_MACHINE_NAME, "isChecking", false);
  const handsUpInput = useStateMachineInput(rive, STATE_MACHINE_NAME, "isHandsUp", false);
  const lookInput = useStateMachineInput(rive, STATE_MACHINE_NAME, "numLook", 50);
  const successInput = useStateMachineInput(rive, STATE_MACHINE_NAME, "trigSuccess");
  const failInput = useStateMachineInput(rive, STATE_MACHINE_NAME, "trigFail");

  useEffect(() => {
    if (checkingInput) {
      checkingInput.value = isChecking;
    }
  }, [checkingInput, isChecking]);

  useEffect(() => {
    if (handsUpInput) {
      handsUpInput.value = isHandsUp;
    }
  }, [handsUpInput, isHandsUp]);

  useEffect(() => {
    if (lookInput) {
      lookInput.value = Math.max(0, Math.min(100, lookValue));
    }
  }, [lookInput, lookValue]);

  useEffect(() => {
    if (successTrigger > 0 && successInput) {
      if (handsUpInput) handsUpInput.value = false;
      if (checkingInput) checkingInput.value = false;
      successInput.fire();
    }
  }, [successTrigger, successInput, handsUpInput, checkingInput]);

  useEffect(() => {
    if (failTrigger > 0 && failInput) {
      if (handsUpInput) handsUpInput.value = false;
      if (checkingInput) checkingInput.value = false;
      failInput.fire();
    }
  }, [failTrigger, failInput, handsUpInput, checkingInput]);

  const badge = STATUS_LABELS[status];

  return (
    <div
      className="archival-frame blueprint-canvas rounded-xl border overflow-hidden"
      style={{ borderColor: "var(--border-hairline)" }}
    >
      <div className="archival-bar">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="archival-dot"
            style={{ backgroundColor: badge.tone }}
            aria-hidden="true"
          />
          <span className="font-mono-tech text-[10px] font-bold" style={{ color: badge.tone }}>
            RIVE / {badge.code}
          </span>
        </div>
        <span className="text-[11px] font-medium truncate" style={{ color: "var(--ink-muted)" }}>
          {badge.vi}
        </span>
      </div>

      <div className="relative h-52 sm:h-56 w-full flex items-end justify-center pt-2 px-4 select-none">
        <div className="w-60 h-full" aria-hidden="true">
          <RiveComponent className="w-full h-full block" />
        </div>
      </div>

      <div
        className="px-3.5 py-1.5 border-t flex items-center justify-between gap-2 text-[10px]"
        style={{
          backgroundColor: "var(--bg-canvas)",
          borderColor: "var(--border-hairline)",
          color: "var(--ink-muted)",
        }}
      >
        <span className="font-mono-tech">STATE MACHINE: LOGIN MACHINE</span>
        <a
          href="https://rive.app/marketplace/2244-7248-animated-login-character/"
          target="_blank"
          rel="noreferrer"
          className="hover:underline underline-offset-2"
          style={{ color: "var(--ink-muted)" }}
        >
          Character: JcToon / dexterc (CC BY)
        </a>
      </div>
    </div>
  );
}
