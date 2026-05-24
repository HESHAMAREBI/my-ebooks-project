/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";

interface IslamicFrameProps {
  children: React.ReactNode;
  theme: "parchment" | "emerald" | "charcoal" | "white";
  pageNumber?: number;
  customPadding?: string;
}

export function IslamicFrame({ children, theme, pageNumber, customPadding }: IslamicFrameProps) {
  // Border colors based on theme
  const getThemeColors = () => {
    switch (theme) {
      case "emerald":
        return {
          bg: "bg-[#0b2416]",
          innerBg: "bg-[#06180e]",
          border: "border-amber-500/30",
          fillet: "border-amber-600",
          titleText: "text-amber-300",
          accentColor: "text-amber-400",
          cornerAccent: "fill-amber-400"
        };
      case "charcoal":
        return {
          bg: "bg-[#12161a]",
          innerBg: "bg-[#181d24]",
          border: "border-[#caa252]/20",
          fillet: "border-[#caa252]/60",
          titleText: "text-[#caa252]",
          accentColor: "text-amber-400",
          cornerAccent: "fill-[#caa252]"
        };
      case "white":
        return {
          bg: "bg-gray-50",
          innerBg: "bg-white",
          border: "border-emerald-600/20",
          fillet: "border-emerald-700",
          titleText: "text-emerald-900",
          accentColor: "text-emerald-700",
          cornerAccent: "fill-emerald-700"
        };
      case "parchment":
      default:
        return {
          bg: "bg-[#fcf8ee]",
          innerBg: "bg-[#fffdf7]",
          border: "border-amber-800/15",
          fillet: "border-amber-800/80",
          titleText: "text-amber-950",
          accentColor: "text-amber-800",
          cornerAccent: "fill-amber-800"
        };
    }
  };

  const colors = getThemeColors();

  return (
    <div
      id={`islamic-frame-${pageNumber || "generic"}`}
      className={`relative w-full h-full p-4 md:p-6 rounded-3xl transition-colors duration-500 shadow-2xl overflow-hidden ${colors.bg}`}
    >
      {/* Intricate Islamic Geometric Background Pattern */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-overlay">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="islamicGrid" width="60" height="60" patternUnits="userSpaceOnUse">
              <path
                d="M 30 0 L 60 30 L 30 60 L 0 30 Z M 0 0 L 30 30 L 0 60 Z M 60 0 L 30 30 L 60 60 Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <circle cx="30" cy="30" r="4" fill="currentColor" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#islamicGrid)" />
        </svg>
      </div>

      {/* Outer Border with Interwoven Ribbons similar to original manuscript */}
      <div className={`absolute inset-2 md:inset-4 rounded-2xl border-4 ${colors.border} pointer-events-none`} />

      {/* Decorative Ornate Corners (SVG) */}
      <div className="absolute top-2 left-2 md:top-4 md:left-4 w-10 h-10 md:w-14 md:h-14 pointer-events-none">
        <svg viewBox="0 0 100 100" className={`w-full h-full ${colors.cornerAccent} opacity-80`}>
          <path d="M0,0 L100,0 C100,50 50,100 0,100 Z" fill="none" strokeWidth="2" stroke="currentColor" />
          <path d="M10,10 L90,10 C90,45 45,90 10,90 Z" />
          <circle cx="35" cy="35" r="8" />
          <circle cx="20" cy="50" r="4" />
          <circle cx="50" cy="20" r="4" />
        </svg>
      </div>
      <div className="absolute top-2 right-2 md:top-4 md:right-4 w-10 h-10 md:w-14 md:h-14 rotate-90 pointer-events-none">
        <svg viewBox="0 0 100 100" className={`w-full h-full ${colors.cornerAccent} opacity-80`}>
          <path d="M0,0 L100,0 C100,50 50,100 0,100 Z" fill="none" strokeWidth="2" stroke="currentColor" />
          <path d="M10,10 L90,10 C90,45 45,90 10,90 Z" />
          <circle cx="35" cy="35" r="8" />
          <circle cx="20" cy="50" r="4" />
          <circle cx="50" cy="20" r="4" />
        </svg>
      </div>
      <div className="absolute bottom-2 left-2 md:bottom-4 md:left-4 w-10 h-10 md:w-14 md:h-14 -rotate-90 pointer-events-none">
        <svg viewBox="0 0 100 100" className={`w-full h-full ${colors.cornerAccent} opacity-80`}>
          <path d="M0,0 L100,0 C100,50 50,100 0,100 Z" fill="none" strokeWidth="2" stroke="currentColor" />
          <path d="M10,10 L90,10 C90,45 45,90 10,90 Z" />
          <circle cx="35" cy="35" r="8" />
          <circle cx="20" cy="50" r="4" />
          <circle cx="50" cy="20" r="4" />
        </svg>
      </div>
      <div className="absolute bottom-2 right-2 md:bottom-4 md:right-4 w-10 h-10 md:w-14 md:h-14 rotate-180 pointer-events-none">
        <svg viewBox="0 0 100 100" className={`w-full h-full ${colors.cornerAccent} opacity-80`}>
          <path d="M0,0 L100,0 C100,50 50,100 0,100 Z" fill="none" strokeWidth="2" stroke="currentColor" />
          <path d="M10,10 L90,10 C90,45 45,90 10,90 Z" />
          <circle cx="35" cy="35" r="8" />
          <circle cx="20" cy="50" r="4" />
          <circle cx="50" cy="20" r="4" />
        </svg>
      </div>

      {/* Inner Elegant Fillet Box */}
      <div
        className={`w-full h-full ${customPadding || "p-6 md:p-8"} rounded-xl border-2 border-double ${colors.fillet} transition-colors duration-500 overflow-y-auto ${colors.innerBg} relative z-10 flex flex-col justify-between`}
      >
        {children}
      </div>
    </div>
  );
}
