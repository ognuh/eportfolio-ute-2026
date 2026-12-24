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
}

export function TeddyLoginMascot({
  isChecking,
  isHandsUp,
  lookValue,
  successTrigger,
  failTrigger,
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

  return (
    <div
      className="relative w-full h-44 sm:h-48 flex items-end justify-center select-none pointer-events-none"
      aria-hidden="true"
    >
      <div className="w-56 sm:w-60 h-full">
        <RiveComponent className="w-full h-full block" />
      </div>
    </div>
  );
}
