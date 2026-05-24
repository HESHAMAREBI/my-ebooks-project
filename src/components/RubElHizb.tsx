/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from "motion/react";

interface RubElHizbProps {
  number?: string | number;
  size?: number;
  className?: string;
  glow?: boolean;
}

export function RubElHizb({ number, size = 12, className = "", glow = false }: RubElHizbProps) {
  // Size conversion helper
  const sizeClasses = `w-${size} h-${size}`;

  return (
    <div
      id={`rub-el-hizb-${number || "static"}`}
      className={`relative flex items-center justify-center ${sizeClasses} ${className}`}
    >
      {/* Glow Effect */}
      {glow && (
        <motion.div
          animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 bg-amber-500/20 rounded-full blur-md"
        />
      )}

      {/* SVG 8-pointed Islamic Star */}
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full text-amber-500 drop-shadow-[0_2px_4px_rgba(0,0,0,0.15)]"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g className="origin-center transition-transform hover:rotate-12 duration-500">
          {/* Base Square 1 */}
          <rect x="20" y="20" width="60" height="60" rx="3" transform="rotate(0 50 50)" fill="currentColor" />
          {/* Base Square 2 (Rotated 45 deg) */}
          <rect x="20" y="20" width="60" height="60" rx="3" transform="rotate(45 50 50)" fill="currentColor" />
          
          {/* Inner cutout pattern */}
          <circle cx="50" cy="50" r="28" className="text-emerald-950 fill-current" />
          
          {/* Decorative Inner Golden Circle */}
          <circle cx="50" cy="50" r="24" fill="none" strokeWidth="2.5" stroke="#caa252" className="opacity-90" />
          
          {/* Dots in corners */}
          <circle cx="50" cy="12" r="2.5" fill="#caa252" />
          <circle cx="50" cy="88" r="2.5" fill="#caa252" />
          <circle cx="12" cy="50" r="2.5" fill="#caa252" />
          <circle cx="88" cy="50" r="2.5" fill="#caa252" />
        </g>
      </svg>

      {/* Optional Inner Page Number / Text */}
      {number !== undefined && (
        <span className="absolute text-amber-400 font-kufi font-bold text-xs md:text-sm select-none">
          {number}
        </span>
      )}
    </div>
  );
}
