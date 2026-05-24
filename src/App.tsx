/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  BookOpen,
  Book,
  FileText,
  Sparkles,
  Info,
  Settings2,
  ArrowRight,
  ArrowLeft,
  Minus,
  Plus,
  RotateCcw,
  Wind,
  CheckCircle2,
  Bookmark,
  ChevronRight,
  Share2,
  Eye,
  EyeOff,
  User,
  Activity
} from "lucide-react";

import { HIZB_PAGES, HIZB_INTRODUCTION, HizbPage } from "./data";
import { IslamicFrame } from "./components/IslamicFrame";
import { RubElHizb } from "./components/RubElHizb";
import { DhikrCounter } from "./components/DhikrCounter";
import { StreakTracker } from "./components/StreakTracker";

// Strip Arabic vocalization diacritics
const stripTashkeel = (text: string) => {
  return text.replace(/[\u064B-\u0652\u0653\u0654\u0655\u0670]/g, "");
};

type ThemeType = "parchment" | "emerald" | "charcoal" | "white";
type ReadingMode = "introduction" | "booklet" | "scroll";

export default function App() {
  const [readingMode, setReadingMode] = useState<ReadingMode>("scroll");
  const [currentTheme, setCurrentTheme] = useState<ThemeType>("parchment");
  const [fontSize, setFontSize] = useState<number>(24); // in px for text body, responsive limits [18 - 40]
  const [showTashkeel, setShowTashkeel] = useState<boolean>(true);
  const [currentPageIndex, setCurrentPageIndex] = useState<number>(0);
  
  // Interactive Breathing Guide state
  const [isBreathingActive, setIsBreathingActive] = useState<boolean>(false);
  const [breathingPhase, setBreathingPhase] = useState<"inhale" | "hold" | "exhale">("inhale");
  const [breathingCountdown, setBreathingCountdown] = useState<number>(4);

  // Completed session alert overlay
  const [showCompletionOverlay, setShowCompletionOverlay] = useState<boolean>(false);
  // Track completed pages in this session
  const [readPages, setReadPages] = useState<Record<number, boolean>>({});

  // Navigation page controller
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Breathing intervals
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isBreathingActive) {
      timer = setInterval(() => {
        setBreathingCountdown((prev) => {
          if (prev <= 1) {
            // Next phase transition
            if (breathingPhase === "inhale") {
              setBreathingPhase("hold");
              return 4; // Hold for 4s
            } else if (breathingPhase === "hold") {
              setBreathingPhase("exhale");
              return 4; // Exhale for 4s
            } else {
              setBreathingPhase("inhale");
              return 4; // Inhale for 4s
            }
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isBreathingActive, breathingPhase]);

  // Handle local bookmark saving
  const [savedBookmark, setSavedBookmark] = useState<number | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("hizb_bookmark_page");
      if (stored) {
        setSavedBookmark(parseInt(stored, 10));
      }
    } catch {
      // ignore
    }
  }, []);

  const toggleBookmark = (pageNumber: number) => {
    try {
      if (savedBookmark === pageNumber) {
        localStorage.removeItem("hizb_bookmark_page");
        setSavedBookmark(null);
      } else {
        localStorage.setItem("hizb_bookmark_page", pageNumber.toString());
        setSavedBookmark(pageNumber);
      }
    } catch {
      // ignore
    }
  };

  const handlePageTrack = (pageNumber: number) => {
    setReadPages(p => ({ ...p, [pageNumber]: true }));
    
    // Check if finished page 6
    if (pageNumber === 6) {
      // Finished all pages? Or just page 6
      const allRead = HIZB_PAGES.every(page => readPages[page.pageNumber] || page.pageNumber === 6);
      if (allRead) {
        setShowCompletionOverlay(true);
        // Dispatch completion event for streak updater
        window.dispatchEvent(new Event("complete-daily-dhikr"));
      }
    }
  };

  // Reset progress helper
  const handleResetProgress = () => {
    setReadPages({});
    setCurrentPageIndex(0);
    setShowCompletionOverlay(false);
  };

  // Content render formatting with paragraph splitting
  const formatArabicContent = (text: string) => {
    const displayText = showTashkeel ? text : stripTashkeel(text);
    return displayText.split("\n").map((sentence, idx) => {
      // Replace the ۞ character with a beautiful inline Rub-el-hizb rosette or star
      const segments = sentence.split("۞");
      return (
        <p key={idx} className={`leading-relaxed text-center mb-6 font-amiri font-bold ${themeColors.textReading}`}>
          {segments.map((segment, segIdx) => (
            <span key={segIdx}>
              {segment}
              {segIdx < segments.length - 1 && (
                <span className="inline-flex mx-3 text-amber-500 font-extrabold select-none align-middle scale-110 drop-shadow-sm">
                  ۞
                </span>
              )}
            </span>
          ))}
        </p>
      );
    });
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: "حزب الإمام النووي الشريف",
        text: "اقرأ وتصفح حزب الحفظ والحياطة الشريف للإمام النووي بتصميم إسلامي راقي ومريح.",
        url: window.location.href,
      }).catch(() => {});
    } else {
      // Clipboard fallback
      navigator.clipboard.writeText(window.location.href);
      alert("تم نسخ رابط تطبيق حزب النووي بنجاح!");
    }
  };

  const currentThemeStyles = () => {
    switch (currentTheme) {
      case "emerald":
        return {
          bg: "bg-[#040e09] text-amber-100",
          accentBg: "bg-emerald-950/80 border-emerald-500/20",
          cardBg: "bg-[#06180e] border-[#caa252]/10",
          title: "text-amber-400",
          sidebarBg: "bg-[#030a06]/95 border-emerald-500/10",
          btnActive: "bg-emerald-800/80 text-[#caa252] border border-amber-500/30",
          btnHover: "hover:bg-emerald-900/40 text-emerald-200",
          textHero: "text-emerald-100",
          textBody: "text-emerald-200/90",
          textReading: "text-[#ffd166]",
          textMuted: "text-emerald-400/75",
          btnNormal: "bg-emerald-950/50 border border-emerald-800/60 text-emerald-300"
        };
      case "charcoal":
        return {
          bg: "bg-[#12161a] text-[#caa252]",
          accentBg: "bg-slate-900/80 border-slate-700/20",
          cardBg: "bg-[#141a21]/90 border-amber-500/10",
          title: "text-[#caa252]",
          sidebarBg: "bg-[#0b0d10]/95 border-slate-800",
          btnActive: "bg-amber-600/20 text-amber-300 border border-amber-500/40",
          btnHover: "hover:bg-slate-800/40 text-slate-300",
          textHero: "text-[#caa252]",
          textBody: "text-slate-300",
          textReading: "text-amber-300",
          textMuted: "text-slate-400",
          btnNormal: "bg-slate-900/50 border border-slate-700/60 text-[#caa252]"
        };
      case "white":
        return {
          bg: "bg-[#f3f4f6] text-emerald-950",
          accentBg: "bg-white border-slate-300",
          cardBg: "bg-white border-emerald-600/10",
          title: "text-emerald-900",
          sidebarBg: "bg-white border-slate-200",
          btnActive: "bg-emerald-600 text-white shadow-md",
          btnHover: "hover:bg-emerald-50 text-emerald-800",
          textHero: "text-slate-800",
          textBody: "text-slate-700",
          textReading: "text-emerald-950",
          textMuted: "text-slate-500",
          btnNormal: "bg-slate-100 border border-slate-300 text-slate-800"
        };
      case "parchment":
      default:
        return {
          bg: "bg-[#f5ebd3] text-amber-950",
          accentBg: "bg-[#fdf9f1] border-amber-800/15",
          cardBg: "bg-[#fffdf7] border-amber-800/10",
          title: "text-amber-950",
          sidebarBg: "bg-[#fcf8ee]/95 border-amber-800/10",
          btnActive: "bg-amber-900 text-amber-100 shadow-md",
          btnHover: "hover:bg-amber-100/60 text-amber-900",
          textHero: "text-amber-950/90",
          textBody: "text-amber-900/95",
          textReading: "text-[#2c1d11]",
          textMuted: "text-amber-900/70",
          btnNormal: "bg-[#f4ebd0] border border-amber-800/20 text-amber-950"
        };
    }
  };

  const themeColors = currentThemeStyles();

  return (
    <div
      id="main-app"
      dir="rtl"
      className={`min-h-screen transition-colors duration-500 ${themeColors.bg} font-sans pb-12 overflow-x-hidden`}
    >
      {/* Decorative Traditional Head Band */}
      <div className="w-full h-2 bg-gradient-to-r from-red-700 via-amber-500 to-green-700 animate-pulse relative z-50 shadow-md" />

      {/* Header Panel */}
      <header className="max-w-7xl mx-auto px-4 py-5 flex flex-col md:flex-row items-center justify-between gap-4 border-b border-amber-600/10 relative z-30">
        <div className="flex items-center gap-4">
          <RubElHizb glow={true} size={14} number="ن" className="scale-110" />
          <div>
            <h1 className="text-2xl md:text-3xl font-kufi font-bold text-amber-600 tracking-wide select-none drop-shadow-sm flex items-center gap-2">
              حزب الإمام النووي
              <span className="text-xs bg-amber-500/10 text-amber-600 dark:text-amber-400 px-3 py-1 rounded-full font-sans translate-y-[-2px]">
                مخطوطة تفاعلية
              </span>
            </h1>
            <p className={`text-xs ${themeColors.textMuted} font-sans mt-1`}>
              حزب الحفظ والحياطة والتوكل الشريف المأثور عن شيخ الإسلام
            </p>
          </div>
        </div>

        {/* Mode Selectors */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-amber-500/5 border border-amber-500/10">
          <button
            onClick={() => setReadingMode("introduction")}
            className={`cursor-pointer px-4 py-2 rounded-lg text-xs md:text-sm font-sans font-bold flex items-center gap-1.5 transition-all ${
              readingMode === "introduction" ? themeColors.btnActive : `text-slate-500 ${themeColors.btnHover}`
            }`}
          >
            <Info className="w-4 h-4" />
            عن الورد وفضائله
          </button>
          <button
            onClick={() => setReadingMode("booklet")}
            className={`cursor-pointer px-4 py-2 rounded-lg text-xs md:text-sm font-sans font-bold flex items-center gap-1.5 transition-all ${
              readingMode === "booklet" ? themeColors.btnActive : `text-slate-500 ${themeColors.btnHover}`
            }`}
          >
            <BookOpen className="w-4 h-4" />
            وضع الكتاب الشريف
          </button>
          <button
            onClick={() => setReadingMode("scroll")}
            className={`cursor-pointer px-4 py-2 rounded-lg text-xs md:text-sm font-sans font-bold flex items-center gap-1.5 transition-all ${
              readingMode === "scroll" ? themeColors.btnActive : `text-slate-500 ${themeColors.btnHover}`
            }`}
          >
            <FileText className="w-4 h-4" />
            السرد المستمر
          </button>
        </div>
      </header>

      {/* Main Container Layout */}
      <main className="max-w-7xl mx-auto px-4 mt-6 grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* RIGHT SIDEBAR: Configurations & Mindfulness Tools */}
        <aside className="lg:col-span-1 flex flex-col gap-6">
          
          {/* Daily Streak Card */}
          <StreakTracker theme={currentTheme} />

          {/* Setting Widget */}
          <div className={`p-5 rounded-2xl border ${themeColors.cardBg} transition-all duration-300 shadow-lg`}>
            <h3 className="text-md font-sans font-bold flex items-center gap-2 border-b border-amber-500/15 pb-3">
              <Settings2 className="w-4 h-4 text-amber-500 animate-spin-slow" />
              أدوات التلاوة والتحكم
            </h3>

            {/* Vocalization toggle */}
            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs font-sans font-bold">تفعيل التشكيل العربي</span>
              <button
                onClick={() => setShowTashkeel(!showTashkeel)}
                className={`cursor-pointer p-1.5 rounded-lg transition-all border ${
                  showTashkeel ? "bg-amber-500/10 border-amber-500 text-amber-600" : "bg-slate-500/10 border-slate-400/30 text-slate-400"
                }`}
                title={showTashkeel ? "إخفاء التشكيل" : "إظهار التشكيل"}
              >
                {showTashkeel ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>
            </div>

            {/* Font size controller */}
            <div className="mt-5 border-t border-amber-500/10 pt-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-sans font-bold">قياس خط الكتابة</span>
                <span className="text-xs font-sans font-bold text-amber-500">{fontSize}px</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setFontSize(Math.max(18, fontSize - 2))}
                  className="cursor-pointer p-1 rounded bg-slate-500/10 border border-slate-500/20 active:scale-95 text-slate-500"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <input
                  type="range"
                  min="18"
                  max="40"
                  step="2"
                  value={fontSize}
                  onChange={(e) => setFontSize(parseInt(e.target.value, 10))}
                  className="flex-grow accent-amber-500"
                />
                <button
                  onClick={() => setFontSize(Math.min(40, fontSize + 2))}
                  className="cursor-pointer p-1 rounded bg-slate-500/10 border border-slate-500/20 active:scale-95 text-slate-500"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Background Style manuscript selector */}
            <div className="mt-5 border-t border-amber-500/10 pt-4">
              <span className="text-xs font-sans font-bold block mb-3">نمط المخطوطة الروحية</span>
              <div className="grid grid-cols-2 gap-2">
                {(["parchment", "emerald", "charcoal", "white"] as ThemeType[]).map((thm) => (
                  <button
                    key={thm}
                    onClick={() => setCurrentTheme(thm)}
                    className={`cursor-pointer p-2 rounded-xl text-[10px] font-sans font-bold transition-all capitalize border flex items-center justify-center ${
                      currentTheme === thm
                        ? "border-amber-500 bg-amber-500/10 text-amber-500 font-bold"
                        : "border-slate-500/10 bg-slate-500/5 hover:bg-slate-500/10 text-slate-400"
                    }`}
                  >
                    {thm === "parchment" && "مخطوط ورق قديم"}
                    {thm === "emerald" && "أخضر زمردي"}
                    {thm === "charcoal" && "أسود ملكي"}
                    {thm === "white" && "بياض ناصع"}
                  </button>
                ))}
              </div>
            </div>

            {/* Bookmark fast travel */}
            {savedBookmark && (
              <div className="mt-5 border-t border-amber-500/10 pt-4">
                <span className="text-xs font-sans font-bold block mb-2">علامة قراءة محفوظة</span>
                <button
                  onClick={() => {
                    setReadingMode("booklet");
                    setCurrentPageIndex(savedBookmark - 1);
                  }}
                  className="cursor-pointer w-full py-2 px-3 rounded-xl bg-amber-500/10 text-amber-600 hover:bg-amber-500/20 text-xs font-sans font-bold flex items-center justify-between transition-all"
                >
                  <span className="flex items-center gap-1.5">
                    <Bookmark className="w-3.5 h-3.5 fill-amber-500" />
                    انتقال للصفحة {savedBookmark}
                  </span>
                  <ChevronRight className="w-4 h-4 translate-x-1" />
                </button>
              </div>
            )}

            <button
              onClick={handleShare}
              className="cursor-pointer w-full mt-5 py-2.5 rounded-xl text-xs font-sans font-bold flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 active:from-amber-600 active:to-amber-700 text-white shadow-md transition-all border border-amber-500"
            >
              <Share2 className="w-3.5 h-3.5" />
              مشاركة الورد مع الأصدقاء
            </button>
          </div>

          {/* MINDFULNESS TOOL: Islamic Breathing Guide */}
          <div className={`p-5 rounded-2xl border ${themeColors.cardBg} shadow-lg transition-all`}>
            <div className="flex items-center justify-between border-b border-amber-500/15 pb-3 mb-4">
              <h3 className="text-md font-sans font-bold flex items-center gap-2">
                <Wind className="w-4 h-4 text-emerald-500" />
                مداد السكينة والتنفس
              </h3>
              <button
                onClick={() => {
                  setIsBreathingActive(!isBreathingActive);
                  setBreathingPhase("inhale");
                  setBreathingCountdown(4);
                }}
                className={`cursor-pointer px-3 py-1 text-[10px] font-sans font-bold rounded-lg transition-all ${
                  isBreathingActive ? "bg-red-500 hover:bg-red-600 text-white" : "bg-emerald-600 hover:bg-emerald-700 text-white"
                }`}
              >
                {isBreathingActive ? "إيقاف" : "تهيئة بالمداد"}
              </button>
            </div>

            <p className={`text-xs ${themeColors.textMuted} font-sans text-right mb-4 leading-relaxed`}>
              خذ شهيقاً وزفيراً مستعيذاً بالله لتبعد ضوضاء النفس والملل قبل الغوص ببركات التلاوة المباركة.
            </p>

            {isBreathingActive ? (
              <div className="flex flex-col items-center justify-center py-4 bg-slate-500/5 rounded-2xl border border-slate-500/10">
                {/* Visual breath circle scaling with motion */}
                <motion.div
                  animate={{
                    scale: breathingPhase === "inhale" ? 1.4 : breathingPhase === "hold" ? 1.4 : 0.8
                  }}
                  transition={{ duration: 4, ease: "easeInOut" }}
                  className={`w-20 h-20 rounded-full flex items-center justify-center relative ${
                    breathingPhase === "inhale" ? "bg-emerald-600/20 text-emerald-300 border-2 border-emerald-500" :
                    breathingPhase === "hold" ? "bg-amber-500/20 text-amber-300 border-2 border-amber-500" :
                    "bg-blue-600/20 text-blue-300 border-2 border-blue-500"
                  }`}
                >
                  <span className="text-2xl font-sans font-bold">{breathingCountdown}</span>
                </motion.div>
                
                <span className="text-sm font-sans font-bold mt-4 text-amber-500">
                  {breathingPhase === "inhale" && "شَهِيق... (تنفس برحمة ورضا)"}
                  {breathingPhase === "hold" && "تَثْبِيْت... (امتداد الحفظ داخل الروح)"}
                  {breathingPhase === "exhale" && "زَفِير... (تطهير النفس من العبء)"}
                </span>
              </div>
            ) : (
              <div className="flex items-center justify-center h-20 bg-slate-500/5 rounded-2xl border border-slate-500/10 border-dashed">
                <span className="text-xs text-slate-400 font-sans italic">انقر للاستعداد والتهيؤ الروحي</span>
              </div>
            )}
          </div>
        </aside>

        {/* LEFT COMPONENT: Center reading Area */}
        <section className="lg:col-span-3">
          <AnimatePresence mode="wait">
            
            {/* Mode A: Welcome & Introduction Portal */}
            {readingMode === "introduction" && (
              <motion.div
                key="intro"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="flex flex-col gap-6"
              >
                {/* Visual Beautiful Cover Card Banner */}
                <div className={`p-6 md:p-8 rounded-3xl border ${themeColors.accentBg} text-right relative overflow-hidden flex flex-col items-center shadow-lg`}>
                  <div className="absolute top-2 right-2 opacity-5 scale-150">
                    <Book className="w-64 h-64 text-amber-500" />
                  </div>

                  {/* rub el hizb icon large */}
                  <RubElHizb glow={true} size={20} number="ﷺ" className="my-4" />

                  <h2 className="text-3xl md:text-4xl font-kufi font-bold text-amber-600 text-center mt-3">
                    حزب الحياطة والحفظ والتحصين
                  </h2>
                  <p className="text-sm font-sans font-semibold text-center mt-2 decoration-amber-500 opacity-90 max-w-xl text-slate-400">
                    المنسوب لشيخ الإسلام الإمام زكريا يحيى بن شرف النووي رضي الله عنه
                  </p>

                  <div className="w-24 h-0.5 bg-amber-500/30 my-6" />

                  <p className={`text-base font-serif leading-relaxed text-center max-w-2xl ${themeColors.textHero}`}>
                    {HIZB_INTRODUCTION.overview}
                  </p>

                  <div className="mt-8 flex flex-wrap gap-4 justify-center">
                    <button
                      onClick={() => setReadingMode("booklet")}
                      className="cursor-pointer px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-600 to-amber-700 active:from-amber-700 active:to-amber-800 text-white font-sans font-bold flex items-center gap-2 shadow-lg transition-transform active:scale-95"
                    >
                      <BookOpen className="w-4 h-4" />
                      ابدأ القراءة والتصفح الشريف
                    </button>
                    <button
                      onClick={() => setReadingMode("scroll")}
                      className={`cursor-pointer px-6 py-3 rounded-2xl font-sans font-bold flex items-center gap-2 border transition-all ${themeColors.btnNormal}`}
                    >
                      <FileText className="w-4 h-4" />
                      عرض السرد المتصل بالتكرار
                    </button>
                  </div>
                </div>

                {/* Benefits / Virtues Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 leading-relaxed">
                  <div className={`p-6 rounded-2xl border ${themeColors.cardBg} transition-all duration-300`}>
                    <h3 className="text-lg font-kufi font-bold text-amber-500 flex items-center gap-2 mb-4 border-b border-amber-500/10 pb-3">
                      <Sparkles className="w-4 h-4" />
                      فضائل وبركات الملازمة
                    </h3>
                    <ul className={`space-y-3 font-sans text-sm list-disc pr-5 ${themeColors.textBody}`}>
                      {HIZB_INTRODUCTION.benefits.map((benefit, idx) => (
                        <li key={idx} className="hover:text-amber-500 transition-colors">
                          {benefit}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className={`p-6 rounded-2xl border ${themeColors.cardBg} transition-all duration-300`}>
                    <h3 className="text-lg font-kufi font-bold text-amber-500 flex items-center gap-2 mb-4 border-b border-amber-500/10 pb-3">
                      <Bookmark className="w-4 h-4 text-emerald-500" />
                      إرشادات وآداب ملازمته
                    </h3>
                    <p className={`font-serif text-base leading-relaxed mb-4 ${themeColors.textBody}`}>
                      {HIZB_INTRODUCTION.instructions}
                    </p>
                    <div className={`p-4 bg-amber-500/5 rounded-xl border border-amber-500/10 text-xs font-sans flex items-start gap-2.5 ${themeColors.textBody} opacity-80`}>
                      <User className="w-4 h-4 text-amber-500 inline-block min-w-[16px] mt-0.5" />
                      <div>
                        <strong>عن المؤلف الشريف:</strong> ولد الإمام يحيى بن شرف النووي في قرية نوى ببلاد حوران الشام سنة 631 هـ، وهو إمام محدث وفقيه يلقب بمحرر مذهب الشافعية بكتبه الرصينة المنهاج والمجموع ورياض الصالحين وتحفة الإخوان الشريفة.
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Mode B: Booklet Mode (Interactive Page-by-page) */}
            {readingMode === "booklet" && (
              <motion.div
                key="booklet"
                initial={{ opacity: 0, x: -15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 15 }}
                className="flex flex-col gap-6"
              >
                {/* The Core Book Frame container */}
                <div className="h-[550px] md:h-[620px] w-full select-text relative">
                  <IslamicFrame
                    theme={currentTheme}
                    pageNumber={HIZB_PAGES[currentPageIndex].pageNumber}
                    customPadding={HIZB_PAGES[currentPageIndex].pageNumber === 1 ? "pt-1.5 pb-6 px-4 md:pt-2 md:pb-8 md:px-8" : undefined}
                  >
                    {/* Header bar inside pages */}
                    {HIZB_PAGES[currentPageIndex].pageNumber > 1 ? (
                      <div className="flex items-center justify-between border-b border-amber-500/10 pb-3 mb-5">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => toggleBookmark(HIZB_PAGES[currentPageIndex].pageNumber)}
                            className="cursor-pointer p-1.5 rounded-full hover:bg-slate-500/10 transition-all text-amber-500"
                            title={savedBookmark === HIZB_PAGES[currentPageIndex].pageNumber ? "إلغاء علامة القراءة" : "حفظ مواصلة القراءة"}
                          >
                            <Bookmark
                              className={`w-4 h-4 ${
                                savedBookmark === HIZB_PAGES[currentPageIndex].pageNumber ? "fill-amber-500" : ""
                              }`}
                            />
                          </button>
                          <span className="text-xs font-sans font-bold text-amber-600">
                            {HIZB_PAGES[currentPageIndex].title}
                          </span>
                        </div>
                        
                        {/* Rub-El-Hizb division stamp */}
                        <RubElHizb number={HIZB_PAGES[currentPageIndex].pageNumber} size={10} />
                      </div>
                    ) : (
                      <div className="flex items-center justify-between mb-3 text-xs text-amber-600/60 pb-1">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => toggleBookmark(1)}
                            className="cursor-pointer p-1 rounded-full hover:bg-slate-500/10 transition-all text-amber-500"
                            title={savedBookmark === 1 ? "إلغاء علامة القراءة" : "حفظ مواصلة القراءة"}
                          >
                            <Bookmark className={`w-3.5 h-3.5 ${savedBookmark === 1 ? "fill-amber-500" : ""}`} />
                          </button>
                          <span className="text-[10px] font-sans font-bold select-none opacity-85">
                            {HIZB_PAGES[0].title}
                          </span>
                        </div>
                        <RubElHizb number={1} size={8} />
                      </div>
                    )}

                    {/* Main Text Content Area */}
                    <div className="flex-grow flex flex-col justify-center overflow-y-auto px-1 md:px-4">
                      {/* Beautiful Large calligraphic style text */}
                      <div
                        className="font-amiri leading-relaxed text-right font-medium focus:outline-none select-text"
                        style={{ fontSize: `${fontSize}px` }}
                      >
                        {formatArabicContent(HIZB_PAGES[currentPageIndex].content)}
                      </div>

                      {/* Dhikr counters inside booklet if provided */}
                      {HIZB_PAGES[currentPageIndex].interactiveDhkr && (
                        <div className="mt-8 border-t border-amber-500/15 pt-6 space-y-4">
                          <h4 className="text-xs font-sans font-bold text-amber-500 flex items-center justify-center gap-1 mb-2">
                            <span>صِيَغُ الأكْرار بالتَّرداد الصَّحِيح:</span>
                          </h4>
                          {HIZB_PAGES[currentPageIndex].interactiveDhkr?.map((dhikr, dIdx) => (
                            <DhikrCounter
                              key={dIdx}
                              id={`${currentPageIndex}-${dIdx}`}
                              text={dhikr.text}
                              maxCount={dhikr.count}
                              description={dhikr.description}
                              theme={currentTheme}
                              onComplete={() => handlePageTrack(HIZB_PAGES[currentPageIndex].pageNumber)}
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Footer bar inside pages */}
                    <div className="flex items-center justify-between border-t border-amber-500/10 pt-4 mt-5">
                      <span className="text-xs font-sans text-slate-400">
                        الصفحة {HIZB_PAGES[currentPageIndex].pageNumber} من 6
                      </span>
                      {readPages[HIZB_PAGES[currentPageIndex].pageNumber] ? (
                        <span className="text-xs font-sans text-emerald-500 flex items-center gap-1 font-bold">
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          مقضية ومكتملة
                        </span>
                      ) : (
                        <button
                          onClick={() => handlePageTrack(HIZB_PAGES[currentPageIndex].pageNumber)}
                          className="cursor-pointer px-3 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 text-[10px] rounded-lg font-sans font-bold transition-all"
                        >
                          تحديد كمقروءة وحفظ
                        </button>
                      )}
                    </div>
                  </IslamicFrame>
                </div>

                {/* Flip Pages Control panel */}
                <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10">
                  <button
                    onClick={() => setCurrentPageIndex(Math.max(0, currentPageIndex - 1))}
                    disabled={currentPageIndex === 0}
                    className={`cursor-pointer px-4 py-2.5 rounded-xl text-xs md:text-sm font-sans font-black flex items-center gap-1.5 transition-all outline-none ${
                      currentPageIndex === 0
                        ? "opacity-40 cursor-not-allowed text-slate-500"
                        : "bg-amber-600 hover:bg-amber-700 text-white shadow-sm"
                    }`}
                  >
                    <ArrowRight className="w-4 h-4" /> {/* Right arrow corresponds to RTL "Previous" */}
                    الصفحة السابقة
                  </button>

                  <div className="flex items-center gap-1 bg-amber-500/10 px-4 py-1.5 rounded-xl">
                    {HIZB_PAGES.map((page, pIdx) => (
                      <button
                        key={page.pageNumber}
                        onClick={() => setCurrentPageIndex(pIdx)}
                        className={`cursor-pointer w-7 h-7 rounded-lg text-xs font-sans font-black transition-all ${
                          pIdx === currentPageIndex
                            ? "bg-amber-600 text-white font-bold"
                            : "bg-transparent text-slate-400 hover:text-amber-500"
                        }`}
                      >
                        {page.pageNumber}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => {
                      if (currentPageIndex < HIZB_PAGES.length - 1) {
                        setCurrentPageIndex(currentPageIndex + 1);
                      }
                    }}
                    disabled={currentPageIndex === HIZB_PAGES.length - 1}
                    className={`cursor-pointer px-4 py-2.5 rounded-xl text-xs md:text-sm font-sans font-black flex items-center gap-1.5 transition-all outline-none ${
                      currentPageIndex === HIZB_PAGES.length - 1
                        ? "opacity-40 cursor-not-allowed text-slate-500"
                        : "bg-amber-600 hover:bg-amber-700 text-white shadow-sm"
                    }`}
                  >
                    الصفحة التالية
                    <ArrowLeft className="w-4 h-4" /> {/* Left arrow corresponds to RTL "Next" */}
                  </button>
                </div>

                {/* Vocabulary Glossary for active page */}
                <div className={`p-6 rounded-2xl border ${themeColors.cardBg} transition-all duration-300`}>
                  <h3 className="text-md font-kufi font-bold text-amber-500 border-b border-amber-500/15 pb-2 mb-3">
                    معاني المفردات والفوائد (الصفحة {HIZB_PAGES[currentPageIndex].pageNumber})
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {HIZB_PAGES[currentPageIndex].vocabulary.map((vocab, vIdx) => (
                      <div key={vIdx} className="p-3 rounded-xl bg-slate-500/5 border border-slate-500/10 leading-relaxed">
                        <span className="font-serif font-extrabold text-[#caa252] block text-base border-b border-slate-400/5 pb-1 mb-1">
                          {vocab.word}
                        </span>
                        <p className="text-xs text-slate-600 dark:text-slate-300 font-sans leading-normal">
                          {vocab.meaning}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Mode C: Continuous Scroll Mode */}
            {readingMode === "scroll" && (
              <motion.div
                key="scroll"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="flex flex-col gap-6"
                ref={scrollContainerRef}
              >
                {/* Visual Header indicating Scroll feature */}
                <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/10 flex items-center justify-between text-xs font-sans">
                  <span className="text-slate-500">
                    يمكنك تنزيل المخطوط والنزول التفاعلي لقراءته كاملاً بالتتالي.
                  </span>
                  <button
                    onClick={() => {
                      if (scrollContainerRef.current) {
                        scrollContainerRef.current.scrollIntoView({ behavior: "smooth" });
                      }
                    }}
                    className="cursor-pointer text-amber-600 font-bold"
                  >
                    العودة للقِمة
                  </button>
                </div>

                {/* Render all 6 pages inside separate beautiful panels */}
                <div className="space-y-8 select-text">
                  {HIZB_PAGES.map((page) => (
                    <div key={page.pageNumber} className="relative">
                      {/* Rub el Hizb page indexer badge anchor at absolute left */}
                      <div className="absolute top-4 left-4 z-20">
                        <RubElHizb number={page.pageNumber} size={10} />
                      </div>

                      <IslamicFrame
                        theme={currentTheme}
                        pageNumber={page.pageNumber}
                        customPadding={page.pageNumber === 1 ? "pt-1.5 pb-6 px-4 md:pt-2 md:pb-8 md:px-8" : undefined}
                      >
                        {page.pageNumber > 1 ? (
                          <div className="flex items-center justify-between border-b border-amber-500/10 pb-3 mb-5">
                            <span className="text-sm font-kufi font-bold text-amber-600">
                              {page.title}
                            </span>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between mb-3 text-xs text-amber-600/60 pb-1">
                            <span className="text-[10px] font-sans font-bold select-none opacity-85">
                              {page.title}
                            </span>
                          </div>
                        )}

                        {/* Page body content */}
                        <div
                          className="font-amiri leading-relaxed text-right font-medium select-text"
                          style={{ fontSize: `${fontSize}px` }}
                        >
                          {formatArabicContent(page.content)}
                        </div>

                        {/* Dhikr counters inline inside list */}
                        {page.interactiveDhkr && (
                          <div className="mt-8 border-t border-amber-500/15 pt-6 space-y-4">
                            {page.interactiveDhkr.map((dhikr, dIdx) => (
                              <DhikrCounter
                                key={dIdx}
                                id={`scroll-${page.pageNumber}-${dIdx}`}
                                text={dhikr.text}
                                maxCount={dhikr.count}
                                description={dhikr.description}
                                theme={currentTheme}
                                onComplete={() => handlePageTrack(page.pageNumber)}
                              />
                            ))}
                          </div>
                        )}

                        {/* Vocab helper */}
                        <div className="mt-6 border-t border-amber-500/10 pt-4">
                          <span className="text-xs font-sans font-bold text-[#caa252] block mb-2">مفرادات مفتاحية:</span>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            {page.vocabulary.map((vocab, vIdx) => (
                              <div key={vIdx} className="text-xs p-2 bg-slate-500/5 rounded-lg border border-slate-500/10">
                                <strong>{vocab.word} :</strong> <span className="opacity-85">{vocab.meaning}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="mt-4 flex justify-between items-center text-[10px] text-slate-400">
                          <span>الصفحة الرمزية {page.pageNumber}</span>
                          {readPages[page.pageNumber] ? (
                            <span className="text-emerald-500 font-bold flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" /> مقضية مكملة
                            </span>
                          ) : (
                            <button
                              onClick={() => handlePageTrack(page.pageNumber)}
                              className="cursor-pointer font-bold hover:text-amber-500"
                            >
                              تعليم كمقرورة وحفظ
                            </button>
                          )}
                        </div>
                      </IslamicFrame>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </main>

      {/* FOOTER BRANDS */}
      <footer className="max-w-7xl mx-auto px-4 mt-16 pt-8 border-t border-amber-500/10 text-center text-xs text-slate-400">
        <p className="font-sans leading-relaxed">
          تم تصميم هذا الكتاب الإلكتروني المبارك لتمكين ملازمة أذكار "حزب الإمام النووي" بيسر وسرور تاما.
        </p>
        <p className="font-sans mt-2 opacity-80 flex items-center justify-center gap-1">
          <span>مكتبة الحفظ الروحية الرقمية الشريفة</span> • 🔱 ٢٠٢٦ م
        </p>
      </footer>

      {/* Elegant Completion Overlay celebrate modal */}
      <AnimatePresence>
        {showCompletionOverlay && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="max-w-lg w-full bg-[#0b2416] border-2 border-[#caa252] p-8 rounded-3xl shadow-2xl text-center relative overflow-hidden"
            >
              {/* SVG 8-pointed star in background decoration */}
              <div className="absolute inset-0 opacity-5 pointer-events-none transform scale-150">
                <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                  <path d="M 0 0 L 100 100 M 100 0 L 0 100" stroke="currentColor" strokeWidth="5" />
                </svg>
              </div>

              <div className="flex flex-col items-center">
                <div className="w-20 h-20 rounded-full bg-amber-500/1s border border-amber-500/50 flex items-center justify-center text-amber-500 mb-4 animate-bounce">
                  <Sparkles className="w-10 h-10" />
                </div>

                <h2 className="text-2xl md:text-3xl font-kufi font-bold text-amber-400 mb-2">
                  تَقَبَّلَ اللهُ صَالِحَ أَعْمَالِكُمْ
                </h2>
                
                <p className="text-sm font-sans text-emerald-200 mt-1 mb-6 leading-relaxed">
                  هنيئاً لكم إتمام تلاوة وملازمة "حزب الحفظ والحياطة الشريف" لليوم بنجاح! تمّ تسجيل وردكم وإضافته للمتتالية المتواصلة لثبات القفل والحفظ بإذن الله مجيد.
                </p>

                {/* Subhah counting animation */}
                <div className="py-3 px-6 bg-emerald-950/60 rounded-xl border border-emerald-500/20 text-xs font-sans text-amber-200/90 mb-6 font-bold">
                  🔐 مفاتيحها: لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللهِ الْعَلِيِّ الْعَظِيمِ
                </div>

                <div className="flex gap-4 w-full">
                  <button
                    onClick={() => setShowCompletionOverlay(false)}
                    className="cursor-pointer flex-1 py-3 rounded-xl bg-amber-600 hover:bg-amber-700 active:scale-95 text-white text-xs md:text-sm font-sans font-bold transition-all border border-amber-500"
                  >
                    متابعة ومطالعة الفوائد
                  </button>
                  <button
                    onClick={handleResetProgress}
                    className="cursor-pointer py-3 px-5 rounded-xl bg-emerald-950/40 text-emerald-400 hover:bg-emerald-950/60 text-xs font-sans font-bold border border-emerald-500/30 transition-all"
                  >
                    إعادة التلاوة الشريفة
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
