"use client";

import React, { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useDemoStore } from "@/lib/demo/DemoContext";
import { soundEffects } from "@/lib/audio";
import { StudyMessage, StudySessionType } from "@/types";
import confetti from "canvas-confetti";
import {
  Clock,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Users,
  MessageSquare,
  CheckSquare,
  FileText,
  Sparkles,
  ArrowLeft,
  Share2,
  CheckCircle2,
  Radio,
  Flame,
  Send,
  Plus,
  BookOpen,
  Award,
  Video,
  LogOut,
  Maximize2,
  Minimize2,
  Coffee,
  BrainCircuit,
  Eye,
  HelpCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type RoomMode = "Silent Focus" | "Group Discussion" | "Problem Solving" | "Exam Preparation";

export default function VirtualStudyRoomPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.id as string;

  const {
    currentUser,
    allStudents,
    studySessions,
    sendStudyMessage,
    updateStudyNotes,
    toggleStudyTask,
    addStudyTask,
    completeQualifyingSession,
    leaveStudySession
  } = useDemoStore();

  const session = studySessions.find((s) => s.id === sessionId);

  // Room Mode
  const [roomMode, setRoomMode] = useState<RoomMode>(() => {
    if (session?.sessionType === "Silent Study") return "Silent Focus";
    if (session?.sessionType === "Group Discussion") return "Group Discussion";
    if (session?.sessionType === "Exam Preparation") return "Exam Preparation";
    return "Problem Solving";
  });

  // Pomodoro & Focus Timer State
  // Presets: 25 (Pomodoro), 50 (Deep Work), or custom based on session duration
  const [timerPreset, setTimerPreset] = useState<number>(session ? Math.min(60, session.durationMinutes) : 25);
  const [timeLeft, setTimeLeft] = useState<number>(timerPreset * 60);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [timerMode, setTimerMode] = useState<"focus" | "break">("focus");
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [elapsedFocusMinutes, setElapsedFocusMinutes] = useState<number>(0);

  // Active Tab for Room Side Panel on mobile / compact view
  const [activePanelTab, setActivePanelTab] = useState<"chat" | "tasks" | "notes">("chat");

  // Chat message input
  const [chatInput, setChatInput] = useState("");
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // New checklist task input
  const [newTaskInput, setNewTaskInput] = useState("");

  // Notes state
  const [notesText, setNotesText] = useState(session?.notes || "");
  const [notesSaved, setNotesSaved] = useState(true);

  // Qualifying completion modal
  const [completionResult, setCompletionResult] = useState<any>(null);

  // Sync session notes if changed externally
  useEffect(() => {
    if (session?.notes && session.notes !== notesText) {
      setNotesText(session.notes);
    }
  }, [session?.notes]);

  // Pomodoro Timer Interval
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (timerRunning) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            // Timer finished
            if (soundEnabled) {
              soundEffects.playTimerComplete();
            }
            if (timerMode === "focus") {
              setElapsedFocusMinutes((m) => m + timerPreset);
              setTimerMode("break");
              return 5 * 60; // 5 min break
            } else {
              setTimerMode("focus");
              return timerPreset * 60;
            }
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerRunning, timerMode, timerPreset, soundEnabled]);

  // Track elapsed minutes continuously while timer is active
  useEffect(() => {
    let minuteInterval: NodeJS.Timeout | null = null;
    if (timerRunning && timerMode === "focus") {
      minuteInterval = setInterval(() => {
        setElapsedFocusMinutes((prev) => prev + 1);
      }, 60000);
    }
    return () => {
      if (minuteInterval) clearInterval(minuteInterval);
    };
  }, [timerRunning, timerMode]);

  // Scroll chat to bottom on new messages
  const roomMessages = useDemoStore().messages.length; // triggers reactive read
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [session?.id, roomMessages]);

  if (!session) {
    return (
      <div className="p-12 text-center space-y-4 max-w-md mx-auto">
        <h2 className="text-xl font-bold text-white">Study Circle Not Found</h2>
        <p className="text-xs text-slate-400">
          This study session may have concluded or the link might be expired.
        </p>
        <Link href="/study/discover">
          <Button className="bg-violet-600 hover:bg-violet-500 text-white text-xs">
            Browse Other Circles
          </Button>
        </Link>
      </div>
    );
  }

  // Timer controls
  const handleToggleTimer = () => {
    soundEffects.playClick();
    setTimerRunning(!timerRunning);
  };

  const handleResetTimer = () => {
    soundEffects.playClick();
    setTimerRunning(false);
    setTimeLeft(timerPreset * 60);
  };

  const handleChangePreset = (mins: number) => {
    soundEffects.playClick();
    setTimerPreset(mins);
    setTimerRunning(false);
    setTimeLeft(mins * 60);
    setTimerMode("focus");
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Chat send
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    soundEffects.playMessageSent();
    sendStudyMessage(session.id, chatInput.trim());
    setChatInput("");
  };

  // Notes update with debounced feel
  const handleNotesChange = (val: string) => {
    setNotesText(val);
    setNotesSaved(false);
    updateStudyNotes(session.id, val);
    setTimeout(() => setNotesSaved(true), 800);
  };

  // Checklist
  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskInput.trim()) return;
    soundEffects.playClick();
    addStudyTask(session.id, newTaskInput.trim());
    setNewTaskInput("");
  };

  const handleToggleTask = (taskId: string) => {
    soundEffects.playClick();
    toggleStudyTask(session.id, taskId);
  };

  // Qualifying session completion
  const handleCompleteSession = () => {
    soundEffects.playAchievementChime();
    try {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch {}

    const result = completeQualifyingSession(
      session.id,
      Math.max(session.durationMinutes, elapsedFocusMinutes || 25)
    );
    setCompletionResult(result);
  };

  const handleLeave = () => {
    soundEffects.playClick();
    leaveStudySession(session.id);
    router.push("/study");
  };

  // Participants data
  const participants = session.participantIds.map(
    (id) =>
      allStudents.find((s) => s.id === id) || {
        id,
        fullName: "Peer Scholar",
        avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
        department: "Computer Science"
      }
  );

  const checklistItems = session.checklist || [];
  const completedTasksCount = checklistItems.filter((t) =>
    t.completedBy.includes(currentUser.id)
  ).length;
  const taskProgress = checklistItems.length
    ? Math.round((completedTasksCount / checklistItems.length) * 100)
    : 0;

  // Study messages for this session from store
  const studyMessages: StudyMessage[] = (useDemoStore() as any).studyMessages?.filter?.(
    (m: StudyMessage) => m.sessionId === session.id
  ) || [
    {
      id: "sm-welcome",
      sessionId: session.id,
      senderId: session.hostId,
      senderName: session.hostName,
      senderAvatar: session.hostAvatar,
      content: `Welcome to the study circle! Today's goal: ${session.description}`,
      timestamp: session.createdAt
    }
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Top Header: Session Info, Mode Switcher & Leave Action */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-5 rounded-2xl glass-card border border-violet-500/30 bg-cyber-dark/90 shadow-glass">
        <div className="flex items-center gap-3.5">
          <Link
            href="/study"
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title="Back to Study Hub"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/30 animate-pulse">
                <Radio className="h-3 w-3" />
                <span>ACTIVE ROOM</span>
              </span>
              <Badge variant="cyan" className="text-xs">
                {session.subject}
              </Badge>
              <Badge variant="violet" className="text-xs">
                {session.level}
              </Badge>
              {session.meetingLink && (
                <a
                  href={session.meetingLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-xs text-cyan-300 bg-cyan-950/60 px-2 py-0.5 rounded-md border border-cyan-800/80 hover:border-cyan-400 transition-colors"
                >
                  <Video className="h-3 w-3" />
                  <span>External Call</span>
                </a>
              )}
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-wide mt-1">
              {session.title}
            </h1>
            <p className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
              <span>Topic: <strong className="text-slate-200">{session.topic}</strong></span>
              <span>•</span>
              <span>Hosted by <strong className="text-cyan-400">{session.hostName}</strong></span>
            </p>
          </div>
        </div>

        {/* Room Mode Switcher & Exit Button */}
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          {/* Mode Switcher */}
          <div className="flex items-center p-1 rounded-xl bg-slate-900 border border-slate-700/80">
            {(["Silent Focus", "Group Discussion", "Problem Solving", "Exam Preparation"] as RoomMode[]).map(
              (mode) => (
                <button
                  key={mode}
                  onClick={() => {
                    soundEffects.playClick();
                    setRoomMode(mode);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                    roomMode === mode
                      ? "bg-violet-600 text-white shadow-glow-violet"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {mode.split(" ")[0]}
                </button>
              )
            )}
          </div>

          <Button
            onClick={handleLeave}
            variant="outline"
            className="h-9 px-3 text-xs text-rose-400 border-rose-500/30 hover:bg-rose-500/10 hover:border-rose-500/50 flex items-center gap-1.5"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Leave</span>
          </Button>
        </div>
      </div>

      {/* Main Grid: Left Focus Room (Pomodoro / Participants / Agenda) | Right Workspace (Chat / Notes / Checklist) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Pomodoro Focus Center & Participants */}
        <div className="lg:col-span-7 space-y-6">
          {/* Pomodoro Timer Center */}
          <div className="p-8 rounded-2xl glass-card border border-violet-500/30 bg-gradient-to-b from-slate-900/90 via-cyber-dark to-slate-950 flex flex-col items-center justify-center text-center relative overflow-hidden shadow-glass">
            {/* Ambient Background Aura */}
            <div
              className={`absolute -top-24 h-64 w-64 rounded-full blur-3xl opacity-20 pointer-events-none transition-colors duration-700 ${
                timerMode === "focus" ? "bg-cyan-500" : "bg-emerald-500"
              }`}
            />

            {/* Timer Mode Badge */}
            <div className="flex items-center gap-2 mb-4">
              <span
                className={`text-xs uppercase font-mono tracking-widest px-3 py-1 rounded-full border ${
                  timerMode === "focus"
                    ? "bg-cyan-500/10 text-cyan-300 border-cyan-500/30"
                    : "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                }`}
              >
                {timerMode === "focus" ? "⚡ Deep Focus Interval" : "☕ Refresh Break"}
              </span>

              <button
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                title={soundEnabled ? "Mute audio cues" : "Unmute audio cues"}
              >
                {soundEnabled ? <Volume2 className="h-4 w-4 text-cyan-400" /> : <VolumeX className="h-4 w-4 text-slate-500" />}
              </button>
            </div>

            {/* Giant Circular Countdown */}
            <div className="relative my-4 flex items-center justify-center">
              <div className="text-6xl sm:text-7xl font-extrabold font-mono tracking-tight text-white drop-shadow-[0_0_20px_rgba(6,182,212,0.4)]">
                {formatTimer(timeLeft)}
              </div>
            </div>

            {/* Presets Selectors */}
            <div className="flex items-center gap-2 mb-6">
              {[25, 45, 50, 60].map((preset) => (
                <button
                  key={preset}
                  onClick={() => handleChangePreset(preset)}
                  className={`px-3 py-1 rounded-lg text-xs font-mono transition-all ${
                    timerPreset === preset
                      ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400/50"
                      : "text-slate-400 hover:text-white border border-transparent"
                  }`}
                >
                  {preset}m
                </button>
              ))}
            </div>

            {/* Primary Controls */}
            <div className="flex items-center gap-4">
              <Button
                onClick={handleToggleTimer}
                className={`h-12 px-8 rounded-xl font-bold text-sm tracking-wide shadow-glow-cyan transition-all flex items-center gap-2 ${
                  timerRunning
                    ? "bg-amber-600 hover:bg-amber-500 text-white"
                    : "bg-gradient-to-r from-violet-600 via-cyan-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-white"
                }`}
              >
                {timerRunning ? (
                  <>
                    <Pause className="h-5 w-5" />
                    <span>Pause Timer</span>
                  </>
                ) : (
                  <>
                    <Play className="h-5 w-5 fill-current" />
                    <span>Start Focus</span>
                  </>
                )}
              </Button>

              <Button
                onClick={handleResetTimer}
                variant="outline"
                className="h-12 px-4 rounded-xl border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800"
                title="Reset timer"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>

            {/* Streak Qualification Status */}
            <div className="mt-6 pt-4 border-t border-slate-800/80 w-full flex items-center justify-between text-xs text-slate-400">
              <div className="flex items-center gap-1.5 font-mono">
                <Clock className="h-3.5 w-3.5 text-violet-400" />
                <span>Elapsed this session: <strong className="text-white">{elapsedFocusMinutes} mins</strong></span>
              </div>

              {elapsedFocusMinutes >= 20 || (session && session.durationMinutes >= 20) ? (
                <span className="text-emerald-400 font-medium flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Streak Qualifying Ready (20m+)
                </span>
              ) : (
                <span className="text-amber-400">
                  {20 - elapsedFocusMinutes}m left for streak credit
                </span>
              )}
            </div>
          </div>

          {/* Active Participants Grid */}
          <div className="p-5 rounded-2xl glass-card border border-violet-500/20 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-cyan-400" />
                <h3 className="text-sm font-semibold text-white">
                  Studying Right Now ({participants.length}/{session.maxParticipants})
                </h3>
              </div>
              <span className="text-xs text-slate-400 font-mono">
                {session.maxParticipants - participants.length} seats available
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {participants.map((p) => {
                const isMe = p.id === currentUser.id;
                const isHost = p.id === session.hostId;

                return (
                  <div
                    key={p.id}
                    className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="relative">
                        <img
                          src={p.avatarUrl}
                          alt={p.fullName}
                          className="h-9 w-9 rounded-full object-cover border border-violet-400/40"
                        />
                        <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-cyber-dark animate-pulse" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-white truncate flex items-center gap-1">
                          <span>{p.fullName}</span>
                          {isMe && <span className="text-[10px] text-cyan-400">(You)</span>}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">
                          {isHost ? "Host" : p.department || "Scholar"}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20 font-mono">
                      <span>In Flow</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Goal & Session Agenda */}
          <div className="p-5 rounded-2xl glass-card border border-cyan-500/20 space-y-2">
            <h4 className="text-xs font-mono text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5" />
              <span>Shared Session Objective</span>
            </h4>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              {session.description}
            </p>
          </div>

          {/* Finish & Claim Streak Action Banner */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-violet-950/60 via-cyber-dark to-cyan-950/60 border border-violet-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-amber-400 text-xs font-semibold">
                <Flame className="h-4 w-4 fill-current" />
                <span>Ready to log your consistency?</span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Complete this study session to claim streak credit, earn XP, and update your study log.
              </p>
            </div>

            <Button
              onClick={handleCompleteSession}
              className="bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-bold text-xs h-10 px-5 shadow-glow-cyan shrink-0"
            >
              <Award className="h-4 w-4 mr-1.5" />
              <span>Complete & Claim Streak</span>
            </Button>
          </div>
        </div>

        {/* Right Column: Interactive Workspace (Notes / Tasks / Chat) */}
        <div className="lg:col-span-5 flex flex-col h-[750px] rounded-2xl glass-card border border-violet-500/30 overflow-hidden bg-cyber-dark/80">
          {/* Workspace Tabs */}
          <div className="flex items-center border-b border-slate-800 bg-slate-900/70 p-2 gap-1.5">
            <button
              onClick={() => setActivePanelTab("chat")}
              className={`flex-1 py-2 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${
                activePanelTab === "chat"
                  ? "bg-violet-600 text-white shadow-glow-violet"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>Group Chat</span>
            </button>

            <button
              onClick={() => setActivePanelTab("tasks")}
              className={`flex-1 py-2 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${
                activePanelTab === "tasks"
                  ? "bg-violet-600 text-white shadow-glow-violet"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <CheckSquare className="h-3.5 w-3.5" />
              <span>Tasks ({completedTasksCount}/{checklistItems.length})</span>
            </button>

            <button
              onClick={() => setActivePanelTab("notes")}
              className={`flex-1 py-2 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${
                activePanelTab === "notes"
                  ? "bg-violet-600 text-white shadow-glow-violet"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Shared Notes</span>
            </button>
          </div>

          {/* Panel Content */}
          <div className="flex-1 overflow-y-auto p-4 flex flex-col justify-between">
            {/* TAB 1: GROUP CHAT */}
            {activePanelTab === "chat" && (
              <div className="flex flex-col h-full justify-between space-y-4">
                {/* Messages Feed */}
                <div className="flex-1 overflow-y-auto space-y-3 pr-1 scrollbar-thin">
                  {studyMessages.map((msg) => {
                    const isMe = msg.senderId === currentUser.id;

                    return (
                      <div
                        key={msg.id}
                        className={`flex items-start gap-2.5 ${isMe ? "flex-row-reverse" : "flex-row"}`}
                      >
                        <img
                          src={msg.senderAvatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"}
                          alt={msg.senderName}
                          className="h-7 w-7 rounded-full object-cover border border-violet-400/30 shrink-0"
                        />
                        <div
                          className={`max-w-[78%] rounded-2xl p-3 text-xs leading-relaxed ${
                            isMe
                              ? "bg-gradient-to-r from-violet-600 to-cyan-600 text-white rounded-tr-none shadow-glow-violet"
                              : "bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-none"
                          }`}
                        >
                          <div className="text-[10px] text-slate-300 font-semibold mb-0.5">
                            {msg.senderName}
                          </div>
                          <div>{msg.content}</div>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={chatBottomRef} />
                </div>

                {/* Chat Input */}
                <form onSubmit={handleSendMessage} className="pt-2 border-t border-slate-800 flex items-center gap-2">
                  <Input
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Discuss questions, share code or encouragement..."
                    className="bg-slate-900/90 border-slate-700 text-xs text-white placeholder:text-slate-500 rounded-xl focus:border-cyan-400"
                  />
                  <Button
                    type="submit"
                    size="sm"
                    className="h-9 px-3 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 text-white shadow-glow-violet shrink-0"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </Button>
                </form>
              </div>
            )}

            {/* TAB 2: TASKS & CHECKLIST */}
            {activePanelTab === "tasks" && (
              <div className="flex flex-col h-full justify-between space-y-4">
                <div className="space-y-4">
                  {/* Task Progress Bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-slate-300">
                      <span>Session Task Progress</span>
                      <span className="font-mono text-cyan-400 font-bold">{taskProgress}%</span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-violet-600 to-cyan-400 h-full rounded-full transition-all duration-300"
                        style={{ width: `${taskProgress}%` }}
                      />
                    </div>
                  </div>

                  {/* Checklist Items */}
                  <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                    {checklistItems.map((task) => {
                      const isDone = task.completedBy.includes(currentUser.id);

                      return (
                        <div
                          key={task.id}
                          onClick={() => handleToggleTask(task.id)}
                          className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                            isDone
                              ? "bg-slate-900/40 border-emerald-500/30 text-slate-400"
                              : "bg-slate-900/80 border-slate-800 hover:border-cyan-500/40 text-slate-200"
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <input
                              type="checkbox"
                              checked={isDone}
                              onChange={() => {}}
                              className="rounded border-slate-700 text-cyan-500 focus:ring-cyan-400 h-4 w-4 bg-slate-800 cursor-pointer"
                            />
                            <span className={`text-xs ${isDone ? "line-through text-slate-500" : ""}`}>
                              {task.text}
                            </span>
                          </div>

                          <span className="text-[10px] font-mono text-slate-500 shrink-0">
                            {task.completedBy.length} completed
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Add Task Input */}
                <form onSubmit={handleAddTask} className="pt-2 border-t border-slate-800 flex items-center gap-2">
                  <Input
                    value={newTaskInput}
                    onChange={(e) => setNewTaskInput(e.target.value)}
                    placeholder="Add an actionable study task..."
                    className="bg-slate-900/90 border-slate-700 text-xs text-white placeholder:text-slate-500 rounded-xl focus:border-cyan-400"
                  />
                  <Button
                    type="submit"
                    size="sm"
                    className="h-9 px-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white shadow-glow-violet shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </Button>
                </form>
              </div>
            )}

            {/* TAB 3: COLLABORATIVE NOTES */}
            {activePanelTab === "notes" && (
              <div className="flex flex-col h-full justify-between space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="flex items-center gap-1.5 font-mono">
                    <FileText className="h-3.5 w-3.5 text-cyan-400" />
                    <span>Markdown Room Scratchpad</span>
                  </span>
                  <span className={notesSaved ? "text-emerald-400 text-[11px]" : "text-amber-400 text-[11px]"}>
                    {notesSaved ? "Saved to room" : "Saving..."}
                  </span>
                </div>

                <Textarea
                  value={notesText}
                  onChange={(e) => handleNotesChange(e.target.value)}
                  placeholder="Record key concepts, formulas, algorithms, or doubt answers shared in this session..."
                  className="w-full flex-1 min-h-[500px] bg-slate-900/90 border-slate-700 focus:border-cyan-400 text-xs text-slate-200 font-mono resize-none rounded-xl p-3 leading-relaxed"
                />

                <div className="text-[11px] text-slate-500">
                  Notes are collaboratively visible to everyone in this study circle.
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Celebration Modal when Qualifying Session Completed */}
      {completionResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-cyber-dark/80 backdrop-blur-md">
          <div className="max-w-md w-full p-6 rounded-2xl glass-card border border-emerald-500/40 bg-slate-950 text-white text-center space-y-4 shadow-[0_0_35px_rgba(16,185,129,0.3)]">
            <div className="h-16 w-16 mx-auto rounded-2xl bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center shadow-glow-cyan">
              <Award className="h-8 w-8 text-slate-950" />
            </div>

            <div>
              <h3 className="text-xl font-bold text-white">
                Study Session Completed!
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                You've built lasting consistency and earned peer study credit.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">XP Earned:</span>
                <span className="text-emerald-400 font-mono font-bold">+{completionResult.xpEarned} XP</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Current Streak:</span>
                <span className="text-amber-400 font-mono font-bold">{completionResult.updatedStreakData.currentStreak} Days</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Total Minutes Studied:</span>
                <span className="text-cyan-300 font-mono font-bold">{completionResult.updatedStreakData.totalStudyMinutes}m</span>
              </div>
            </div>

            {/* Any new milestones unlocked? */}
            {completionResult.newMilestones?.length > 0 && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs text-left">
                <div className="font-bold flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Milestone Unlocked: {completionResult.newMilestones[0].title}!</span>
                </div>
                <div className="text-[11px] text-amber-200/80 mt-0.5">
                  {completionResult.newMilestones[0].tagline} (+{completionResult.newMilestones[0].xpReward} XP)
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 pt-2">
              <Button
                onClick={() => setCompletionResult(null)}
                variant="outline"
                className="flex-1 border-slate-700 text-slate-300 text-xs"
              >
                Stay in Room
              </Button>
              <Link href="/study/streaks" className="flex-1">
                <Button className="w-full bg-gradient-to-r from-violet-600 to-cyan-600 text-white text-xs">
                  View Streak Log
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

