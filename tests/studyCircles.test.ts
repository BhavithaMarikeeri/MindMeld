import { describe, it, expect } from "vitest";
import {
  processSessionCompletion,
  calculateStudyBuddyMatch,
  MIN_QUALIFYING_STUDY_MINUTES,
  STUDY_STREAK_MILESTONES
} from "../src/lib/algorithms/studyCircles";
import { CreateStudySessionSchema } from "../src/lib/validation/schemas";
import { StudyStreakData, StudentProfile } from "../src/types";

describe("Study Circles & Habit Ecosystem", () => {
  const initialStreakData: StudyStreakData = {
    studentId: "test-student-1",
    currentStreak: 0,
    longestStreak: 0,
    totalStudyDays: 0,
    totalStudyMinutes: 0,
    weeklyGoalHours: 10,
    completedSessionsCount: 0,
    studyDates: {},
    unlockedMilestones: []
  };

  it("does not increment streak if session duration is under 20 minutes", () => {
    const result = processSessionCompletion({
      streakData: initialStreakData,
      sessionDurationMinutes: 15, // under 20 minutes
      sessionDate: "2026-11-10",
      sessionId: "s1"
    });

    expect(result.streakIncremented).toBe(false);
    expect(result.updatedStreakData.currentStreak).toBe(0);
    expect(result.updatedStreakData.totalStudyMinutes).toBe(15);
    expect(result.updatedStreakData.completedSessionsCount).toBe(1);
  });

  it("increments streak when session duration reaches 20 minutes or more", () => {
    const result = processSessionCompletion({
      streakData: initialStreakData,
      sessionDurationMinutes: 25,
      sessionDate: "2026-11-10",
      sessionId: "s1"
    });

    expect(result.streakIncremented).toBe(true);
    expect(result.updatedStreakData.currentStreak).toBe(1);
    expect(result.updatedStreakData.longestStreak).toBe(1);
    expect(result.updatedStreakData.totalStudyDays).toBe(1);
    expect(result.updatedStreakData.totalStudyMinutes).toBe(25);
    expect(result.xpEarned).toBeGreaterThan(0);
  });

  it("prevents duplicate streak increment on the same calendar day", () => {
    // Session 1 on 2026-11-10
    const firstResult = processSessionCompletion({
      streakData: initialStreakData,
      sessionDurationMinutes: 45,
      sessionDate: "2026-11-10",
      sessionId: "s1"
    });

    expect(firstResult.streakIncremented).toBe(true);
    expect(firstResult.updatedStreakData.currentStreak).toBe(1);

    // Session 2 on the SAME day 2026-11-10
    const secondResult = processSessionCompletion({
      streakData: firstResult.updatedStreakData,
      sessionDurationMinutes: 30,
      sessionDate: "2026-11-10",
      sessionId: "s2"
    });

    // Should accumulate minutes and sessions, but NOT increment daily streak count again
    expect(secondResult.streakIncremented).toBe(false);
    expect(secondResult.updatedStreakData.currentStreak).toBe(1);
    expect(secondResult.updatedStreakData.totalStudyDays).toBe(1);
    expect(secondResult.updatedStreakData.totalStudyMinutes).toBe(75);
    expect(secondResult.updatedStreakData.completedSessionsCount).toBe(2);
  });

  it("increments streak on consecutive calendar days", () => {
    // Day 1
    const day1Result = processSessionCompletion({
      streakData: initialStreakData,
      sessionDurationMinutes: 30,
      sessionDate: "2026-11-10",
      sessionId: "s1"
    });
    expect(day1Result.updatedStreakData.currentStreak).toBe(1);

    // Day 2 (consecutive)
    const day2Result = processSessionCompletion({
      streakData: day1Result.updatedStreakData,
      sessionDurationMinutes: 45,
      sessionDate: "2026-11-11",
      sessionId: "s2"
    });
    expect(day2Result.streakIncremented).toBe(true);
    expect(day2Result.updatedStreakData.currentStreak).toBe(2);
    expect(day2Result.updatedStreakData.longestStreak).toBe(2);
  });

  it("resets current streak upon missed days but permanently preserves longest streak", () => {
    const streakAfter3Days: StudyStreakData = {
      ...initialStreakData,
      currentStreak: 5,
      longestStreak: 5,
      totalStudyDays: 5,
      lastStudiedDate: "2026-11-05"
    };

    // New session on 2026-11-10 (more than 1 day after 2026-11-05)
    const result = processSessionCompletion({
      streakData: streakAfter3Days,
      sessionDurationMinutes: 60,
      sessionDate: "2026-11-10",
      sessionId: "s-resume"
    });

    expect(result.streakIncremented).toBe(true);
    expect(result.updatedStreakData.currentStreak).toBe(1); // restarts at 1
    expect(result.updatedStreakData.longestStreak).toBe(5); // preserved!
  });

  it("unlocks milestone awards when reaching milestone tiers", () => {
    const streakAt2Days: StudyStreakData = {
      ...initialStreakData,
      currentStreak: 2,
      longestStreak: 2,
      lastStudiedDate: "2026-11-09",
      unlockedMilestones: []
    };

    // Reaching Day 3
    const result = processSessionCompletion({
      streakData: streakAt2Days,
      sessionDurationMinutes: 30,
      sessionDate: "2026-11-10",
      sessionId: "s-m3"
    });

    expect(result.updatedStreakData.currentStreak).toBe(3);
    const hasMilestone3 = result.newMilestones.some((m) => m.days === 3);
    expect(hasMilestone3).toBe(true);
    expect(result.updatedStreakData.unlockedMilestones).toContain(3);
    expect(result.xpEarned).toBeGreaterThanOrEqual(150); // Session XP + Milestone bonus
  });

  it("calculates accurate study buddy compatibility scores and explanations", () => {
    const studentA = {
      id: "std-a",
      fullName: "Alice Student",
      skills: ["Python", "DSA", "DBMS"],
      interests: ["Data Structures & Algorithms", "Operating Systems"],
      experienceLevel: "Intermediate",
      availableHoursPerWeek: 15
    } as StudentProfile;

    const studentB = {
      id: "std-b",
      fullName: "Bob Collaborator",
      skills: ["Java", "DSA", "SQL"],
      interests: ["Data Structures & Algorithms", "AI/ML"],
      experienceLevel: "Intermediate",
      availableHoursPerWeek: 18
    } as StudentProfile;

    const match = calculateStudyBuddyMatch({
      currentStudent: studentA,
      candidateStudent: studentB,
      currentStreak: 7,
      candidateStreak: 8,
      preferredSubject: "Data Structures & Algorithms"
    });

    expect(match.score).toBeGreaterThanOrEqual(70);
    expect(match.commonSubjects).toContain("DSA");
    expect(match.matchReasons.length).toBeGreaterThan(0);
  });

  it("validates study session creation with Zod schema", () => {
    const validPayload = {
      title: "Operating Systems Memory Management Review",
      subject: "Operating Systems",
      topic: "Paging and Virtual Memory",
      description: "Discuss page replacement algorithms (LRU, FIFO) and solve numerical questions.",
      date: "2026-11-15",
      startTime: "19:00",
      durationMinutes: "45",
      maxParticipants: 8,
      level: "Intermediate",
      sessionType: "Problem Solving",
      isPrivate: false,
      meetingLink: "https://meet.google.com/abc-defg-hij"
    };

    const parsed = CreateStudySessionSchema.safeParse(validPayload);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.durationMinutes).toBe(45);
      expect(parsed.data.maxParticipants).toBe(8);
    }

    // Invalid payload (too short title, invalid duration)
    const invalidPayload = {
      title: "Hi",
      subject: "",
      topic: "",
      description: "short",
      date: "2026-11-15",
      startTime: "19:00",
      durationMinutes: "15", // not in (25, 30, 45, 60, 90, 120)
      maxParticipants: 1, // min is 2
      level: "Intermediate",
      sessionType: "Problem Solving"
    };

    const failParsed = CreateStudySessionSchema.safeParse(invalidPayload);
    expect(failParsed.success).toBe(false);
  });
});
