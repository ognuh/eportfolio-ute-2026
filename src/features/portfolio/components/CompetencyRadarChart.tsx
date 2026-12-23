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

const CX = 160;
const CY = 128;
const MAX_R = 82;
const RINGS = [2, 4, 6, 8];

function polarPoint(index: number, total: number, radius: number) {
  const angle = -Math.PI / 2 + (index * 2 * Math.PI) / total;
  return {
    x: CX + radius * Math.cos(angle),
    y: CY + radius * Math.sin(angle),
  };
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
  const fillAccent = isDark ? "rgba(96, 165, 250, 0.22)" : "rgba(15, 76, 129, 0.16)";
  const gridColor = isDark ? "#2a2b34" : "#dde2ea";
  const labelMuted = isDark ? "#c9ced6" : "#333b48";

  const dataVertices = chartData.map((pt, idx) => {
    const ratio = Math.max(0, Math.min(1, pt.score / (pt.maxScale || 8)));
    return {
      ...pt,
      ...polarPoint(idx, count, ratio * MAX_R),
      axisEnd: polarPoint(idx, count, MAX_R),
      labelPos: polarPoint(idx, count, MAX_R + 22),
    };
  });

  const polygonPoints = dataVertices.map((v) => `${v.x.toFixed(1)},${v.y.toFixed(1)}`).join(" ");

  return (
    <svg
      viewBox="0 0 320 256"
      className="w-full h-full select-none overflow-visible"
      role="img"
      aria-label={
        locale === "vi"
          ? "Biểu đồ Radar 6 miền năng lực số Thông tư 02/2025, bấm vào từng đỉnh để xem minh chứng"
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
            fill="none"
            stroke={gridColor}
            strokeWidth={ringVal === 8 ? 1.2 : 0.9}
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
          strokeWidth={0.9}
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
            fill={isDark ? "#8e95a2" : "#64748b"}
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

      {/* Interactive domain vertices and clickable labels */}
      {dataVertices.map((v) => {
        const isActive = v.domainCode === selectedDomain;
        const textAnchor =
          Math.abs(v.labelPos.x - CX) < 8
            ? "middle"
            : v.labelPos.x > CX
              ? "start"
              : "end";
        const dy = v.labelPos.y < CY - MAX_R * 0.7 ? -2 : v.labelPos.y > CY + MAX_R * 0.7 ? 10 : 4;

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
              {/* Generous hit target centered exactly on vertex */}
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
            <text
              x={v.labelPos.x}
              y={v.labelPos.y + dy}
              textAnchor={textAnchor}
              fontSize="11"
              fontWeight={isActive ? 700 : 500}
              fill={isActive ? strokeAccent : labelMuted}
              onClick={() => onSelectDomain(v.domainCode)}
              className="cursor-pointer"
            >
              {v.label}
            </text>
          </React.Fragment>
        );
      })}
    </svg>
  );
}
