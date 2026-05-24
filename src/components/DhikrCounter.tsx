/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Check, RotateCcw, Zap } from "lucide-react";

interface DhikrCounterProps {
  key?: any;
  id: string;
  text: string;
  maxCount: number;
  description: string;
  theme: "parchment" | "emerald" | "charcoal" | "white";
  onComplete?: () => void;
}

export function DhikrCounter({
  id,
  text,
  maxCount,
  description,
  theme,
  onComplete
}: DhikrCounterProps) {
  const [currentCount, setCurrentCount] = useState(0);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);

  // Reset counter when ID changes (e.g., page change)
  useEffect(() => {
    setCurrentCount(0);
  }, [id]);

  const handleIncrement = (e: React.MouseEvent<HTMLDivElement>) => {
    if (currentCount >= maxCount) return;

    try {
      // Gentle subtle haptic or browser synth audio beat if possible
      if (typeof window !== "undefined" && window.speechSynthesis) {
        // Just visual triggers
      }
    } catch {
      // Ignored safely
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setRipples((prev) => [...prev, { id: Date.now(), x, y }]);

    const nextCount = currentCount + 1;
    setCurrentCount(nextCount);

    if (nextCount === maxCount && onComplete) {
      onComplete();
    }
  };

  const handleReset = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setCurrentCount(0);
  };

  // Color matching
  const getColors = () => {
    if (currentCount >= maxCount) {
      return {
        cardBg: theme === "emerald" ? "bg-emerald-900/40 border-emerald-500/50" : "bg-emerald-50 border-emerald-300",
        text: theme === "emerald" ? "text-emerald-300" : "text-emerald-800",
        btnColor: "bg-emerald-600 hover:bg-emerald-700 text-white",
        progressText: theme === "emerald" ? "text-emerald-400" : "text-emerald-600",
        beadActive: "bg-emerald-500 shadow-[0_0_8px_rgb(16,185,129)]"
      };
    }

    switch (theme) {
      case "emerald":
        return {
          cardBg: "bg-emerald-950/40 border-amber-500/15 hover:border-amber-500/30",
          text: "text-amber-100",
          btnColor: "bg-amber-600/20 active:bg-amber-600/40 text-amber-200 border border-amber-500/40",
          progressText: "text-amber-400/80",
          beadActive: "bg-amber-400 shadow-[0_0_8px_rgb(251,191,36)]"
        };
      case "charcoal":
        return {
          cardBg: "bg-slate-900/40 border-amber-500/10 hover:border-amber-500/25",
          text: "text-[#caa252]",
          btnColor: "bg-[#caa252]/15 active:bg-[#caa252]/30 text-amber-300 border border-[#caa252]/40",
          progressText: "text-amber-400/80",
          beadActive: "bg-[#caa252] shadow-[0_0_8px_#caa252]"
        };
      case "white":
        return {
          cardBg: "bg-slate-50 border-slate-200 hover:border-emerald-600/30",
          text: "text-slate-800",
          btnColor: "bg-emerald-50 active:bg-emerald-100 text-emerald-800 border border-emerald-200",
          progressText: "text-emerald-700/80",
          beadActive: "bg-emerald-600 shadow-[0_0_6px_rgb(5,150,105)]"
        };
      case "parchment":
      default:
        return {
          cardBg: "bg-amber-50/20 border-amber-800/10 hover:border-amber-800/20",
          text: "text-amber-950",
          btnColor: "bg-amber-800/10 active:bg-amber-800/20 text-amber-900 border border-amber-800/30",
          progressText: "text-amber-800/80",
          beadActive: "bg-amber-700 shadow-[0_0_6px_rgb(180,83,9)]"
        };
    }
  };

  const colors = getColors();
  const isCompleted = currentCount >= maxCount;

  return (
    <div
      id={`dhikr-card-${id}`}
      className={`relative p-5 rounded-2xl border transition-all duration-300 ${colors.cardBg} backdrop-blur-sm shadow-md overflow-hidden`}
    >
      {/* Decorative Top Left Rub-el-hizb badge */}
      <div className="absolute top-2 left-2 opacity-10 pointer-events-none">
        <Zap className="w-8 h-8 rotate-45 text-amber-300" />
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
        <div className="flex-1 direction-rtl">
          <p className={`font-serif font-bold text-center md:text-right leading-relaxed text-lg md:text-xl ${colors.text}`}>
            {text}
          </p>
          <p className="text-xs text-slate-400/80 text-center md:text-right mt-1 font-sans">
            {description}
          </p>
        </div>

        {/* Interactive Counting Area */}
        <div className="flex flex-col items-center justify-center min-w-[170px] border-t md:border-t-0 md:border-r border-slate-700/10 pt-4 md:pt-0 pr-0 md:pr-4">
          <div
            onClick={handleIncrement}
            className={`cursor-pointer select-none rounded-full w-24 h-24 flex flex-col items-center justify-center transition-all duration-300 relative overflow-hidden ${
              isCompleted ? "bg-emerald-600/10 shadow-[inner_0_0_12px_rgba(16,185,129,0.3)] border border-emerald-500" : colors.btnColor
            }`}
          >
            {/* Ripple Click Effect */}
            <AnimatePresence>
              {ripples.map((ripple) => (
                <motion.span
                  key={ripple.id}
                  initial={{ scale: 0, opacity: 0.5 }}
                  animate={{ scale: 2.5, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6 }}
                  className="absolute rounded-full bg-amber-430 pointer-events-none"
                  style={{
                    left: ripple.x - 24,
                    top: ripple.y - 24,
                    width: 48,
                    height: 48,
                    backgroundColor: "rgba(245, 158, 11, 0.4)"
                  }}
                  onAnimationComplete={() => {
                    setRipples((prev) => prev.filter((r) => r.id !== ripple.id));
                  }}
                />
              ))}
            </AnimatePresence>

            {/* Render subhah circles (beads) to visualize remaining */}
            <div className="absolute inset-2 flex items-center justify-center">
              <div className="w-full h-full relative rounded-full border border-slate-400/10">
                {Array.from({ length: maxCount }).map((_, i) => {
                  const angle = (i * 360) / maxCount;
                  const active = i < currentCount;
                  return (
                    <div
                      key={i}
                      className={`absolute w-2 h-2 rounded-full transform -translate-x-1/2 -translate-y-1/2 transition-colors duration-300 ${
                        active ? colors.beadActive : "bg-slate-400/20"
                      }`}
                      style={{
                        top: `${50 + 40 * Math.sin((angle * Math.PI) / 180)}%`,
                        left: `${50 + 40 * Math.cos((angle * Math.PI) / 180)}%`
                      }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Inner text or checkmark */}
            <AnimatePresence mode="wait">
              {isCompleted ? (
                <motion.div
                  key="check"
                  initial={{ scale: 0.3, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.3, opacity: 0 }}
                  className="flex flex-col items-center justify-center text-emerald-500"
                >
                  <Check className="w-7 h-7 stroke-[3px]" />
                  <span className="text-[10px] font-sans font-bold mt-1 text-emerald-600 uppercase tracking-widest">
                    تمّ بنجاح
                  </span>
                </motion.div>
              ) : (
                <motion.div
                  key="count"
                  className="flex flex-col items-center justify-center font-sans"
                >
                  <span className="text-2xl font-bold tracking-tighter">
                    {currentCount} <span className="text-sm font-normal text-slate-400">/ {maxCount}</span>
                  </span>
                  <span className="text-[10px] font-medium opacity-60 mt-0.5">انقر للتكرار</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex items-center gap-2 mt-2">
            <span className={`text-xs font-sans ${colors.progressText}`}>
              التكرار: {maxCount} مرات
            </span>
            {currentCount > 0 && (
              <button
                onClick={handleReset}
                title="إعادة تعيين الذكر الحالي"
                className="p-1 rounded-full hover:bg-slate-500/10 text-slate-400 hover:text-amber-500 transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
