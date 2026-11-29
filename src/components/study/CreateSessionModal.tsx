"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CreateStudySessionSchema } from "@/lib/validation/schemas";
import { useDemoStore } from "@/lib/demo/DemoContext";
import { STUDY_SUBJECTS } from "@/lib/algorithms/studyCircles";
import { soundEffects } from "@/lib/audio";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { BookOpen, Sparkles, Calendar, Clock, Users, ShieldAlert } from "lucide-react";

interface CreateSessionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type FormValues = z.infer<typeof CreateStudySessionSchema>;

export function CreateSessionModal({ open, onOpenChange }: CreateSessionModalProps) {
  const { currentUser, createStudySession } = useDemoStore();

  const todayStr = new Date().toISOString().split("T")[0];

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<FormValues>({
    resolver: zodResolver(CreateStudySessionSchema),
    defaultValues: {
      title: "",
      subject: "Data Structures & Algorithms",
      topic: "",
      description: "",
      date: todayStr,
      startTime: "18:00",
      durationMinutes: 45 as any,
      maxParticipants: 6,
      level: "Intermediate",
      sessionType: "Problem Solving",
      isPrivate: false,
      meetingLink: ""
    }
  });

  const onSubmit = (data: FormValues) => {
    soundEffects.playAchievementChime();

    const newSession = {
      id: `study-${Date.now()}`,
      hostId: currentUser.id,
      hostName: currentUser.fullName,
      hostAvatar: currentUser.avatarUrl,
      title: data.title,
      subject: data.subject as any,
      topic: data.topic,
      description: data.description,
      date: data.date,
      startTime: data.startTime,
      durationMinutes: Number(data.durationMinutes),
      maxParticipants: Number(data.maxParticipants),
      participantIds: [currentUser.id],
      level: data.level,
      sessionType: data.sessionType,
      status: "upcoming" as const,
      isPrivate: Boolean(data.isPrivate),
      meetingLink: data.meetingLink || undefined,
      notes: `# ${data.title}\n\n**Goal**: ${data.description}\n\n### Key Notes:\n- `,
      checklist: [
        {
          id: `task-1`,
          text: `Prepare study environment and review ${data.topic}`,
          completedBy: [],
          createdById: currentUser.id
        },
        {
          id: `task-2`,
          text: `Complete active focus interval`,
          completedBy: [],
          createdById: currentUser.id
        }
      ],
      createdAt: new Date().toISOString()
    };

    createStudySession(newSession);
    reset();
    onOpenChange(false);
  };

  return (
    <Dialog
      isOpen={open}
      onClose={() => onOpenChange(false)}
      className="max-w-2xl max-h-[90vh] overflow-y-auto glass-card bg-cyber-dark/95 border-violet-500/30 text-white"
    >
      <DialogHeader>
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-violet-600 to-cyan-500 flex items-center justify-center">
            <BookOpen className="h-5 w-5 text-white" />
          </div>
          <div>
            <DialogTitle className="text-xl font-heading text-white">
              Host a Study Circle
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-400">
              Create a focused virtual study room and invite peers to study together.
            </DialogDescription>
          </div>
        </div>
      </DialogHeader>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-2">
          {/* Title */}
          <div>
            <label className="text-xs font-semibold text-slate-300 mb-1 block">
              Session Title *
            </label>
            <Input
              placeholder="e.g., LeetCode Dynamic Programming Deep Dive"
              className="bg-slate-900/80 border-slate-700 focus:border-cyan-400 text-sm"
              {...register("title")}
            />
            {errors.title && (
              <p className="text-xs text-rose-400 mt-1">{errors.title.message}</p>
            )}
          </div>

          {/* Subject & Topic */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1 block">
                Subject *
              </label>
              <select
                className="w-full h-10 px-3 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-xs focus:border-cyan-400 focus:outline-none"
                {...register("subject")}
              >
                {STUDY_SUBJECTS.map((sub) => (
                  <option key={sub.name} value={sub.name} className="bg-slate-900 text-white">
                    {sub.name} ({sub.category})
                  </option>
                ))}
              </select>
              {errors.subject && (
                <p className="text-xs text-rose-400 mt-1">{errors.subject.message}</p>
              )}
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1 block">
                Specific Topic *
              </label>
              <Input
                placeholder="e.g., Binary Trees, SQL Indexing, React Hooks"
                className="bg-slate-900/80 border-slate-700 focus:border-cyan-400 text-xs"
                {...register("topic")}
              />
              {errors.topic && (
                <p className="text-xs text-rose-400 mt-1">{errors.topic.message}</p>
              )}
            </div>
          </div>

          {/* Description & Goal */}
          <div>
            <label className="text-xs font-semibold text-slate-300 mb-1 block">
              Study Goal & Agenda *
            </label>
            <Textarea
              placeholder="Outline what the group will accomplish in this session (e.g. solve 3 medium tree questions, discuss time complexity tradeoffs)..."
              rows={3}
              className="bg-slate-900/80 border-slate-700 focus:border-cyan-400 text-xs resize-none"
              {...register("description")}
            />
            {errors.description && (
              <p className="text-xs text-rose-400 mt-1">{errors.description.message}</p>
            )}
          </div>

          {/* Date, Time & Duration */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1">
                <Calendar className="h-3 w-3 text-violet-400" />
                <span>Date *</span>
              </label>
              <Input
                type="date"
                min={todayStr}
                className="bg-slate-900/80 border-slate-700 focus:border-cyan-400 text-xs"
                {...register("date")}
              />
              {errors.date && (
                <p className="text-xs text-rose-400 mt-1">{errors.date.message}</p>
              )}
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1">
                <Clock className="h-3 w-3 text-cyan-400" />
                <span>Start Time *</span>
              </label>
              <Input
                type="time"
                className="bg-slate-900/80 border-slate-700 focus:border-cyan-400 text-xs"
                {...register("startTime")}
              />
              {errors.startTime && (
                <p className="text-xs text-rose-400 mt-1">{errors.startTime.message}</p>
              )}
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1 block">
                Duration *
              </label>
              <select
                className="w-full h-10 px-3 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-xs focus:border-cyan-400 focus:outline-none"
                {...register("durationMinutes")}
              >
                <option value="25" className="bg-slate-900">25 min (Pomodoro)</option>
                <option value="30" className="bg-slate-900">30 min</option>
                <option value="45" className="bg-slate-900">45 min (Standard)</option>
                <option value="60" className="bg-slate-900">60 min (Deep Work)</option>
                <option value="90" className="bg-slate-900">90 min</option>
                <option value="120" className="bg-slate-900">120 min (Extended)</option>
              </select>
            </div>
          </div>

          {/* Level, Type & Max Participants */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1 block">
                Study Level *
              </label>
              <select
                className="w-full h-10 px-3 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-xs focus:border-cyan-400 focus:outline-none"
                {...register("level")}
              >
                <option value="Beginner" className="bg-slate-900">Beginner</option>
                <option value="Intermediate" className="bg-slate-900">Intermediate</option>
                <option value="Advanced" className="bg-slate-900">Advanced</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1 block">
                Session Type *
              </label>
              <select
                className="w-full h-10 px-3 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-xs focus:border-cyan-400 focus:outline-none"
                {...register("sessionType")}
              >
                <option value="Problem Solving" className="bg-slate-900">Problem Solving</option>
                <option value="Silent Study" className="bg-slate-900">Silent Study</option>
                <option value="Group Discussion" className="bg-slate-900">Group Discussion</option>
                <option value="Doubt Solving" className="bg-slate-900">Doubt Solving</option>
                <option value="Exam Preparation" className="bg-slate-900">Exam Preparation</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1">
                <Users className="h-3 w-3 text-amber-400" />
                <span>Max Seats (2-50)</span>
              </label>
              <Input
                type="number"
                min={2}
                max={50}
                className="bg-slate-900/80 border-slate-700 focus:border-cyan-400 text-xs"
                {...register("maxParticipants", { valueAsNumber: true })}
              />
              {errors.maxParticipants && (
                <p className="text-xs text-rose-400 mt-1">{errors.maxParticipants.message}</p>
              )}
            </div>
          </div>

          {/* Optional Meeting Link & Privacy */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1 block">
                Optional Virtual Link (Google Meet / Zoom / Discord)
              </label>
              <Input
                placeholder="https://meet.google.com/..."
                className="bg-slate-900/80 border-slate-700 focus:border-cyan-400 text-xs"
                {...register("meetingLink")}
              />
              {errors.meetingLink && (
                <p className="text-xs text-rose-400 mt-1">{errors.meetingLink.message}</p>
              )}
            </div>

            <div className="flex items-center gap-3 pt-6">
              <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300">
                <input
                  type="checkbox"
                  className="rounded border-slate-700 text-violet-600 focus:ring-violet-500 h-4 w-4 bg-slate-900"
                  {...register("isPrivate")}
                />
                <span>Private Circle (Invite only)</span>
              </label>
            </div>
          </div>

          <DialogFooter className="pt-4 border-t border-slate-800">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="border-slate-700 text-slate-300 text-xs"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white text-xs px-5 shadow-glow-violet"
            >
              <Sparkles className="h-3.5 w-3.5 mr-1.5" />
              <span>Launch Study Circle</span>
            </Button>
          </DialogFooter>
        </form>
    </Dialog>
  );
}
