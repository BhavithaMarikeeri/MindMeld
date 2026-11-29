import {
  StudentProfile,
  StudyBuddyMatch,
  StudyStreakData,
  StudyStreakMilestone,
  StudySubject
} from "@/types";

export const STUDY_SUBJECTS: { name: StudySubject; category: string; color: string }[] = [
  { name: "DSA", category: "Computer Science", color: "from-violet-600 to-indigo-600" },
  { name: "C++", category: "Languages", color: "from-blue-600 to-cyan-600" },
  { name: "Java", category: "Languages", color: "from-amber-600 to-orange-600" },
  { name: "Python", category: "Languages", color: "from-emerald-600 to-teal-600" },
  { name: "Web Development", category: "Engineering", color: "from-pink-600 to-rose-600" },
  { name: "Mathematics", category: "Core Science", color: "from-purple-600 to-fuchsia-600" },
  { name: "Physics", category: "Core Science", color: "from-cyan-600 to-blue-600" },
  { name: "Chemistry", category: "Core Science", color: "from-lime-600 to-green-600" },
  { name: "AI/ML", category: "Advanced CS", color: "from-violet-500 to-purple-700" },
  { name: "Data Science", category: "Advanced CS", color: "from-indigo-500 to-cyan-600" },
  { name: "Operating Systems", category: "Systems", color: "from-red-600 to-amber-600" },
  { name: "DBMS", category: "Systems", color: "from-teal-600 to-emerald-700" },
  { name: "Computer Networks", category: "Systems", color: "from-sky-600 to-indigo-600" },
  { name: "Cybersecurity", category: "Security", color: "from-rose-600 to-purple-600" }
];

export const STUDY_STREAK_MILESTONES: StudyStreakMilestone[] = [
  {
    days: 3,
    title: "Getting Started",
    tagline: "Took the first steps toward an unbroken study routine.",
    xpReward: 100,
    tier: "bronze"
  },
  {
    days: 7,
    title: "Consistent Learner",
    tagline: "One full week of collective focus and deliberate practice.",
    xpReward: 200,
    tier: "silver"
  },
  {
    days: 14,
    title: "Focus Champion",
    tagline: "Two weeks of deep flow. Studying has become second nature.",
    xpReward: 350,
    tier: "gold"
  },
  {
    days: 30,
    title: "Study Warrior",
    tagline: "A whole month of daily dedication. Procrastination is conquered.",
    xpReward: 500,
    tier: "platinum"
  },
  {
    days: 50,
    title: "Discipline Master",
    tagline: "Fifty days of uninterrupted intellectual momentum.",
    xpReward: 750,
    tier: "diamond"
  },
  {
    days: 100,
    title: "Legendary Learner",
    tagline: "Centurion status. An elite standard of consistency across the campus.",
    xpReward: 1500,
    tier: "master"
  }
];

export const MIN_QUALIFYING_STUDY_MINUTES = 20;

/**
 * Calculates updated streak state when completing a session.
 * Enforces:
 * 1. Minimum 20 minutes required for qualifying streak credit.
 * 2. Duplicate daily credit prevention (counts once per calendar day).
 * 3. Graceful streak tracking preserving longest streak on breaks.
 * 4. Milestone unlocking rules with XP awards.
 */
export function processSessionCompletion({
  streakData,
  sessionDurationMinutes,
  sessionDate,
  sessionId
}: {
  streakData: StudyStreakData;
  sessionDurationMinutes: number;
  sessionDate: string; // YYYY-MM-DD
  sessionId: string;
}): {
  qualified: boolean;
  streakIncremented?: boolean;
  updatedStreakData: StudyStreakData;
  xpEarned: number;
  newMilestones: StudyStreakMilestone[];
  isNewDayCredit: boolean;
  message: string;
} {
  const isQualified = sessionDurationMinutes >= MIN_QUALIFYING_STUDY_MINUTES;

  // Base XP: 1 XP per minute studied + bonus 50 XP if qualified
  let xpEarned = Math.round(sessionDurationMinutes * 1.2);
  if (isQualified) xpEarned += 50;

  const existingLog = streakData.studyDates[sessionDate];
  const updatedStudyDates = { ...streakData.studyDates };

  if (existingLog) {
    updatedStudyDates[sessionDate] = {
      date: sessionDate,
      minutes: existingLog.minutes + sessionDurationMinutes,
      sessionIds: existingLog.sessionIds.includes(sessionId)
        ? existingLog.sessionIds
        : [...existingLog.sessionIds, sessionId]
    };
  } else {
    updatedStudyDates[sessionDate] = {
      date: sessionDate,
      minutes: sessionDurationMinutes,
      sessionIds: [sessionId]
    };
  }

  const isAlreadyCreditedToday = streakData.lastStudiedDate === sessionDate;

  let newCurrentStreak = streakData.currentStreak;
  let isNewDayCredit = false;

  if (isQualified && !isAlreadyCreditedToday) {
    isNewDayCredit = true;
    if (!streakData.lastStudiedDate) {
      newCurrentStreak = 1;
    } else {
      const lastDate = new Date(streakData.lastStudiedDate);
      const currDate = new Date(sessionDate);
      const diffTime = currDate.getTime() - lastDate.getTime();
      const diffDays = Math.round(diffTime / (1000 * 3600 * 24));

      if (diffDays === 1) {
        newCurrentStreak = streakData.currentStreak + 1;
      } else if (diffDays <= 0) {
        newCurrentStreak = streakData.currentStreak;
      } else {
        // Break in streak: restart at 1, but longest streak is preserved!
        newCurrentStreak = 1;
      }
    }
  }

  const newLongestStreak = Math.max(streakData.longestStreak, newCurrentStreak);
  const totalStudyDays = Object.keys(updatedStudyDates).length;
  const totalStudyMinutes = streakData.totalStudyMinutes + sessionDurationMinutes;
  const completedSessionsCount = streakData.completedSessionsCount + 1;

  // Check for newly unlocked milestones
  const unlocked = new Set(streakData.unlockedMilestones || []);
  const newMilestones: StudyStreakMilestone[] = [];

  STUDY_STREAK_MILESTONES.forEach((ms) => {
    if (newCurrentStreak >= ms.days && !unlocked.has(ms.days)) {
      newMilestones.push(ms);
      unlocked.add(ms.days);
      xpEarned += ms.xpReward;
    }
  });

  const updatedStreakData: StudyStreakData = {
    ...streakData,
    currentStreak: newCurrentStreak,
    longestStreak: newLongestStreak,
    totalStudyDays,
    totalStudyMinutes,
    completedSessionsCount,
    lastStudiedDate: isQualified ? sessionDate : streakData.lastStudiedDate,
    studyDates: updatedStudyDates,
    unlockedMilestones: Array.from(unlocked)
  };

  let message = "";
  if (!isQualified) {
    message = `Session logged (${sessionDurationMinutes}m). Need 20+ mins in a single session to count toward your daily streak.`;
  } else if (isAlreadyCreditedToday) {
    message = `Awesome focus session! Today's streak was already credited. Added +${sessionDurationMinutes} mins to your weekly study total.`;
  } else {
    message = `Daily study streak unlocked! You are now on a ${newCurrentStreak}-day streak.`;
  }

  return {
    qualified: isQualified,
    streakIncremented: isNewDayCredit,
    isNewDayCredit,
    updatedStreakData,
    xpEarned,
    newMilestones,
    message
  };
}

