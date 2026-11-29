"use client";

import React from "react";
import Link from "next/link";
import { StudySession } from "@/types";
import { useDemoStore } from "@/lib/demo/DemoContext";
import { soundEffects } from "@/lib/audio";
import { STUDY_SUBJECTS } from "@/lib/algorithms/studyCircles";
import {
  Clock,
  Users,
  Video,
  Lock,
  Bookmark,
  CheckCircle2,
  ArrowRight,
  Radio,
  BookOpen
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface StudySessionCardProps {
  session: StudySession;
  onJoin?: (sessionId: string) => void;
  onLeave?: (sessionId: string) => void;
}

export function StudySessionCard({ session, onJoin, onLeave }: StudySessionCardProps) {
  const { currentUser, allStudents, joinStudySession, leaveStudySession, savedSessionIds, toggleSaveSession } = useDemoStore();

  const isHost = session.hostId === currentUser.id;
  const isJoined = session.participantIds.includes(currentUser.id);
  const isSaved = savedSessionIds.includes(session.id);
  const isFull = session.participantIds.length >= session.maxParticipants;
  const availableSeats = Math.max(0, session.maxParticipants - session.participantIds.length);

  // Subject theme styling
  const subjectMeta = STUDY_SUBJECTS.find((s) => s.name === session.subject);
  const subjectColor = subjectMeta?.color || "#8B5CF6";

  const handleJoin = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    soundEffects.playClick();
    if (onJoin) {
      onJoin(session.id);
    } else {
      joinStudySession(session.id);
    }
  };

  const handleLeave = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    soundEffects.playClick();
    if (onLeave) {
      onLeave(session.id);
    } else {
      leaveStudySession(session.id);
    }
  };

  const handleToggleSave = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    soundEffects.playClick();
    toggleSaveSession(session.id);
  };

  // Participant details
  const participants = session.participantIds.map(
    (id) => allStudents.find((s) => s.id === id) || { id, fullName: "Student", avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150" }
  );

  return (
    <div className="relative group rounded-2xl glass-card border border-violet-500/20 hover:border-violet-500/40 transition-all duration-300 hover:shadow-glow-violet overflow-hidden flex flex-col justify-between">
      {/* Subject accent top stripe */}
      <div
        className="h-1.5 w-full"
        style={{
          background: `linear-gradient(90deg, ${subjectColor}, #06B6D4)`
        }}
      />

      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        {/* Top Badges & Save Action */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span
              className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full border"
              style={{
                borderColor: `${subjectColor}40`,
                backgroundColor: `${subjectColor}15`,
                color: subjectColor
              }}
            >
              {session.subject}
            </span>

            <Badge
              variant={
                session.sessionType === "Silent Study"
                  ? "outline"
                  : session.sessionType === "Problem Solving"
                  ? "cyan"
                  : session.sessionType === "Exam Preparation"
                  ? "magenta"
                  : "violet"
              }
              className="text-[10px] py-0 px-2 font-medium"
            >
              {session.sessionType}
            </Badge>

            <span className="text-[10px] text-slate-400 font-mono">
              {session.level}
            </span>
          </div>

          <div className="flex items-center gap-1">
            {session.isPrivate && (
              <span title="Private circle" className="p-1 text-slate-500">
                <Lock className="h-3.5 w-3.5" />
              </span>
            )}
            <button
              onClick={handleToggleSave}
              title={isSaved ? "Remove from saved" : "Save session"}
              className={`p-1.5 rounded-lg transition-colors ${
                isSaved
                  ? "text-amber-400 bg-amber-500/10"
                  : "text-slate-400 hover:text-white hover:bg-slate-800"
              }`}
            >
              <Bookmark className="h-4 w-4" fill={isSaved ? "currentColor" : "none"} />
            </button>
          </div>
        </div>

        {/* Title, Topic & Goal */}
        <div>
          <div className="text-xs text-cyan-400/90 font-mono uppercase tracking-wider mb-1 flex items-center gap-1.5">
            <BookOpen className="h-3 w-3" />
            <span>{session.topic}</span>
          </div>
          <h3 className="text-base font-semibold text-white group-hover:text-cyan-300 transition-colors line-clamp-1">
            {session.title}
          </h3>
          <p className="text-xs text-slate-400 line-clamp-2 mt-1 leading-relaxed">
            {session.description}
          </p>
        </div>

        {/* Time, Duration & Status */}
        <div className="flex items-center justify-between text-xs text-slate-300 py-2 border-y border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 font-mono">
              <Clock className="h-3.5 w-3.5 text-violet-400" />
              <span>{session.startTime}</span>
              <span className="text-slate-500">•</span>
              <span className="text-slate-400">{session.durationMinutes} min</span>
            </div>
            {session.meetingLink && (
              <div className="flex items-center gap-1 text-[11px] text-emerald-400" title="Includes virtual link">
                <Video className="h-3 w-3" />
                <span>Link ready</span>
              </div>
            )}
          </div>

          {session.status === "live" ? (
            <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/30 animate-pulse">
              <Radio className="h-3 w-3" />
              <span>LIVE NOW</span>
            </span>
          ) : (
            <span className="text-xs text-slate-400 font-mono">
              {session.date}
            </span>
          )}
        </div>

        {/* Host Info & Participant Avatars */}
        <div className="flex items-center justify-between gap-3">
          {/* Host info */}
          <div className="flex items-center gap-2 min-w-0">
            <img
              src={session.hostAvatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"}
              alt={session.hostName}
              className="h-7 w-7 rounded-full object-cover border border-violet-400/30"
            />
            <div className="min-w-0">
              <div className="text-xs font-medium text-slate-200 truncate flex items-center gap-1">
                <span>{session.hostName}</span>
                {isHost && (
                  <span className="text-[10px] text-cyan-400 bg-cyan-500/10 px-1 rounded">Host</span>
                )}
              </div>
              <div className="text-[10px] text-slate-500">Host</div>
            </div>
          </div>

          {/* Participants */}
          <div className="flex items-center gap-1.5 text-xs text-slate-400 shrink-0">
            <div className="flex -space-x-1.5 overflow-hidden">
              {participants.slice(0, 3).map((p, idx) => (
                <img
                  key={idx}
                  src={p.avatarUrl}
                  alt={p.fullName}
                  title={p.fullName}
                  className="inline-block h-6 w-6 rounded-full ring-2 ring-cyber-dark object-cover"
                />
              ))}
            </div>
            <div className="flex items-center gap-1 font-mono text-[11px]">
              <Users className="h-3 w-3 text-slate-400" />
              <span className={isFull ? "text-amber-400 font-semibold" : "text-slate-300"}>
                {session.participantIds.length}/{session.maxParticipants}
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-2">
          {isJoined || isHost ? (
            <div className="flex items-center gap-2">
              <Link
                href={`/study/room/${session.id}`}
                className="flex-1 inline-flex items-center justify-center gap-2 h-9 rounded-xl text-xs font-semibold bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white shadow-glow-violet transition-all"
              >
                <span>Enter Room</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              {!isHost && (
                <Button
                  onClick={handleLeave}
                  variant="outline"
                  size="sm"
                  className="h-9 px-3 text-xs text-rose-400 border-rose-500/30 hover:bg-rose-500/10 hover:border-rose-500/50"
                >
                  Leave
                </Button>
              )}
            </div>
          ) : (
            <Button
              onClick={handleJoin}
              disabled={isFull}
              className={`w-full h-9 rounded-xl text-xs font-semibold transition-all ${
                isFull
                  ? "bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700"
                  : "bg-slate-800 hover:bg-violet-600/30 text-cyan-300 hover:text-white border border-cyan-500/30 hover:border-cyan-400"
              }`}
            >
              {isFull ? (
                "Session Full"
              ) : (
                <span className="flex items-center justify-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Join Session ({availableSeats} {availableSeats === 1 ? "seat" : "seats"} left)</span>
                </span>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

