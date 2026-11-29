"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useDemoStore } from "@/lib/demo/DemoContext";
import {
  BookOpen,
  Compass,
  Flame,
  Calendar,
  Users,
  PlusCircle,
  Clock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface StudyNavbarProps {
  onOpenCreateModal?: () => void;
}

export function StudyNavbar({ onOpenCreateModal }: StudyNavbarProps) {
  const pathname = usePathname();
  const { studyStreak, studySessions, currentUser } = useDemoStore();

  const navLinks = [
    { label: "Study Hub", href: "/study", icon: BookOpen },
    { label: "Discover Circles", href: "/study/discover", icon: Compass },
    { label: "Streaks & Habits", href: "/study/streaks", icon: Flame, badge: `${studyStreak.currentStreak}d` },
    { label: "Weekly Schedule", href: "/study/calendar", icon: Calendar },
    { label: "Find Study Buddies", href: "/study/buddies", icon: Users }
  ];

  const todayStr = new Date().toISOString().split("T")[0];
  const todayLog = studyStreak.studyDates?.[todayStr];
  const todayMinutes = todayLog ? (todayLog.minutesStudied || todayLog.minutes || 0) : 0;

  return (
    <div className="mb-8 space-y-4">
      {/* Top Bar with Brand Tagline & Quick Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-violet-950/40 via-cyber-dark/80 to-cyan-950/40 border border-violet-500/20 backdrop-blur-xl shadow-glass">
        <div className="flex items-center gap-3.5">
          <div className="h-12 w-12 rounded-xl bg-gradient-to-tr from-violet-600 via-fuchsia-600 to-cyan-500 flex items-center justify-center shadow-glow-violet shrink-0">
            <BookOpen className="h-6 w-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-heading font-bold text-white tracking-wide">
                STUDY <span className="text-cyan-400">CIRCLES</span>
              </h1>
              <Badge variant="cyan" className="text-[10px] uppercase font-mono tracking-wider">
                Social Focus
              </Badge>
            </div>
            <p className="text-xs sm:text-sm text-slate-300">
              Don't study alone. <span className="text-violet-400 font-medium">Build consistency together.</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
          {/* Active Streak Counter */}
          <Link
            href="/study/streaks"
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-900/80 border border-amber-500/30 hover:border-amber-400 transition-colors group"
          >
            <Flame className="h-4 w-4 text-amber-400 group-hover:scale-110 transition-transform animate-pulse" />
            <div className="text-left">
              <div className="text-[10px] text-slate-400 uppercase font-mono leading-none">Streak</div>
              <div className="text-xs font-bold text-amber-300 leading-tight">
                {studyStreak.currentStreak} Days
              </div>
            </div>
          </Link>

          {/* Today's Study Time */}
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-900/80 border border-cyan-500/30">
            <Clock className="h-4 w-4 text-cyan-400" />
            <div className="text-left">
              <div className="text-[10px] text-slate-400 uppercase font-mono leading-none">Today</div>
              <div className="text-xs font-bold text-cyan-300 leading-tight">
                {todayMinutes}m / 45m
              </div>
            </div>
          </div>

          {/* Create Button */}
          {onOpenCreateModal && (
            <Button
              onClick={onOpenCreateModal}
              className="bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white shadow-glow-violet text-xs h-9 px-4 gap-2 font-medium"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              <span>Host Session</span>
            </Button>
          )}
        </div>
      </div>

      {/* Subnavigation Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-slate-800">
        {navLinks.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;

          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                isActive
                  ? "bg-violet-600/30 text-white border border-violet-500/50 shadow-glow-violet"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/40 border border-transparent"
              }`}
            >
              <Icon className={`h-4 w-4 ${isActive ? "text-cyan-400" : "text-slate-400"}`} />
              <span>{link.label}</span>
              {link.badge && (
                <span className="px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-mono border border-amber-500/30">
                  {link.badge}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