/**
 * Calculates Study Buddy Match score & explanation between two students.
 * Supports both dual-argument (currentStudent, peerStudent) and single object ({ currentStudent, candidateStudent, ... })
 */
export function calculateStudyBuddyMatch(
  currentStudentOrParams: any,
  peerStudentArg?: any
): any {
  let currentStudent: StudentProfile;
  let peerStudent: StudentProfile;

  if (currentStudentOrParams && currentStudentOrParams.currentStudent) {
    currentStudent = currentStudentOrParams.currentStudent;
    peerStudent = currentStudentOrParams.candidateStudent || currentStudentOrParams.peerStudent;
  } else {
    currentStudent = currentStudentOrParams;
    peerStudent = peerStudentArg;
  }

  const skillsA = Array.isArray(currentStudent?.skills) ? currentStudent.skills : [];
  const skillsB = Array.isArray(peerStudent?.skills) ? peerStudent.skills : [];
  const studentSkillsA = new Set(skillsA.map((s) => s.toLowerCase()));
  const studentSkillsB = new Set(skillsB.map((s) => s.toLowerCase()));

  const sharedSubjects: string[] = [];

  STUDY_SUBJECTS.forEach(({ name }) => {
    const term = name.toLowerCase();
    const matchA = studentSkillsA.has(term) || skillsA.some((s) => s.toLowerCase().includes(term));
    const matchB = studentSkillsB.has(term) || skillsB.some((s) => s.toLowerCase().includes(term));
    if (matchA && matchB) {
      sharedSubjects.push(name);
    }
  });

  // Default to common computer science / engineering if list is empty
  if (sharedSubjects.length === 0) {
    if (studentSkillsA.has("python") && studentSkillsB.has("python")) sharedSubjects.push("Python");
    if (studentSkillsA.has("react") && studentSkillsB.has("react")) sharedSubjects.push("Web Development");
    if (sharedSubjects.length === 0) sharedSubjects.push("DSA");
  }

  // Level proximity (Beginner/Intermediate/Advanced)
  const levels = ["Beginner", "Intermediate", "Advanced", "Expert"];
  const levelA = currentStudent?.experienceLevel || "Intermediate";
  const levelB = peerStudent?.experienceLevel || "Intermediate";
  const diff = Math.abs(levels.indexOf(levelA) - levels.indexOf(levelB));
  const levelScore = Math.max(0, 30 - diff * 10);

  // Availability compatibility
  const hoursA = currentStudent?.availableHoursPerWeek || 15;
  const hoursB = peerStudent?.availableHoursPerWeek || 15;
  const hourDiff = Math.abs(hoursA - hoursB);
  const hourScore = Math.max(0, 30 - hourDiff * 2);

  // Subject overlap score
  const subjectScore = Math.min(40, sharedSubjects.length * 20);

  const matchingScore = Math.min(99, Math.max(50, levelScore + hourScore + subjectScore));

  const preferredTimes = ["6:00 PM - 8:00 PM", "8:00 PM - 10:00 PM", "Weekend Mornings"];

  let explanation = "";
  if (sharedSubjects.length > 1) {
    explanation = `High synergy: You both actively study ${sharedSubjects.slice(0, 2).join(" & ")} with synchronized study hours (~${hoursB}h/wk).`;
  } else {
    explanation = `Both preparing for ${sharedSubjects[0] || "core subjects"} with compatible ${levelB} problem-solving levels.`;
  }

  const matchReasons = [
    explanation,
    `Compatible study pace (~${hoursB} hours/week)`,
    `Aligned with ${levelB} problem-solving tier`
  ];

  return {
    student: peerStudent,
    sharedSubjects,
    commonSubjects: sharedSubjects,
    matchingScore,
    score: matchingScore,
    explanation,
    matchReasons,
    preferredTimes
  };
}
