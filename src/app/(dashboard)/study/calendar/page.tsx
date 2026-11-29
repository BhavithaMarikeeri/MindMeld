"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useDemoStore } from "@/lib/demo/DemoContext";
import { StudyNavbar } from "@/components/study/StudyNavbar";
import { CreateSessionModal } from "@/components/study/CreateSessionModal";
import { soundEffects } from "@/lib/audio";
import {
  Calendar as CalendarIcon,
  Clock,
  Globe,
  Target,
  ArrowRight,
  Plus,
  BookOpen,
  Users,
  CheckCircle2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function StudyCalendarPage() {
  const { studySessions, currentUser, studyStreak, updateWeeklyGoalHours } = useDemoStore();
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectedTimezone, setSelectedTimezone] = useState("Asia/Kolkata (IST +5:30)");
  const [filterMySessionsOnly, setFilterMySessionsOnly] = useState(false);
  const [goalHours, setGoalHours] = useState(studyStreak.weeklyGoalHours || 10);
  const [goalSaved, setGoalSaved] = useState(false);

  // Weekly hours calculation
  const totalWeeklyMinutes = Object.values(studyStreak.studyDates || {}).reduce(
    (acc, curr) => acc + (curr.minutesStudied || curr.minutes || 0),
    0
  );
  const currentWeeklyHours = (totalWeeklyMinutes / 60).toFixed(1);

  const handleSaveGoal = () => {
    soundEffects.playClick();
    updateWeeklyGoalHours(goalHours);
    setGoalSaved(true);
    setTimeout(() => setGoalSaved(false), 2000);
  };

  // Generate current week dates
  const today = new Date();
  const dayOfWeek = today.getDay();
  const distanceToMonday = (dayOfWeek + 6) % 7;

  const weekDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map(
    (dayName, idx) => {
      const d = new Date(today);
      d.setDate(today.getDate() - distanceToMonday + idx);
      const dateStr = d.toISOString().split("T")[0];
      const isToday = d.toDateString() === today.toDateString();

      // Filter sessions for this date
      const sessionsOnDate = studySessions.filter((s) => {
        if (filterMySessionsOnly && !s.participantIds.includes(currentUser.id)) return false;
        return s.date === dateStr;
      });

      return {
        dayName,
        dateStr,
        displayDate: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        isToday,
        sessions: sessionsOnDate
      };
    }
  );

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      <StudyNavbar onOpenCreateModal={() => setCreateModalOpen(true)} />

      {/* Header with Timezone Selector & Goal Setter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-heading font-bold text-white tracking-wide">
            Weekly Study Schedule
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Plan your group study hours, balance subjects, and synchronize with peer sessions.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {/* Timezone Selector */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-300">
            <Globe className="h-3.5 w-3.5 text-cyan-400" />
            <select
              value={selectedTimezone}
              onChange={(e) => setSelectedTimezone(e.target.value)}
              className="bg-transparent border-none text-xs text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="Asia/Kolkata (IST +5:30)" className="bg-slate-900">
                IST (UTC+5:30)
              </option>
              <option value="America/New_York (EST -5:00)" className="bg-slate-900">
                EST (UTC-5:00)
              </option>
              <option value="America/Los_Angeles (PST -8:00)" className="bg-slate-900">
                PST (UTC-8:00)
              </option>
              <option value="UTC (GMT +0:00)" className="bg-slate-900">
                UTC (+0:00)
              </option>
              <option value="Europe/London (BST +1:00)" className="bg-slate-900">
                London (UTC+1:00)
              </option>
            </select>
          </div>

          <Button
            onClick={() => setFilterMySessionsOnly(!filterMySessionsOnly)}
            variant="outline"
            size="sm"
            className={`text-xs h-9 ${
              filterMySessionsOnly
                ? "bg-violet-600/30 text-cyan-300 border-violet-500"
                : "border-slate-700 text-slate-300"
            }`}
          >
            {filterMySessionsOnly ? "Showing My Circles" : "All Circles"}
          </Button>

          <Button
            onClick={() => setCreateModalOpen(true)}
            size="sm"
            className="bg-gradient-to-r from-violet-600 to-cyan-600 text-white text-xs h-9 shadow-glow-violet"
          >
            <Plus className="h-3.5 w-3.5 mr-1" />
            <span>Schedule Session</span>
          </Button>
        </div>
      </div>

      {/* Weekly Goal Progress Bar Card */}
      <div className="p-5 rounded-2xl glass-card border border-cyan-500/30 bg-gradient-to-r from-cyan-950/30 via-cyber-dark to-violet-950/30 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5 flex-1">
          <div className="flex items-center gap-2">
            <Target className="h-4 w-4 text-cyan-400" />
            <h3 className="text-sm font-semibold text-white">
              Weekly Target: {currentWeeklyHours} / {goalHours} Hours Completed
            </h3>
          </div>
          <p className="text-xs text-slate-300">
            Set your weekly target to build structured momentum.
          </p>

          <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden mt-2">
            <div
              className="bg-gradient-to-r from-cyan-400 to-emerald-400 h-full rounded-full transition-all duration-500"
              style={{
                width: `${Math.min(100, Math.round((Number(currentWeeklyHours) / goalHours) * 100))}%`
              }}
            />
          </div>
        </div>

        {/* Goal Adjuster */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400 font-mono">Target:</span>
            <input
              type="number"
              min={1}
              max={60}
              value={goalHours}
              onChange={(e) => setGoalHours(Number(e.target.value))}
              className="w-16 h-8 px-2 rounded-lg bg-slate-900 border border-slate-700 text-center font-mono text-cyan-300 focus:border-cyan-400 focus:outline-none"
            />
            <span className="text-slate-400">hrs/week</span>
          </div>

          <Button
            onClick={handleSaveGoal}
            size="sm"
            className="h-8 px-3 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
          >
            {goalSaved ? <span className="text-emerald-400 flex items-center gap-1"><CheckCircle2 className="h-3 w-3" /> Saved</span> : "Update"}
          </Button>
        </div>
      </div>

      {/* 7-Day Weekly Schedule Grid */}
      <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
        {weekDays.map((day) => (
          <div
            key={day.dateStr}
            className={`rounded-2xl border flex flex-col justify-between overflow-hidden ${
              day.isToday
                ? "glass-card border-cyan-500/50 bg-cyan-950/10 shadow-[0_0_15px_rgba(6,182,212,0.15)]"
                : "glass-card border-violet-500/15 bg-slate-900/40"
            }`}
          >
            {/* Day Header */}
            <div
              className={`p-3 border-b ${
                day.isToday
                  ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-300"
                  : "bg-slate-900/80 border-slate-800 text-slate-300"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider">
                  {day.dayName.slice(0, 3)}
                </span>
                {day.isToday && (
                  <Badge variant="cyan" className="text-[9px] py-0 px-1">
                    Today
                  </Badge>
                )}
              </div>
              <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                {day.displayDate}
              </div>
            </div>

            {/* Sessions on this day */}
            <div className="p-2 space-y-2.5 flex-1 min-h-[300px]">
              {day.sessions.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center p-4 text-center">
                  <Clock className="h-6 w-6 text-slate-700 mb-1" />
                  <span className="text-[11px] text-slate-600">No sessions</span>
                </div>
              ) : (
                day.sessions.map((session) => {
                  const isHost = session.hostId === currentUser.id;
                  const isJoined = session.participantIds.includes(currentUser.id);

                  return (
                    <Link
                      key={session.id}
                      href={`/study/room/${session.id}`}
                      className="block p-2.5 rounded-xl bg-slate-900/90 border border-violet-500/20 hover:border-cyan-400/50 hover:shadow-glow-cyan transition-all group"
                    >
                      <div className="flex items-center justify-between gap-1 text-[10px] font-mono text-cyan-400 mb-1">
                        <span>{session.startTime}</span>
                        <span className="text-slate-500">{session.durationMinutes}m</span>
                      </div>

                      <div className="text-xs font-semibold text-white group-hover:text-cyan-300 transition-colors line-clamp-1">
                        {session.title}
                      </div>

                      <div className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">
                        {session.subject}
                      </div>

                      <div className="flex items-center justify-between pt-2 mt-2 border-t border-slate-800/80 text-[10px] text-slate-500">
                        <span className="flex items-center gap-1 font-mono">
                          <Users className="h-3 w-3" />
                          <span>{session.participantIds.length}/{session.maxParticipants}</span>
                        </span>
                        {isJoined && (
                          <span className="text-emerald-400 font-medium">Joined</span>
                        )}
                      </div>
                    </Link>
                  );
                })
              )}
            </div>

            {/* Schedule Quick Button for day */}
            <div className="p-2 border-t border-slate-800/60 bg-slate-950/40">
              <Button
                onClick={() => setCreateModalOpen(true)}
                variant="ghost"
                className="w-full h-7 text-[11px] text-slate-500 hover:text-cyan-300 hover:bg-slate-800/60"
              >
                + Add Session
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      <CreateSessionModal open={createModalOpen} onOpenChange={setCreateModalOpen} />
    </div>
  );
}

