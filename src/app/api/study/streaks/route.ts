import { NextResponse } from "next/server";
import { DEMO_STUDY_STREAKS } from "@/lib/demo/demoData";
import { processSessionCompletion } from "@/lib/algorithms/studyCircles";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const studentId = searchParams.get("studentId") || "student-1";

  const streak = DEMO_STUDY_STREAKS[studentId] || {
    studentId,
    currentStreak: 0,
    longestStreak: 0,
    totalStudyDays: 0,
    totalStudyMinutes: 0,
    weeklyGoalHours: 10,
    completedSessionsCount: 0,
    studyDates: {},
    unlockedMilestones: []
  };

  return NextResponse.json({
    success: true,
    data: streak
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { studentId, sessionId, durationMinutes, sessionDate } = body;

    if (!studentId || !sessionId || !durationMinutes) {
      return NextResponse.json(
        { success: false, error: "studentId, sessionId, and durationMinutes are required" },
        { status: 400 }
      );
    }

    const currentStreakData = DEMO_STUDY_STREAKS[studentId] || {
      studentId,
      currentStreak: 0,
      longestStreak: 0,
      totalStudyDays: 0,
      totalStudyMinutes: 0,
      weeklyGoalHours: 10,
      completedSessionsCount: 0,
      studyDates: {},
      unlockedMilestones: []
    };

    const result = processSessionCompletion({
      streakData: currentStreakData,
      sessionDurationMinutes: Number(durationMinutes),
      sessionDate: sessionDate || new Date().toISOString().split("T")[0],
      sessionId
    });

    return NextResponse.json({
      success: true,
      data: result
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to process session completion" },
      { status: 500 }
    );
  }
}

