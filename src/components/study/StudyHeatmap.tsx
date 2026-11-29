"use client";

import React, { useState } from "react";
import { DailyStudyLog } from "@/types";
import { Flame, CheckCircle, Clock } from "lucide-react";

interface StudyHeatmapProps {
  studyDates: Record<string, DailyStudyLog>;
  daysCount?: number;
}

export function StudyHeatmap({ studyDates, daysCount = 35 }: StudyHeatmapProps) {
  const [hoveredDay, setHoveredDay] = useState<{
    date: string;
    minutes: number;
    sessions: number;
  } | null>(null);

  // Generate last N days ending today
  const today = new Date();
  const days: { dateStr: string; dayLabel: string; log?: DailyStudyLog }[] = [];

  for (let i = daysCount - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    const dayLabel = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    days.push({
      dateStr,
      dayLabel,
      log: studyDates[dateStr]
    });
  }

  const getIntensityClass = (minutes: number) => {
    if (minutes === 0) return "bg-slate-800/60 border-slate-700/50 hover:border-slate-500";
    if (minutes < 25) return "bg-cyan-950/70 border-cyan-800/60 hover:border-cyan-400 text-cyan-300";
    if (minutes < 50) return "bg-cyan-700/80 border-cyan-500/80 hover:border-cyan-300 text-white shadow-[0_0_8px_rgba(6,182,212,0.3)]";
    if (minutes < 90) return "bg-violet-600 border-violet-400 hover:border-violet-200 text-white shadow-[0_0_10px_rgba(139,92,246,0.4)]";
    return "bg-gradient-to-tr from-emerald-500 to-cyan-400 border-emerald-300 text-white shadow-[0_0_12px_rgba(16,185,129,0.5)]";
  };

  return (
    <div className="p-5 rounded-2xl glass-card border border-violet-500/20 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Flame className="h-4 w-4 text-amber-400" />
            <span>Study Activity Heatmap</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Consistent study sessions of 20+ minutes count toward your daily streak.
          </p>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-mono">
          <span>Less</span>
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-slate-800 border border-slate-700" />
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-cyan-950 border border-cyan-800" />
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-cyan-700 border border-cyan-500" />
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-violet-600 border border-violet-400" />
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-emerald-500 border border-emerald-300" />
          <span>More</span>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-7 sm:grid-cols-7 md:grid-cols-7 gap-2 pt-2">
        {days.map((item) => {
          const minutes = item.log ? (item.log.minutesStudied || item.log.minutes || 0) : 0;
          const sessions = item.log ? (item.log.sessionsCount || item.log.sessionIds?.length || 0) : 0;
          const isQualifying = minutes >= 20;

          return (
            <div
              key={item.dateStr}
              onMouseEnter={() =>
                setHoveredDay({ date: item.dayLabel, minutes, sessions })
              }
              onMouseLeave={() => setHoveredDay(null)}
              className={`h-11 rounded-xl border transition-all duration-200 cursor-pointer flex flex-col items-center justify-center p-1 relative group ${getIntensityClass(
                minutes
              )}`}
            >
              <span className="text-[10px] font-mono opacity-80 leading-none">
                {item.dayLabel.split(" ")[1]}
              </span>
              {minutes > 0 ? (
                <span className="text-[9px] font-bold mt-0.5 leading-none">
                  {minutes}m
                </span>
              ) : (
                <span className="text-[8px] text-slate-500 leading-none mt-0.5">-</span>
              )}

              {isQualifying && (
                <div className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-amber-400" />
              )}
            </div>
          );
        })}
      </div>

      {/* Dynamic Hover Tooltip / Status Footer */}
      <div className="h-6 flex items-center justify-between text-xs font-mono text-slate-300 px-1 border-t border-slate-800/60 pt-2">
        {hoveredDay ? (
          <div className="flex items-center gap-3">
            <span className="text-cyan-400 font-semibold">{hoveredDay.date}:</span>
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3 text-violet-400" />
              <span>{hoveredDay.minutes} minutes</span>
            </span>
            <span className="text-slate-500">•</span>
            <span>{hoveredDay.sessions} sessions</span>
            {hoveredDay.minutes >= 20 ? (
              <span className="text-emerald-400 text-[11px] font-sans font-medium flex items-center gap-1">
                <CheckCircle className="h-3 w-3" /> Streak Qualified
              </span>
            ) : (
              <span className="text-slate-500 text-[11px]">Under 20m threshold</span>
            )}
          </div>
        ) : (
          <div className="text-slate-400 text-[11px] font-sans">
            Hover over any day to see study minutes and streak qualification.
          </div>
        )}
      </div>
    </div>
  );
}

