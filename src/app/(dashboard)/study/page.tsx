"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useDemoStore } from "@/lib/demo/DemoContext";
import { StudyNavbar } from "@/components/study/StudyNavbar";
import { StudySessionCard } from "@/components/study/StudySessionCard";
import { CreateSessionModal } from "@/components/study/CreateSessionModal";
import { STUDY_STREAK_MILESTONES } from "@/lib/algorithms/studyCircles";
import {
  Flame,
  Clock,
  Trophy,
  Compass,
  Calendar,
  Users,
  Radio,
  ArrowRight,
  TrendingUp,
  Sparkles,
  BookOpen,
  CheckCircle2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function StudyHubPage() {
  const { currentUser, studySessions, studyStreak } = useDemoStore();
  const [createModalOpen, setCreateModalOpen] = useState(false);

  const todayStr = new Date().toISOString().split("T")[0];
  const todayLog = studyStreak.studyDates?.[todayStr];
  const todayMinutes = todayLog ? (todayLog.minutesStudied || todayLog.minutes || 0) : 0;
  const todayGoalMinutes = 45;
  const todayProgress = Math.min(100, Math.round((todayMinutes / todayGoalMinutes) * 100));

  // Weekly calculations
  const totalWeeklyMinutes = Object.values(studyStreak.studyDates || {}).reduce(
    (acc, curr) => acc + (curr.minutesStudied || curr.minutes || 0),
    0
  );
  const weeklyHours = (totalWeeklyMinutes / 60).toFixed(1);
  const weeklyGoal = studyStreak.weeklyGoalHours || 10;
  const weeklyProgress = Math.min(100, Math.round((Number(weeklyHours) / weeklyGoal) * 100));

  // Find next milestone
  const nextMilestone = STUDY_STREAK_MILESTONES.find(
    (m) => m.days > studyStreak.currentStreak
  ) || STUDY_STREAK_MILESTONES[STUDY_STREAK_MILESTONES.length - 1];

  const daysToNext = Math.max(0, nextMilestone.days - studyStreak.currentStreak);

  // Live session
  const liveSession = studySessions.find((s) => s.status === "live");

  // User's joined sessions
  const myUpcomingSessions = studySessions.filter(
    (s) => s.participantIds.includes(currentUser.id) && s.status !== "completed"
  );

  // Recommended sessions (not joined yet)
  const recommendedSessions = studySessions.filter(
    (s) => !s.participantIds.includes(currentUser.id) && s.status !== "completed"
  ).slice(0, 3);

  // 7-day bar chart data
  const last7Days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, idx) => {
    // Generate realistic weekly distribution
    const values = [45, 60, 30, 90, 75, 45, todayMinutes];
    return { day, minutes: values[idx] };
  });

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      <StudyNavbar onOpenCreateModal={() => setCreateModalOpen(true)} />

      {/* Hero Telemetry & Habit Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Active Streak */}
        <div className="p-5 rounded-2xl glass-card border border-amber-500/30 bg-gradient-to-b from-amber-950/20 to-cyber-dark/80 relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-amber-400 uppercase tracking-wider">
              Study Streak
            </span>
            <Flame className="h-5 w-5 text-amber-400 animate-pulse" />
          </div>
          <div className="my-3">
            <div className="text-3xl font-extrabold text-white flex items-baseline gap-2">
              <span>{studyStreak.currentStreak}</span>
              <span className="text-sm font-medium text-amber-300">Days Active</span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Best record: <span className="text-white font-mono">{studyStreak.longestStreak} days</span>
            </p>
          </div>
          <div className="pt-2 border-t border-amber-500/20 text-[11px] text-amber-300/80 flex items-center justify-between">
            <span>Next: {nextMilestone.title}</span>
            <span className="font-mono">{daysToNext}d left</span>
          </div>
        </div>

        {/* Today's Goal Ring */}
        <div className="p-5 rounded-2xl glass-card border border-cyan-500/30 bg-gradient-to-b from-cyan-950/20 to-cyber-dark/80 relative flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-cyan-400 uppercase tracking-wider">
              Today's Focus
            </span>
            <Clock className="h-5 w-5 text-cyan-400" />
          </div>
          <div className="my-3 flex items-center justify-between gap-3">
            <div>
              <div className="text-3xl font-extrabold text-white flex items-baseline gap-1.5">
                <span>{todayMinutes}</span>
                <span className="text-sm font-medium text-slate-400">/ {todayGoalMinutes}m</span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                {todayMinutes >= 20 ? (
                  <span className="text-emerald-400 font-medium flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3" /> Streak Qualified (20m+)
                  </span>
                ) : (
                  <span>Study {20 - todayMinutes}m more to qualify</span>
                )}
              </p>
            </div>

            {/* Circular Progress Indicator */}
            <div className="relative h-14 w-14 flex items-center justify-center shrink-0">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-slate-800"
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-cyan-400 transition-all duration-1000 ease-out"
                  strokeDasharray={`${todayProgress}, 100`}
                  strokeLinecap="round"
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <span className="absolute text-[11px] font-bold text-cyan-300 font-mono">
                {todayProgress}%
              </span>
            </div>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-gradient-to-r from-cyan-500 to-emerald-400 h-full rounded-full transition-all"
              style={{ width: `${todayProgress}%` }}
            />
          </div>
        </div>

        {/* Weekly Target */}
        <div className="p-5 rounded-2xl glass-card border border-violet-500/30 bg-gradient-to-b from-violet-950/20 to-cyber-dark/80 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-violet-400 uppercase tracking-wider">
              Weekly Target
            </span>
            <TrendingUp className="h-5 w-5 text-violet-400" />
          </div>
          <div className="my-3">
            <div className="text-3xl font-extrabold text-white flex items-baseline gap-1.5">
              <span>{weeklyHours}</span>
              <span className="text-sm font-medium text-slate-400">/ {weeklyGoal}h</span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Target for this week • {weeklyProgress}%
            </p>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-gradient-to-r from-violet-600 to-cyan-500 h-full rounded-full transition-all"
              style={{ width: `${weeklyProgress}%` }}
            />
          </div>
        </div>

        {/* Total Sessions & XP */}
        <div className="p-5 rounded-2xl glass-card border border-fuchsia-500/30 bg-gradient-to-b from-fuchsia-950/20 to-cyber-dark/80 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-fuchsia-400 uppercase tracking-wider">
              Study Achievements
            </span>
            <Trophy className="h-5 w-5 text-fuchsia-400" />
          </div>
          <div className="my-3">
            <div className="text-3xl font-extrabold text-white flex items-baseline gap-2">
              <span>{studyStreak.completedSessionsCount}</span>
              <span className="text-sm font-medium text-fuchsia-300">Sessions</span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Total: <span className="text-white font-mono">{studyStreak.totalStudyMinutes} mins</span> ({Math.round(studyStreak.totalStudyMinutes / 60)} hrs)
            </p>
          </div>
          <div className="pt-2 border-t border-fuchsia-500/20 text-[11px] text-fuchsia-300 flex items-center justify-between">
            <span>Milestones: {studyStreak.unlockedMilestones?.length || 0} unlocked</span>
            <Link href="/study/streaks" className="hover:underline flex items-center gap-0.5">
              View <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>

      {/* Live Study Circle Spotlight */}
      {liveSession && (
        <div className="p-6 rounded-2xl bg-gradient-to-r from-emerald-950/50 via-cyber-dark to-cyan-950/50 border-2 border-emerald-500/40 shadow-[0_0_25px_rgba(16,185,129,0.2)] flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 bg-emerald-500/20 px-3 py-1 rounded-full border border-emerald-500/40 animate-pulse">
                <Radio className="h-3.5 w-3.5" />
                <span>HAPPENING RIGHT NOW</span>
              </span>
              <Badge variant="cyan" className="text-xs">
                {liveSession.subject}
              </Badge>
              <span className="text-xs text-slate-400 font-mono">
                {liveSession.durationMinutes} min focus
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-wide">
              {liveSession.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
              {liveSession.description}
            </p>
            <div className="flex items-center gap-3 pt-1 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <img
                  src={liveSession.hostAvatar}
                  alt={liveSession.hostName}
                  className="h-6 w-6 rounded-full object-cover border border-emerald-400/50"
                />
                <span className="text-slate-200">Host: {liveSession.hostName}</span>
              </div>
              <span>•</span>
              <span className="text-cyan-300 font-mono">
                {liveSession.participantIds.length} / {liveSession.maxParticipants} students studying
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href={`/study/room/${liveSession.id}`}
              className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-xl text-sm font-bold bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 shadow-glow-cyan transition-all"
            >
              <span>Join Live Room</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}

      {/* Quick Navigation Hub Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          href="/study/discover"
          className="p-5 rounded-2xl glass-card border border-violet-500/20 hover:border-violet-400/50 transition-all group flex items-start gap-3.5"
        >
          <div className="h-10 w-10 rounded-xl bg-violet-600/20 border border-violet-500/40 flex items-center justify-center text-violet-400 group-hover:bg-violet-600 group-hover:text-white transition-all shrink-0">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white group-hover:text-cyan-300 transition-colors">
              Discover Circles
            </h4>
            <p className="text-xs text-slate-400 mt-1">
              Browse sessions by DSA, AI, Web Dev & Exam Prep.
            </p>
          </div>
        </Link>

        <Link
          href="/study/streaks"
          className="p-5 rounded-2xl glass-card border border-amber-500/20 hover:border-amber-400/50 transition-all group flex items-start gap-3.5"
        >
          <div className="h-10 w-10 rounded-xl bg-amber-600/20 border border-amber-500/40 flex items-center justify-center text-amber-400 group-hover:bg-amber-600 group-hover:text-white transition-all shrink-0">
            <Flame className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white group-hover:text-amber-300 transition-colors">
              Streaks & Heatmap
            </h4>
            <p className="text-xs text-slate-400 mt-1">
              Track 30-day consistency and unlock tier milestones.
            </p>
          </div>
        </Link>

        <Link
          href="/study/calendar"
          className="p-5 rounded-2xl glass-card border border-cyan-500/20 hover:border-cyan-400/50 transition-all group flex items-start gap-3.5"
        >
          <div className="h-10 w-10 rounded-xl bg-cyan-600/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 group-hover:bg-cyan-600 group-hover:text-white transition-all shrink-0">
            <Calendar className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white group-hover:text-cyan-300 transition-colors">
              Study Schedule
            </h4>
            <p className="text-xs text-slate-400 mt-1">
              Weekly calendar view & target hours organizer.
            </p>
          </div>
        </Link>

        <Link
          href="/study/buddies"
          className="p-5 rounded-2xl glass-card border border-fuchsia-500/20 hover:border-fuchsia-400/50 transition-all group flex items-start gap-3.5"
        >
          <div className="h-10 w-10 rounded-xl bg-fuchsia-600/20 border border-fuchsia-500/40 flex items-center justify-center text-fuchsia-400 group-hover:bg-fuchsia-600 group-hover:text-white transition-all shrink-0">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white group-hover:text-fuchsia-300 transition-colors">
              Study Buddies
            </h4>
            <p className="text-xs text-slate-400 mt-1">
              Match with peers studying the same subjects & timing.
            </p>
          </div>
        </Link>
      </div>

      {/* Two Column Layout: My Upcoming Sessions & Weekly Telemetry */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: My Upcoming Sessions */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-cyan-400" />
              <h3 className="text-base font-semibold text-white">
                My Study Circles ({myUpcomingSessions.length})
              </h3>
            </div>
            <Link
              href="/study/discover"
              className="text-xs text-cyan-400 hover:text-cyan-300 hover:underline flex items-center gap-1"
            >
              <span>Explore all circles</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {myUpcomingSessions.length === 0 ? (
            <div className="p-8 text-center glass-card rounded-2xl border border-slate-800 space-y-3">
              <BookOpen className="h-10 w-10 text-slate-600 mx-auto" />
              <h4 className="text-sm font-semibold text-slate-300">
                You haven't joined any study circles yet
              </h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Join a session or host your own to build consistent study habits with fellow students.
              </p>
              <div className="pt-2">
                <Button
                  onClick={() => setCreateModalOpen(true)}
                  className="bg-gradient-to-r from-violet-600 to-cyan-600 text-white text-xs h-9"
                >
                  Host Your First Session
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {myUpcomingSessions.map((session) => (
                <StudySessionCard key={session.id} session={session} />
              ))}
            </div>
          )}

          {/* Recommended Sessions */}
          <div className="pt-4 space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-violet-400" />
              <h3 className="text-base font-semibold text-white">
                Recommended For You
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {recommendedSessions.map((session) => (
                <StudySessionCard key={session.id} session={session} />
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Weekly Study Analytics Chart & Habits */}
        <div className="space-y-6">
          {/* Weekly Minutes Bar Chart */}
          <div className="p-5 rounded-2xl glass-card border border-violet-500/20 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-white flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-cyan-400" />
                <span>Weekly Focus Minutes</span>
              </h4>
              <span className="text-xs font-mono text-slate-400">{weeklyHours} hrs total</span>
            </div>

            {/* Custom Responsive Bar Chart */}
            <div className="h-40 flex items-end justify-between gap-2 pt-6 px-2">
              {last7Days.map((item, idx) => {
                const max = 100;
                const heightPct = Math.min(100, (item.minutes / max) * 100);
                const isToday = idx === 6;

                return (
                  <div key={item.day} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                    <span className="text-[10px] font-mono text-slate-400">
                      {item.minutes}m
                    </span>
                    <div className="w-full bg-slate-800 rounded-t-lg h-28 flex items-end justify-center p-0.5">
                      <div
                        className={`w-full rounded-t-md transition-all duration-500 ${
                          isToday
                            ? "bg-gradient-to-t from-cyan-500 to-emerald-400 shadow-glow-cyan"
                            : "bg-gradient-to-t from-violet-600 to-cyan-500"
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span
                      className={`text-[10px] font-mono ${
                        isToday ? "text-cyan-400 font-bold" : "text-slate-500"
                      }`}
                    >
                      {item.day}
                    </span>
                  </div>
                );
              })}
            </div>

            <p className="text-[11px] text-slate-400 border-t border-slate-800/80 pt-3">
              Daily goal: <strong className="text-slate-200">45 mins</strong>. Complete 20+ mins in any room to qualify your streak.
            </p>
          </div>

          {/* Social Proof & Consistency Philosophy */}
          <div className="p-5 rounded-2xl glass-card border border-cyan-500/20 space-y-3">
            <h4 className="text-xs font-mono text-cyan-400 uppercase tracking-wider">
              The MindMeld Consistency Engine
            </h4>
            <blockquote className="text-xs text-slate-300 italic leading-relaxed">
              "Studying with peers creates positive accountability. Seeing someone else's progress keeps you locked into flow state."
            </blockquote>
            <div className="flex items-center gap-2 text-[11px] text-slate-400 pt-1">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span>Zero-judgment streak recovery built in</span>
            </div>
          </div>
        </div>
      </div>

      {/* Modal for hosting a study session */}
      <CreateSessionModal open={createModalOpen} onOpenChange={setCreateModalOpen} />
    </div>
  );
}

