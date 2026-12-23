"use client";

import React from "react";
import type { Locale } from "@/types/portfolio";

export interface RadarPoint {
  domainCode: number;
  label: string;
  fullTitle: string;
  score: number;
  maxScale: number;
}

interface CompetencyRadarChartProps {
  chartData: RadarPoint[];
  selectedDomain: number;
  onSelectDomain: (domainCode: number) => void;
  isDark: boolean;
  reducedMotion: boolean;
  locale: Locale;
}

const CX = 170;
const CY = 124;
const MAX_R = 78;
const RINGS = [2, 4, 6, 8];

function polarPoint(index: number, total: number, radius: number) {
  const angle = -Math.PI / 2 + (index * 2 * Math.PI) / total;
  return {
    x: CX + radius * Math.cos(angle),
    y: CY + radius * Math.sin(angle),
  };
}

function getLabelAnchor(index: number) {
  // 0: top, 1: top-right, 2: bottom-right, 3: bottom, 4: bottom-left, 5: top-left
  switch (index) {
    case 0:
      return { x: CX, y: 18, anchor: "middle" as const };
    case 1:
      return { x: CX + 79, y: 77, anchor: "start" as const };
    case 2:
      return { x: CX + 79, y: 162, anchor: "start" as const };
    case 3:
      return { x: CX, y: 221, anchor: "middle" as const };
    case 4:
      return { x: CX - 79, y: 162, anchor: "end" as const };
    case 5:
      return { x: CX - 79, y: 77, anchor: "end" as const };
    default:
      return { x: CX, y: 18, anchor: "middle" as const };
  }
}

export function CompetencyRadarChart({
  chartData,
  selectedDomain,
  onSelectDomain,
  isDark,
  reducedMotion,
  locale,
}: CompetencyRadarChartProps) {
  const count = chartData.length || 6;
  const strokeAccent = isDark ? "#60A5FA" : "#0F4C81";
  const fillAccent = isDark ? "rgba(96, 165, 250, 0.22)" : "rgba(15, 76, 129, 0.14)";
  const gridColor = isDark ? "#2a2b34" : "#dde2ea";
  const labelPrimary = isDark ? "#e5e7eb" : "#1f2937";
  const labelMuted = isDark ? "#9ca3af" : "#64748b";

  const dataVertices = chartData.map((pt, idx) => {
    const ratio = Math.max(0, Math.min(1, pt.score / (pt.maxScale || 8)));
    return {
      ...pt,
      ...polarPoint(idx, count, ratio * MAX_R),
      axisEnd: polarPoint(idx, count, MAX_R),
      labelMeta: getLabelAnchor(idx),
    };
  });

  const polygonPoints = dataVertices.map((v) => `${v.x.toFixed(1)},${v.y.toFixed(1)}`).join(" ");

  return (
    <svg
      viewBox="0 0 340 246"
      className="w-full h-full select-none"
      role="img"
      aria-label={
        locale === "vi"
          ? "Biểu đồ Radar 6 miền năng lực số Thông tư 02/2025, chạm từng đỉnh để đối chiếu minh chứng"
          : "6-domain Circular 02/2025 competency radar chart, click any vertex to inspect proofs"
      }
    >
      {/* Concentric hexagonal grid rings (2, 4, 6, 8) */}
      {RINGS.map((ringVal) => {
        const r = (ringVal / 8) * MAX_R;
        const pts = Array.from({ length: count }, (_, idx) => {
          const p = polarPoint(idx, count, r);
          return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
        }).join(" ");
        return (
          <polygon
            key={ringVal}
            points={pts}
            fill={ringVal === 8 ? (isDark ? "rgba(255,255,255,0.015)" : "rgba(15,76,129,0.02)") : "none"}
            stroke={gridColor}
            strokeWidth={ringVal === 8 ? 1.2 : 0.85}
            strokeDasharray={ringVal === 8 ? undefined : "2 2"}
          />
        );
      })}

      {/* Radial axis spokes */}
      {dataVertices.map((v) => (
        <line
          key={`axis-${v.domainCode}`}
          x1={CX}
          y1={CY}
          x2={v.axisEnd.x.toFixed(1)}
          y2={v.axisEnd.y.toFixed(1)}
          stroke={gridColor}
          strokeWidth={0.85}
        />
      ))}

      {/* Subtle scale markers along top axis */}
      {[4, 8].map((tick) => {
        const y = CY - (tick / 8) * MAX_R;
        return (
          <text
            key={tick}
            x={CX + 4}
            y={y + 3}
            fontSize="9"
            fill={labelMuted}
            className="font-mono-tech"
          >
            {tick}
          </text>
        );
      })}

      {/* Data polygon */}
      <polygon
        points={polygonPoints}
        fill={fillAccent}
        stroke={strokeAccent}
        strokeWidth={2}
        strokeLinejoin="round"
        style={{
          transition: reducedMotion ? "none" : "all 220ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      />

      {/* Interactive domain vertices and tightly aligned labels + scores */}
      {dataVertices.map((v) => {
        const isActive = v.domainCode === selectedDomain;

        return (
          <React.Fragment key={v.domainCode}>
            <g
              role="button"
              tabIndex={0}
              data-domain={v.domainCode}
              aria-label={`${v.fullTitle}: ${v.score}/8`}
              aria-pressed={isActive}
              onClick={() => onSelectDomain(v.domainCode)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectDomain(v.domainCode);
                }
              }}
              className="cursor-pointer focus:outline-none"
            >
              <title>{`${v.fullTitle} (${v.score}/8)`}</title>
              <circle cx={v.x} cy={v.y} r={16} fill="transparent" />
              {isActive && (
                <circle
                  cx={v.x}
                  cy={v.y}
                  r={9.5}
                  fill={fillAccent}
                  stroke={strokeAccent}
                  strokeWidth={1.2}
                />
              )}
              <circle
                cx={v.x}
                cy={v.y}
                r={isActive ? 4.8 : 3.6}
                fill={isActive ? strokeAccent : isDark ? "#0e0e10" : "#ffffff"}
                stroke={strokeAccent}
                strokeWidth={2}
              />
            </g>

            <g
              onClick={() => onSelectDomain(v.domainCode)}
              className="cursor-pointer"
            >
              <text
                x={v.labelMeta.x}
                y={v.labelMeta.y}
                textAnchor={v.labelMeta.anchor}
                fontSize="11"
                fontWeight={isActive ? 700 : 600}
                fill={isActive ? strokeAccent : labelPrimary}
              >
                {v.label}
              </text>
              <text
                x={v.labelMeta.x}
                y={v.labelMeta.y + 13}
                textAnchor={v.labelMeta.anchor}
                fontSize="10.5"
                fontWeight={isActive ? 700 : 500}
                fill={isActive ? strokeAccent : labelMuted}
                className="font-mono-tech"
              >
                {v.score}/8
              </text>
            </g>
          </React.Fragment>
        );
      })}
    </svg>
  );
}
