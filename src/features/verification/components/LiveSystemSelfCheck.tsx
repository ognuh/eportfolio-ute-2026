"use client";

import React, { useCallback, useEffect, useState } from "react";
import { computeJwkThumbprintHex, type DidPublicKeyJwk } from "../utils/client-crypto";

interface SelfCheckState {
  status: "loading" | "ready" | "error";
  healthOk: boolean;
  storageEngine: string;
  dbLatencyMs: number | null;
  roundTripMs: number | null;
  keyThumbprint: string;
  keyId: string;
  webCryptoEd25519: boolean;
  checkedAt: string;
}

export function LiveSystemSelfCheck() {
  const [state, setState] = useState<SelfCheckState>({
    status: "loading",
    healthOk: false,
    storageEngine: "...",
    dbLatencyMs: null,
    roundTripMs: null,
    keyThumbprint: "",
    keyId: "",
    webCryptoEd25519: false,
    checkedAt: "",
  });

  const runProbe = useCallback(async () => {
    setState((prev) => ({ ...prev, status: "loading" }));
    const started = typeof performance !== "undefined" ? performance.now() : Date.now();
    try {
      const [healthRes, didRes] = await Promise.all([
        fetch("/api/health", { cache: "no-store" }),
        fetch("/.well-known/did.json", { cache: "no-store" }),
      ]);

      const roundTripMs = Math.max(
        1,
        Math.round((typeof performance !== "undefined" ? performance.now() : Date.now()) - started)
      );

      const healthJson = healthRes.ok
        ? ((await healthRes.json()) as {
            status?: string;
            storageEngine?: string;
            latencyMs?: number;
          })
        : null;

      const didJson = didRes.ok
        ? ((await didRes.json()) as {
            verificationMethod?: Array<{ id?: string; publicKeyJwk?: DidPublicKeyJwk }>;
          })
        : null;

      const vm = didJson?.verificationMethod?.[0];
      const jwk = vm?.publicKeyJwk;
      let keyThumbprint = "";
      let webCryptoEd25519 = false;

      if (jwk && globalThis.crypto?.subtle) {
        keyThumbprint = await computeJwkThumbprintHex(jwk);
        try {
          await globalThis.crypto.subtle.importKey(
            "jwk",
            { kty: jwk.kty, crv: jwk.crv, x: jwk.x, ext: true },
            { name: "Ed25519" },
            false,
            ["verify"]
          );
          webCryptoEd25519 = true;
        } catch {
          webCryptoEd25519 = false;
        }
      }

      setState({
        status: "ready",
        healthOk: healthJson?.status === "ok",
        storageEngine: healthJson?.storageEngine || "unknown",
        dbLatencyMs: typeof healthJson?.latencyMs === "number" ? healthJson.latencyMs : null,
        roundTripMs,
        keyThumbprint,
        keyId: vm?.id || "",
        webCryptoEd25519,
        checkedAt: new Date().toLocaleTimeString("vi-VN"),
      });
    } catch {
      setState((prev) => ({
        ...prev,
        status: "error",
        healthOk: false,
      }));
    }
  }, []);

  useEffect(() => {
    void runProbe();
  }, [runProbe]);

  return (
    <section
      aria-labelledby="live-self-check-heading"
      className="dossier-panel archival-frame p-5 space-y-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <p className="label-eyebrow text-[11px]" style={{ color: "var(--accent-seal)" }}>
            Live Infrastructure &amp; DID Telemetry
          </p>
          <h2
            id="live-self-check-heading"
            className="text-sm font-bold"
            style={{ color: "var(--ink-primary)" }}
          >
            Tự chẩn đoán hệ thống trực tiếp (/api/health &amp; /.well-known/did.json)
          </h2>
        </div>
        <button
          type="button"
          onClick={() => void runProbe()}
          disabled={state.status === "loading"}
          className="btn-secondary text-xs min-h-[36px] py-1 px-3"
        >
          {state.status === "loading" ? "Đang đo..." : "Đo lại trực tiếp"}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div
          className="rounded-md border p-3 space-y-0.5"
          style={{
            backgroundColor: "var(--bg-canvas)",
            borderColor: "var(--border-hairline)",
          }}
        >
          <p className="label-eyebrow text-[11px]" style={{ color: "var(--ink-muted)" }}>
            API &amp; DB Latency
          </p>
          <p
            className="font-mono-tech font-bold"
            style={{ color: state.healthOk ? "var(--accent-seal)" : "var(--ink-primary)" }}
          >
            {state.status === "loading"
              ? "..."
              : state.healthOk
                ? `OK (${state.dbLatencyMs ?? state.roundTripMs} ms)`
                : "ERROR"}
          </p>
          <p className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
            {state.roundTripMs ? `HTTP RTT: ${state.roundTripMs} ms` : "Đang kết nối"}
          </p>
        </div>

        <div
          className="rounded-md border p-3 space-y-0.5"
          style={{
            backgroundColor: "var(--bg-canvas)",
            borderColor: "var(--border-hairline)",
          }}
        >
          <p className="label-eyebrow text-[11px]" style={{ color: "var(--ink-muted)" }}>
            Kho lưu trữ thực tế
          </p>
          <p className="font-mono-tech font-bold" style={{ color: "var(--ink-primary)" }}>
            {state.storageEngine}
          </p>
          <p className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
            {state.checkedAt ? `Kiểm lúc ${state.checkedAt}` : "Đang đọc /api/health"}
          </p>
        </div>

        <div
          className="rounded-md border p-3 space-y-0.5"
          style={{
            backgroundColor: "var(--bg-canvas)",
            borderColor: "var(--border-hairline)",
          }}
        >
          <p className="label-eyebrow text-[11px]" style={{ color: "var(--ink-muted)" }}>
            JWK SHA-256 Thumbprint
          </p>
          <p
            className="font-mono-tech font-bold truncate"
            style={{ color: "var(--accent-seal)" }}
            title={state.keyThumbprint}
          >
            {state.keyThumbprint ? `${state.keyThumbprint.slice(0, 16)}...` : "..."}
          </p>
          <a
            href="/.well-known/did.json"
            className="text-[11px] font-mono-tech underline underline-offset-2"
            style={{ color: "var(--ink-muted)" }}
          >
            /.well-known/did.json
          </a>
        </div>

        <div
          className="rounded-md border p-3 space-y-0.5"
          style={{
            backgroundColor: "var(--bg-canvas)",
            borderColor: "var(--border-hairline)",
          }}
        >
          <p className="label-eyebrow text-[11px]" style={{ color: "var(--ink-muted)" }}>
            Trình duyệt WebCrypto
          </p>
          <p
            className="font-mono-tech font-bold"
            style={{ color: state.webCryptoEd25519 ? "var(--accent-seal)" : "var(--ink-primary)" }}
          >
            {state.status === "loading"
              ? "..."
              : state.webCryptoEd25519
                ? "Ed25519 Ready"
                : "Server Fallback"}
          </p>
          <p className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
            Zero-trust client verify
          </p>
        </div>
      </div>
    </section>
  );
}
