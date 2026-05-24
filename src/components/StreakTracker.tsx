/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Flame, Star, Award, Sparkles } from "lucide-react";

interface StreakTrackerProps {
  theme: "parchment" | "emerald" | "charcoal" | "white";
}

export function StreakTracker({ theme }: StreakTrackerProps) {
  const [streak, setStreak] = useState(0);
  const [lastReadDate, setLastReadDate] = useState<string | null>(null);

  useEffect(() => {
    try {
      const storedStreak = localStorage.getItem("hizb_streak_count");
      const storedLastRead = localStorage.getItem("hizb_last_read_date");

      if (storedStreak) setStreak(parseInt(storedStreak, 10));
      if (storedLastRead) setLastReadDate(storedLastRead);

      // Check if streak is broken
      if (storedLastRead) {
        const today = new Date().toISOString().split("T")[0];
        const lastRead = new Date(storedLastRead);
        const currentDate = new Date(today);
        const diffTime = Math.abs(currentDate.getTime() - lastRead.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays > 1) {
          // Streak broken! Reset to 0 (but keep same day grace period)
          localStorage.setItem("hizb_streak_count", "0");
          setStreak(0);
        }
      }
    } catch {
      // safe fallback
    }
  }, []);

  const completeDailyDhikr = () => {
    const today = new Date().toISOString().split("T")[0];
    if (lastReadDate === today) return; // Already counted today

    let newStreak = streak;
    if (lastReadDate) {
      const lastRead = new Date(lastReadDate);
      const currentDate = new Date(today);
      const diffTime = Math.abs(currentDate.getTime() - lastRead.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        newStreak += 1; // Consecutive days
      } else {
        newStreak = 1; // Broken streak or first active day
      }
    } else {
      newStreak = 1; // Init streak
    }

    localStorage.setItem("hizb_streak_count", newStreak.toString());
    localStorage.setItem("hizb_last_read_date", today);
    setStreak(newStreak);
    setLastReadDate(today);
  };

  // Expose completion function globally via custom event so App.tsx can trigger it!
  useEffect(() => {
    const handleCompletion = () => {
      completeDailyDhikr();
    };
    window.addEventListener("complete-daily-dhikr", handleCompletion);
    return () => {
      window.removeEventListener("complete-daily-dhikr", handleCompletion);
    };
  }, [streak, lastReadDate]);

  const getThemeColors = () => {
    switch (theme) {
      case "emerald":
        return {
          cardBg: "bg-emerald-950/50 border-amber-500/10",
          lblColor: "text-emerald-400",
          numColor: "text-amber-400",
          desc: "text-slate-300",
          iconColor: "text-amber-400"
        };
      case "charcoal":
        return {
          cardBg: "bg-slate-900/60 border-amber-500/15",
          lblColor: "text-amber-200/80",
          numColor: "text-amber-400",
          desc: "text-slate-300",
          iconColor: "text-[#caa252]"
        };
      case "white":
        return {
          cardBg: "bg-gradient-to-br from-emerald-50 to-amber-50/30 border-slate-200",
          lblColor: "text-emerald-800",
          numColor: "text-emerald-600",
          desc: "text-slate-600",
          iconColor: "text-amber-600"
        };
      case "parchment":
      default:
        return {
          cardBg: "bg-amber-50/30 border-amber-800/10",
          lblColor: "text-amber-950/80",
          numColor: "text-amber-800",
          desc: "text-amber-900/70",
          iconColor: "text-amber-700"
        };
    }
  };

  const colors = getThemeColors();

  return (
    <div
      id="daily-streak-card"
      className={`p-4 rounded-2xl border ${colors.cardBg} flex items-center justify-between gap-4 shadow-sm relative overflow-hidden`}
    >
      {/* Background Animated Particles */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <Sparkles className="w-16 h-16 absolute -right-4 -bottom-4 text-amber-500 animate-pulse" />
      </div>

      <div className="flex items-center gap-3 relative z-10">
        {/* Animated Incense/Praise Burner Icon */}
        <div className="relative">
          <motion.div
            animate={{
              scale: streak > 0 ? [1, 1.1, 1] : 1,
              rotate: streak > 0 ? [0, -5, 5, 0] : 0
            }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className={`w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center ${colors.iconColor}`}
          >
            {streak > 0 ? <Award className="w-6 h-6" /> : <Flame className="w-6 h-6 opacity-60" />}
          </motion.div>

          {/* Incense vape animation */}
          {streak > 0 && (
            <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 flex gap-1 pointer-events-none">
              <motion.div
                animate={{ y: [0, -10], opacity: [0, 0.7, 0], scale: [0.5, 1.2, 0.5] }}
                transition={{ duration: 2.2, repeat: Infinity, delay: 0 }}
                className="w-1 h-3 rounded-full bg-[#caa252]/40 filter blur-[0.5px]"
              />
              <motion.div
                animate={{ y: [0, -12], opacity: [0, 0.8, 0], scale: [0.4, 1, 0.4] }}
                transition={{ duration: 1.8, repeat: Infinity, delay: 0.5 }}
                className="w-1.5 h-4 rounded-full bg-amber-400/30 filter blur-[0.5px]"
              />
              <motion.div
                animate={{ y: [0, -9], opacity: [0, 0.6, 0], scale: [0.6, 1.1, 0.6] }}
                transition={{ duration: 2, repeat: Infinity, delay: 1 }}
                className="w-1 h-3 rounded-full bg-[#caa252]/40 filter blur-[0.5px]"
              />
            </div>
          )}
        </div>

        <div className="direction-rtl text-right">
          <h4 className={`text-sm font-bold ${colors.lblColor} font-sans flex items-center gap-1`}>
            الورد اليومي المتواصل
            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
          </h4>
          <p className={`text-xs ${colors.desc} font-sans mt-0.5`}>
            {streak > 0
              ? "داوم على الملازمة اليومية لتشملك بركات الحياطة."
              : "ابدأ وردك اليوم لتثبيت قفل الحصانة."}
          </p>
        </div>
      </div>

      <div className="text-center relative z-10 flex flex-col items-center">
        <span className={`text-3xl font-bold font-sans tracking-tight ${colors.numColor}`}>
          {streak}
        </span>
        <span className={`text-[10px] font-sans font-bold uppercase tracking-wider ${colors.lblColor}`}>
          يوماً
        </span>
      </div>
    </div>
  );
}
