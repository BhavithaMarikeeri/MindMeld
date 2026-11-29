"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useDemoStore } from "@/lib/demo/DemoContext";
import { StudyNavbar } from "@/components/study/StudyNavbar";
import { CreateSessionModal } from "@/components/study/CreateSessionModal";
import { calculateStudyBuddyMatch, STUDY_SUBJECTS } from "@/lib/algorithms/studyCircles";
import { soundEffects } from "@/lib/audio";
import {
  Users,
  Sparkles,
  Flame,
  Clock,
  BookOpen,
  Send,
  CheckCircle2,
  Filter,
  UserPlus,
  MessageSquare,
  Search
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

export default function StudyBuddiesPage() {
  const { allStudents, currentUser, studyStreak, studySessions, sendConnectionRequest } = useDemoStore();
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [invitedStudents, setInvitedStudents] = useState<Record<string, boolean>>({});

  // Calculate buddy matches for other students
  const buddyMatches = useMemo(() => {
    return allStudents
      .filter((student) => student.id !== currentUser.id)
      .map((student) => {
        const matchData = calculateStudyBuddyMatch({
          currentStudent: currentUser,
          candidateStudent: student,
          currentStreak: studyStreak.currentStreak,
          candidateStreak: student.streakDays || 3,
          preferredSubject: selectedSubject !== "all" ? selectedSubject : undefined
        });

        return {
          student,
          matchData
        };
      })
      .sort((a, b) => b.matchData.score - a.matchData.score);
  }, [allStudents, currentUser, studyStreak.currentStreak, selectedSubject]);

  const filteredMatches = useMemo(() => {
    if (!searchQuery.trim()) return buddyMatches;
    const q = searchQuery.toLowerCase();
    return buddyMatches.filter(
      (m) =>
        m.student.fullName.toLowerCase().includes(q) ||
        m.student.department.toLowerCase().includes(q) ||
        m.matchData.commonSubjects.some((s: string) => s.toLowerCase().includes(q))
    );
  }, [buddyMatches, searchQuery]);

  const handleSendInvite = (studentId: string, studentName: string) => {
    soundEffects.playClick();
    sendConnectionRequest(
      studentId,
      `Hey ${studentName}! Saw we're both studying similar subjects on Study Circles. Let's study together!`
    );
    setInvitedStudents((prev) => ({ ...prev, [studentId]: true }));
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      <StudyNavbar onOpenCreateModal={() => setCreateModalOpen(true)} />

      {/* Header & Match Engine Philosophy */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-cyan-400" />
          <h2 className="text-xl sm:text-2xl font-heading font-bold text-white tracking-wide">
            AI Study Buddy Matcher
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
          Connect with peers studying the same subjects, preparing for similar exams, or maintaining compatible study hours.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-2xl glass-card border border-violet-500/20">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setSelectedSubject("all")}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
              selectedSubject === "all"
                ? "bg-violet-600 text-white shadow-glow-violet"
                : "bg-slate-900 text-slate-400 hover:text-white border border-slate-800"
            }`}
          >
            All Subjects
          </button>
          {STUDY_SUBJECTS.slice(0, 7).map((sub) => (
            <button
              key={sub.name}
              onClick={() => setSelectedSubject(sub.name)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                selectedSubject === sub.name
                  ? "bg-cyan-600 text-white shadow-glow-cyan"
                  : "bg-slate-900 text-slate-400 hover:text-white border border-slate-800"
              }`}
            >
              {sub.name}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name or skill..."
            className="pl-9 h-9 bg-slate-900 border-slate-700 text-xs text-white rounded-xl focus:border-cyan-400"
          />
        </div>
      </div>

      {/* Buddy Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredMatches.map(({ student, matchData }) => {
          const isInvited = invitedStudents[student.id];

          return (
            <div
              key={student.id}
              className="p-5 rounded-2xl glass-card border border-violet-500/20 hover:border-violet-500/40 transition-all flex flex-col justify-between space-y-4 shadow-glass hover:shadow-glow-violet"
            >
              {/* Profile Top & Match Percentage */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={student.avatarUrl}
                    alt={student.fullName}
                    className="h-12 w-12 rounded-xl object-cover border border-violet-400/40 shadow-sm"
                  />
                  <div>
                    <h3 className="text-sm font-bold text-white line-clamp-1">
                      {student.fullName}
                    </h3>
                    <p className="text-xs text-slate-400 line-clamp-1">
                      {student.department} • {student.college}
                    </p>
                    <div className="flex items-center gap-1.5 mt-1 text-[11px] text-amber-300">
                      <Flame className="h-3.5 w-3.5 fill-current" />
                      <span className="font-mono font-bold">{student.streakDays || 3}d streak</span>
                    </div>
                  </div>
                </div>

                {/* Compatibility Score Circle */}
                <div className="flex flex-col items-center justify-center h-12 w-12 rounded-xl bg-slate-900 border border-cyan-500/40 shrink-0">
                  <span className="text-xs font-extrabold text-cyan-300 font-mono">
                    {matchData.score}%
                  </span>
                  <span className="text-[8px] uppercase tracking-wider text-slate-400 font-mono">
                    Match
                  </span>
                </div>
              </div>

              {/* Shared Subjects / Focus Areas */}
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-mono block mb-1">
                  Common Study Areas
                </span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {matchData.commonSubjects.slice(0, 3).map((sub: string, idx: number) => (
                    <span
                      key={idx}
                      className="text-[10px] px-2 py-0.5 rounded-md bg-violet-600/20 text-violet-300 border border-violet-500/30 font-medium"
                    >
                      {sub}
                    </span>
                  ))}
                  {matchData.commonSubjects.length === 0 && (
                    <span className="text-xs text-slate-500">Cross-domain study peer</span>
                  )}
                </div>
              </div>

              {/* Explainable AI Match Reasons */}
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5 text-xs">
                {matchData.matchReasons.map((reason: string, idx: number) => (
                  <div key={idx} className="flex items-start gap-2 text-slate-300 text-[11px]">
                    <CheckCircle2 className="h-3 w-3 text-cyan-400 shrink-0 mt-0.5" />
                    <span>{reason}</span>
                  </div>
                ))}
              </div>

              {/* Availability & Action Buttons */}
              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-400 font-mono">
                  {student.availableHoursPerWeek}h/week active
                </span>

                <div className="flex items-center gap-2">
                  <Link href="/messages">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 px-2.5 text-slate-300 border-slate-700 hover:text-white"
                      title="Direct message"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                    </Button>
                  </Link>

                  <Button
                    onClick={() => handleSendInvite(student.id, student.fullName)}
                    disabled={isInvited}
                    size="sm"
                    className={`h-8 px-3 text-xs font-semibold rounded-lg transition-all ${
                      isInvited
                        ? "bg-emerald-600/20 text-emerald-300 border border-emerald-500/40"
                        : "bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white shadow-glow-violet"
                    }`}
                  >
                    {isInvited ? (
                      <span className="flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" />
                        <span>Invited</span>
                      </span>
                    ) : (
                      <span className="flex items-center gap-1">
                        <UserPlus className="h-3 w-3" />
                        <span>Study Invite</span>
                      </span>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal */}
      <CreateSessionModal open={createModalOpen} onOpenChange={setCreateModalOpen} />
    </div>
  );
}
