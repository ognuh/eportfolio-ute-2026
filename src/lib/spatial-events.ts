"use client";

import type { Quat } from "@/lib/physics";

export interface SpatialEntropyPayload {
  entropy: number; // 0 = intact, ~0.5 = SHA-256 avalanche
  tampered: boolean;
  source?: string;
}

export interface SpatialLabPayload {
  roughness?: number;
  noiseScale?: number;
  quat?: Quat;
  autoSpin?: boolean;
  reset?: boolean;
}

export interface SpatialSectionPayload {
  sectionId: string;
  sectionIndex: number; // 0..6 for M1..M7, 7 for verify/app views
}

export interface SpatialTelemetryPayload {
  fps: number;
  scrollVelocity: number;
  entropy: number;
  tampered: boolean;
  morphIndex: number;
  quat: Quat;
  webglActive: boolean;
}

export function emitSpatialEntropy(payload: SpatialEntropyPayload): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("ep:spatial-entropy", { detail: payload }));
}

export function emitSpatialLabUpdate(payload: SpatialLabPayload): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("ep:spatial-lab", { detail: payload }));
}

export function emitSpatialSection(payload: SpatialSectionPayload): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("ep:spatial-section", { detail: payload }));
}

export function emitSpatialHudToggle(open?: boolean): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("ep:spatial-hud-toggle", { detail: { open } }));
}

export function emitSpatialTelemetry(payload: SpatialTelemetryPayload): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("ep:spatial-telemetry", { detail: payload }));
}
