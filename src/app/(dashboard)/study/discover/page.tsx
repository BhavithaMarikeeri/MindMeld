"use client";

import React, { useState, useMemo } from "react";
import { useDemoStore } from "@/lib/demo/DemoContext";
import { StudyNavbar } from "@/components/study/StudyNavbar";
import { StudySessionCard } from "@/components/study/StudySessionCard";
import { CreateSessionModal } from "@/components/study/CreateSessionModal";
import { STUDY_SUBJECTS } from "@/lib/algorithms/studyCircles";
import { StudySession } from "@/types";
import {
  Search,
  Filter,
  Radio,
  Clock,
  Sparkles,
  Bookmark,
  Calendar,
  Layers,
  CheckCircle2,
  X
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type CategoryTab = "all" | "live" | "today" | "upcoming" | "recommended" | "saved";

export default function DiscoverStudySessionsPage() {
  const { studySessions, currentUser, savedSessionIds } = useDemoStore();
  const [createModalOpen, setCreateModalOpen] = useState(false);

  // Filters state
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<CategoryTab>("all");
  const [selectedSubject, setSelectedSubject] = useState<string>("all");
  const [selectedDuration, setSelectedDuration] = useState<string>("all");
  const [selectedLevel, setSelectedLevel] = useState<string>("all");
  const [selectedType, setSelectedType] = useState<string>("all");

  const todayStr = new Date().toISOString().split("T")[0];

  // Filtered sessions
  const filteredSessions = useMemo(() => {
    return studySessions.filter((session) => {
      // Search query (title, topic, subject, hostName)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          session.title.toLowerCase().includes(q) ||
          session.topic.toLowerCase().includes(q) ||
          session.subject.toLowerCase().includes(q) ||
          (session.hostName || session.host?.fullName || "").toLowerCase().includes(q);
        if (!match) return false;
      }

      // Tab categories
      if (activeTab === "live") {
        if (session.status !== "live") return false;
      } else if (activeTab === "today") {
        if (session.date !== todayStr) return false;
      } else if (activeTab === "upcoming") {
        if (session.date <= todayStr && session.status !== "upcoming") return false;
      } else if (activeTab === "recommended") {
        // User's domain or skills match
        const matchesInterest =
          currentUser.interests.some((int) =>
            session.subject.toLowerCase().includes(int.toLowerCase()) ||
            session.topic.toLowerCase().includes(int.toLowerCase())
          ) ||
          currentUser.skills.some((sk) =>
            session.subject.toLowerCase().includes(sk.toLowerCase())
          );
        if (!matchesInterest && session.level !== currentUser.experienceLevel) return false;
      } else if (activeTab === "saved") {
        if (!savedSessionIds.includes(session.id)) return false;
      }

      // Subject filter
      if (selectedSubject !== "all" && session.subject !== selectedSubject) {
        return false;
      }

      // Duration filter
      if (selectedDuration !== "all" && session.durationMinutes !== Number(selectedDuration)) {
        return false;
      }

      // Level filter
      if (selectedLevel !== "all" && session.level !== selectedLevel) {
        return false;
      }

      // Session Type filter
      if (selectedType !== "all" && session.sessionType !== selectedType) {
        return false;
      }

      return true;
    });
  }, [
    studySessions,
    searchQuery,
    activeTab,
    selectedSubject,
    selectedDuration,
    selectedLevel,
    selectedType,
    todayStr,
    currentUser,
    savedSessionIds
  ]);

  const hasActiveFilters =
    searchQuery !== "" ||
    selectedSubject !== "all" ||
    selectedDuration !== "all" ||
    selectedLevel !== "all" ||
    selectedType !== "all";

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedSubject("all");
    setSelectedDuration("all");
    setSelectedLevel("all");
    setSelectedType("all");
  };

  const liveCount = studySessions.filter((s) => s.status === "live").length;
  const todayCount = studySessions.filter((s) => s.date === todayStr).length;

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      <StudyNavbar onOpenCreateModal={() => setCreateModalOpen(true)} />

      {/* Header & Search Bar */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-heading font-bold text-white tracking-wide">
              Discover Study Circles
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Find live rooms happening now, join upcoming sessions, or match by subject.
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search subject, topic, or host..."
              className="pl-10 bg-slate-900/80 border-slate-700 text-xs text-white placeholder:text-slate-500 rounded-xl focus:border-cyan-400"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setActiveTab("all")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${activeTab === "all"
                ? "bg-violet-600 text-white shadow-glow-violet"
                : "bg-slate-900/80 text-slate-400 hover:text-white border border-slate-800"
              }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>All Sessions ({studySessions.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("live")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${activeTab === "live"
                ? "bg-emerald-600 text-white shadow-[0_0_15px_rgba(16,185,129,0.4)]"
                : "bg-slate-900/80 text-slate-400 hover:text-white border border-slate-800"
              }`}
          >
            <Radio className="h-3.5 w-3.5 text-emerald-400" />
            <span>Happening Now ({liveCount})</span>
          </button>

          <button
            onClick={() => setActiveTab("today")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${activeTab === "today"
                ? "bg-cyan-600 text-white shadow-glow-cyan"
                : "bg-slate-900/80 text-slate-400 hover:text-white border border-slate-800"
              }`}
          >
            <Calendar className="h-3.5 w-3.5" />
            <span>Today's Sessions ({todayCount})</span>
          </button>

          <button
            onClick={() => setActiveTab("recommended")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${activeTab === "recommended"
                ? "bg-fuchsia-600 text-white shadow-[0_0_15px_rgba(217,70,239,0.4)]"
                : "bg-slate-900/80 text-slate-400 hover:text-white border border-slate-800"
              }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-fuchsia-400" />
            <span>Recommended for You</span>
          </button>

          <button
            onClick={() => setActiveTab("saved")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${activeTab === "saved"
                ? "bg-amber-600 text-white shadow-[0_0_15px_rgba(245,158,11,0.4)]"
                : "bg-slate-900/80 text-slate-400 hover:text-white border border-slate-800"
              }`}
          >
            <Bookmark className="h-3.5 w-3.5 text-amber-400" />
            <span>Saved ({savedSessionIds.length})</span>
          </button>
        </div>

        {/* Filter Dropdowns Bar */}
        <div className="p-3.5 rounded-xl glass-card border border-violet-500/20 flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono shrink-0">
            <Filter className="h-3.5 w-3.5 text-cyan-400" />
            <span>Filters:</span>
          </div>

          {/* Subject Filter */}
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="h-8 px-2.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 text-xs focus:border-cyan-400 focus:outline-none"
          >
            <option value="all">All Subjects</option>
            {STUDY_SUBJECTS.map((s) => (
              <option key={s.name} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>

          {/* Duration Filter */}
          <select
            value={selectedDuration}
            onChange={(e) => setSelectedDuration(e.target.value)}
            className="h-8 px-2.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 text-xs focus:border-cyan-400 focus:outline-none"
          >
            <option value="all">All Durations</option>
            <option value="25">25 min (Pomodoro)</option>
            <option value="30">30 min</option>
            <option value="45">45 min</option>
            <option value="60">60 min</option>
            <option value="90">90 min</option>
            <option value="120">120 min</option>
          </select>

          {/* Study Level Filter */}
          <select
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value)}
            className="h-8 px-2.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 text-xs focus:border-cyan-400 focus:outline-none"
          >
            <option value="all">All Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>

          {/* Session Type Filter */}
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="h-8 px-2.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 text-xs focus:border-cyan-400 focus:outline-none"
          >
            <option value="all">All Session Types</option>
            <option value="Problem Solving">Problem Solving</option>
            <option value="Silent Study">Silent Study</option>
            <option value="Group Discussion">Group Discussion</option>
            <option value="Doubt Solving">Doubt Solving</option>
            <option value="Exam Preparation">Exam Preparation</option>
          </select>

          {hasActiveFilters && (
            <Button
              onClick={clearFilters}
              variant="outline"
              size="sm"
              className="h-8 px-2.5 text-xs text-rose-400 border-rose-500/30 hover:bg-rose-500/10 ml-auto"
            >
              Clear Filters
            </Button>
          )}
        </div>
      </div>

      {/* Sessions Grid */}
      {filteredSessions.length === 0 ? (
        <div className="p-12 text-center glass-card rounded-2xl border border-slate-800 space-y-3">
          <Clock className="h-10 w-10 text-slate-600 mx-auto" />
          <h3 className="text-base font-semibold text-slate-200">
            No study circles match your filters
          </h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Try adjusting your search criteria or host a session for other students to join.
          </p>
          <div className="pt-2 flex items-center justify-center gap-3">
            <Button
              onClick={clearFilters}
              variant="outline"
              className="border-slate-700 text-slate-300 text-xs h-9"
            >
              Reset Filters
            </Button>
            <Button
              onClick={() => setCreateModalOpen(true)}
              className="bg-gradient-to-r from-violet-600 to-cyan-600 text-white text-xs h-9"
            >
              Host This Session
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSessions.map((session) => (
            <StudySessionCard key={session.id} session={session} />
          ))}
        </div>
      )}

      {/* Create Session Modal */}
      <CreateSessionModal open={createModalOpen} onOpenChange={setCreateModalOpen} />
    </div>
  );
}

