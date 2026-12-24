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

export interface TeddyLoginMascotProps {
  isChecking: boolean;
  isHandsUp: boolean;
  lookValue: number;
  successTrigger: number;
  failTrigger: number;
  mood?: "default" | "error" | "success";
}

export function TeddyLoginMascot({
  isChecking,
  isHandsUp,
  lookValue,
  successTrigger,
  failTrigger,
  mood = "default",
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

  const ringColor =
    mood === "error"
      ? "var(--alert-crimson)"
      : mood === "success"
        ? "var(--accent-seal)"
        : "var(--border-hairline)";

  const haloBg =
    mood === "error" ? "var(--bg-alert)" : "var(--bg-seal)";

  return (
    <div
      className="mx-auto w-40 h-40 sm:w-44 sm:h-44 rounded-full overflow-hidden border-2 transition-colors duration-300 flex items-end justify-center select-none pointer-events-none pt-2"
      style={{
        backgroundColor: haloBg,
        borderColor: ringColor,
        boxShadow: "inset 0 -10px 24px -16px rgba(15, 76, 129, 0.28)",
      }}
      aria-hidden="true"
    >
      <div className="w-full h-full translate-y-1">
        <RiveComponent className="w-full h-full block" />
      </div>
    </div>
  );
}
