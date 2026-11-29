"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useDemoStore } from "@/lib/demo/DemoContext";
import { StudyNavbar } from "@/components/study/StudyNavbar";
import { StudyHeatmap } from "@/components/study/StudyHeatmap";
import { CreateSessionModal } from "@/components/study/CreateSessionModal";
import { STUDY_STREAK_MILESTONES } from "@/lib/algorithms/studyCircles";
import {
  Flame,
  Award,
  Calendar,
  Clock,
  Sparkles,
  CheckCircle2,
  Lock,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  Heart,
  Trophy
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function StudyStreaksPage() {
  const { studyStreak, currentUser } = useDemoStore();
  const [createModalOpen, setCreateModalOpen] = useState(false);

  const unlockedMilestoneIds = studyStreak.unlockedMilestones || [];

  // 7-day weekly review
  const today = new Date();
  const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((label, idx) => {
    const d = new Date(today);
    // Find monday of current week
    const dayOfWeek = today.getDay(); // 0 is Sunday, 1 is Monday
    const distanceToMonday = (dayOfWeek + 6) % 7;
    d.setDate(today.getDate() - distanceToMonday + idx);
    const dateStr = d.toISOString().split("T")[0];
    const log = studyStreak.studyDates?.[dateStr];
    const minutes = log ? (log.minutesStudied || log.minutes || 0) : 0;
    const isQualifying = minutes >= 20;
    const isPastOrToday = d <= today;

    return {
      label,
      dateStr,
      minutes,
      isQualifying,
      isPastOrToday
    };
  });

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      <StudyNavbar onOpenCreateModal={() => setCreateModalOpen(true)} />

      {/* Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-heading font-bold text-white tracking-wide">
          Study Streaks & Habit Tracker
        </h2>
        <p className="text-xs sm:text-sm text-slate-400">
          Consistency beats intensity. Study at least 20 minutes a day to sustain your streak.
        </p>
      </div>

      {/* Hero Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Current Active Streak */}
        <div className="p-6 rounded-2xl glass-card border border-amber-500/40 bg-gradient-to-b from-amber-950/30 via-cyber-dark to-slate-950 flex flex-col justify-between shadow-[0_0_20px_rgba(245,158,11,0.15)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-amber-400 uppercase tracking-wider">
              Current Streak
            </span>
            <Flame className="h-6 w-6 text-amber-400 animate-pulse" />
          </div>
          <div className="my-4">
            <div className="text-4xl font-extrabold text-white flex items-baseline gap-2">
              <span>{studyStreak.currentStreak}</span>
              <span className="text-sm font-medium text-amber-300">Days</span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Active uninterrupted study days
            </p>
          </div>
          <div className="text-[11px] text-emerald-400 flex items-center gap-1.5 font-medium">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Streak alive for today</span>
          </div>
        </div>

        {/* Longest Streak Record */}
        <div className="p-6 rounded-2xl glass-card border border-violet-500/30 bg-gradient-to-b from-violet-950/20 to-cyber-dark flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-violet-400 uppercase tracking-wider">
              Longest Record
            </span>
            <ShieldCheck className="h-6 w-6 text-violet-400" />
          </div>
          <div className="my-4">
            <div className="text-4xl font-extrabold text-white flex items-baseline gap-2">
              <span>{studyStreak.longestStreak}</span>
              <span className="text-sm font-medium text-violet-300">Days</span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Personal best consistency record
            </p>
          </div>
          <div className="text-[11px] text-slate-400">
            Never lost on streak resets
          </div>
        </div>

        {/* Total Time Studied */}
        <div className="p-6 rounded-2xl glass-card border border-cyan-500/30 bg-gradient-to-b from-cyan-950/20 to-cyber-dark flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-cyan-400 uppercase tracking-wider">
              Time In Flow
            </span>
            <Clock className="h-6 w-6 text-cyan-400" />
          </div>
          <div className="my-4">
            <div className="text-4xl font-extrabold text-white flex items-baseline gap-2">
              <span>{(studyStreak.totalStudyMinutes / 60).toFixed(1)}</span>
              <span className="text-sm font-medium text-cyan-300">Hours</span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {studyStreak.totalStudyMinutes} total focused minutes
            </p>
          </div>
          <div className="text-[11px] text-slate-400 font-mono">
            {studyStreak.completedSessionsCount} sessions completed
          </div>
        </div>

        {/* Milestones Unlocked */}
        <div className="p-6 rounded-2xl glass-card border border-fuchsia-500/30 bg-gradient-to-b from-fuchsia-950/20 to-cyber-dark flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-fuchsia-400 uppercase tracking-wider">
              Badges Earned
            </span>
            <Award className="h-6 w-6 text-fuchsia-400" />
          </div>
          <div className="my-4">
            <div className="text-4xl font-extrabold text-white flex items-baseline gap-2">
              <span>{unlockedMilestoneIds.length}</span>
              <span className="text-sm font-medium text-fuchsia-300">
                / {STUDY_STREAK_MILESTONES.length}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Milestone tiers claimed
            </p>
          </div>
          <div className="text-[11px] text-fuchsia-300 flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Next tier at {studyStreak.currentStreak < 14 ? "14 days" : "30 days"}</span>
          </div>
        </div>
      </div>

      {/* Non-punishing streak philosophy banner */}
      <div className="p-5 rounded-2xl glass-card border border-emerald-500/30 bg-emerald-950/15 flex items-start gap-3.5">
        <div className="h-9 w-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
          <Heart className="h-5 w-5" />
        </div>
        <div className="space-y-1">
          <h4 className="text-sm font-semibold text-white">
            Supportive Habit Engine: Never Punished for Being Human
          </h4>
          <p className="text-xs text-slate-300 leading-relaxed">
            Missed a day? Your personal best record ({studyStreak.longestStreak} days) is permanently preserved. You can resume and rebuild your streak immediately on your next 20-minute study circle without guilt.
          </p>
        </div>
      </div>

      {/* 30-Day Activity Heatmap */}
      <StudyHeatmap studyDates={studyStreak.studyDates || {}} daysCount={35} />

      {/* Weekly Mon-Sun Timeline */}
      <div className="p-6 rounded-2xl glass-card border border-violet-500/20 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Calendar className="h-4 w-4 text-cyan-400" />
              <span>Current Week Consistency (Mon - Sun)</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Green checks indicate 20+ minute qualifying sessions on that calendar day.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-3 pt-2">
          {weekDays.map((wd) => (
            <div
              key={wd.label}
              className={`p-3 rounded-xl border flex flex-col items-center justify-center text-center space-y-1.5 transition-all ${
                wd.isQualifying
                  ? "bg-emerald-950/40 border-emerald-500/50 shadow-[0_0_10px_rgba(16,185,129,0.2)]"
                  : wd.isPastOrToday
                  ? "bg-slate-900/60 border-slate-800"
                  : "bg-slate-900/30 border-slate-800/40 opacity-60"
              }`}
            >
              <span className="text-[11px] font-mono font-semibold text-slate-400">
                {wd.label}
              </span>
              <div className="h-8 w-8 rounded-full flex items-center justify-center">
                {wd.isQualifying ? (
                  <CheckCircle2 className="h-6 w-6 text-emerald-400" />
                ) : (
                  <span className="text-xs font-mono text-slate-500">
                    {wd.minutes > 0 ? `${wd.minutes}m` : "-"}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-mono text-slate-400">
                {wd.minutes}m
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Milestone Badges Roadmap */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <Trophy className="h-4 w-4 text-amber-400" />
              <span>Milestone Badges & Rewards Roadmap</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Unlock exclusive badges and bonus XP as your streak grows.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {STUDY_STREAK_MILESTONES.map((ms) => {
            const isUnlocked = unlockedMilestoneIds.includes(ms.days) || studyStreak.currentStreak >= ms.days;

            return (
              <div
                key={ms.days}
                className={`p-5 rounded-2xl border transition-all flex flex-col justify-between space-y-4 ${
                  isUnlocked
                    ? "glass-card border-amber-500/40 bg-gradient-to-b from-amber-950/20 to-cyber-dark shadow-glow-violet"
                    : "glass-card border-slate-800/80 bg-slate-900/40 opacity-75"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div
                    className={`h-12 w-12 rounded-xl flex items-center justify-center text-xl shadow-glass ${
                      isUnlocked
                        ? "bg-gradient-to-tr from-amber-500 to-yellow-300 text-slate-950"
                        : "bg-slate-800 text-slate-500 border border-slate-700"
                    }`}
                  >
                    {isUnlocked ? ms.icon : <Lock className="h-5 w-5" />}
                  </div>

                  <Badge
                    variant={isUnlocked ? "cyan" : "outline"}
                    className="text-[10px] font-mono"
                  >
                    {ms.tier.toUpperCase()} TIER
                  </Badge>
                </div>

                <div>
                  <div className="flex items-baseline gap-1.5">
                    <h4 className="text-base font-bold text-white">
                      {ms.title}
                    </h4>
                    <span className="text-xs font-mono text-amber-400 font-semibold">
                      ({ms.days} Days)
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    {ms.tagline}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-emerald-400 font-mono font-semibold">
                    +{ms.xpReward} XP Reward
                  </span>

                  {isUnlocked ? (
                    <span className="text-amber-300 font-semibold flex items-center gap-1 text-[11px]">
                      <CheckCircle2 className="h-3 w-3" /> Unlocked
                    </span>
                  ) : (
                    <span className="text-slate-500 text-[11px]">
                      {ms.days - studyStreak.currentStreak} days left
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Host Modal */}
      <CreateSessionModal open={createModalOpen} onOpenChange={setCreateModalOpen} />
    </div>
  );
}

