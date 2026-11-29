"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import {
  StudentProfile,
  Team,
  Mission,
  Task,
  Connection,
  ConnectionRequest,
  ActivityNotification,
  ChatMessage,
  AnonymousFeedback,
  GeneratedProjectIdea,
  StudySession,
  StudyMessage,
  StudyStreakData
} from "@/types";
import { DemoStore } from "./store";
import { DEMO_STUDENTS, DEMO_STUDY_SESSIONS, DEMO_STUDY_STREAKS } from "./demoData";

interface DemoContextType {
  currentUser: StudentProfile;
  allStudents: StudentProfile[];
  teams: Team[];
  tasks: Task[];
  missions: Mission[];
  connections: Connection[];
  connectionRequests: ConnectionRequest[];
  notifications: ActivityNotification[];
  messages: ChatMessage[];
  feedback: AnonymousFeedback[];
  savedIdeas: GeneratedProjectIdea[];
  studySessions: StudySession[];
  studyStreak: StudyStreakData;
  savedSessionIds: string[];
  unreadNotifsCount: number;
  isDemoMode: boolean;
  switchUser: (userId: string) => void;
  updateProfile: (data: Partial<StudentProfile>) => void;
  createTeam: (team: Team) => void;
  createTask: (task: Task) => void;
  updateTask: (taskId: string, updates: Partial<Task>) => void;
  deleteTask: (taskId: string) => void;
  createMission: (mission: Mission) => void;
  sendConnectionRequest: (receiverId: string, message?: string) => void;
  acceptConnectionRequest: (requestId: string) => void;
  rejectConnectionRequest: (requestId: string) => void;
  removeConnection: (connectionId: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  sendMessage: (msg: Omit<ChatMessage, "id" | "timestamp">) => void;
  submitFeedback: (fb: Omit<AnonymousFeedback, "id" | "submittedAt" | "isModerated">) => void;
  saveProjectIdea: (idea: GeneratedProjectIdea) => void;
  createStudySession: (session: StudySession) => void;
  joinStudySession: (sessionId: string) => { success: boolean; message: string };
  leaveStudySession: (sessionId: string) => void;
  sendStudyMessage: (sessionId: string, content: string) => void;
  updateStudyNotes: (sessionId: string, notes: string) => void;
  toggleStudyTask: (sessionId: string, taskId: string) => void;
  addStudyTask: (sessionId: string, text: string) => void;
  completeQualifyingSession: (sessionId: string, durationMinutes: number) => any;
  updateWeeklyGoalHours: (hours: number) => void;
  toggleSaveSession: (sessionId: string) => boolean;
  resetAllDemoData: () => void;
  refreshState: () => void;
}

const DemoContext = createContext<DemoContextType | undefined>(undefined);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const [currentUser, setCurrentUser] = useState<StudentProfile>(DEMO_STUDENTS[0]);
  const [allStudents, setAllStudents] = useState<StudentProfile[]>(DEMO_STUDENTS);
  const [teams, setTeams] = useState<Team[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [missions, setMissions] = useState<Mission[]>([]);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [connectionRequests, setConnectionRequests] = useState<ConnectionRequest[]>([]);
  const [notifications, setNotifications] = useState<ActivityNotification[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [feedback, setFeedback] = useState<AnonymousFeedback[]>([]);
  const [savedIdeas, setSavedIdeas] = useState<GeneratedProjectIdea[]>([]);
  const [studySessions, setStudySessions] = useState<StudySession[]>(DEMO_STUDY_SESSIONS);
  const [studyStreak, setStudyStreak] = useState<StudyStreakData>(DEMO_STUDY_STREAKS["student-1"]);
  const [savedSessionIds, setSavedSessionIds] = useState<string[]>([]);
  const [isDemoMode] = useState<boolean>(true); // Fallback active when Supabase env variables are unconfigured

  const refreshState = useCallback(() => {
    if (typeof window === "undefined") return;
    const user = DemoStore.getCurrentUser();
    setCurrentUser(user);
    setAllStudents(DemoStore.getStudents());
    setTeams(DemoStore.getTeams());
    setTasks(DemoStore.getTasks());
    setMissions(DemoStore.getMissions());
    setConnections(DemoStore.getConnections());
    setConnectionRequests(DemoStore.getConnectionRequests());
    setNotifications(DemoStore.getNotifications());
    setMessages(DemoStore.getMessages());
    setFeedback(DemoStore.getFeedback());
    setSavedIdeas(DemoStore.getSavedIdeas());
    setStudySessions(DemoStore.getStudySessions());
    setStudyStreak(DemoStore.getStudyStreak(user.id));
    setSavedSessionIds(DemoStore.getSavedSessions(user.id));
  }, []);

  useEffect(() => {
    setMounted(true);
    refreshState();

    const handleStorage = () => refreshState();
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [refreshState]);

  const switchUser = (userId: string) => {
    DemoStore.setCurrentUser(userId);
    refreshState();
  };

  const updateProfile = (data: Partial<StudentProfile>) => {
    DemoStore.updateProfile(data);
    refreshState();
  };

  const createTeam = (team: Team) => {
    DemoStore.addTeam(team);
    refreshState();
  };

  const createTask = (task: Task) => {
    DemoStore.addTask(task);
    refreshState();
  };

  const updateTask = (taskId: string, updates: Partial<Task>) => {
    DemoStore.updateTask(taskId, updates);
    refreshState();
  };

  const deleteTask = (taskId: string) => {
    DemoStore.deleteTask(taskId);
    refreshState();
  };

  const createMission = (mission: Mission) => {
    DemoStore.addMission(mission);
    refreshState();
  };

  const sendConnectionRequest = (receiverId: string, message?: string) => {
    DemoStore.sendConnectionRequest(receiverId, message);
    refreshState();
  };

  const acceptConnectionRequest = (requestId: string) => {
    DemoStore.acceptConnectionRequest(requestId);
    refreshState();
  };

  const rejectConnectionRequest = (requestId: string) => {
    DemoStore.rejectConnectionRequest(requestId);
    refreshState();
  };

  const removeConnection = (connectionId: string) => {
    DemoStore.removeConnection(connectionId);
    refreshState();
  };

  const markNotificationRead = (id: string) => {
    DemoStore.markNotificationAsRead(id);
    refreshState();
  };

  const markAllNotificationsRead = () => {
    DemoStore.markAllNotificationsRead();
    refreshState();
  };

  const sendMessage = (msg: Omit<ChatMessage, "id" | "timestamp">) => {
    DemoStore.sendMessage(msg);
    refreshState();
  };

  const submitFeedback = (fb: Omit<AnonymousFeedback, "id" | "submittedAt" | "isModerated">) => {
    DemoStore.submitFeedback(fb);
    refreshState();
  };

  const saveProjectIdea = (idea: GeneratedProjectIdea) => {
    DemoStore.saveProjectIdea(idea);
    refreshState();
  };

  const createStudySession = (session: StudySession) => {
    DemoStore.createStudySession(session);
    refreshState();
  };

  const joinStudySession = (sessionId: string) => {
    const res = DemoStore.joinStudySession(sessionId, currentUser.id);
    refreshState();
    return res;
  };

  const leaveStudySession = (sessionId: string) => {
    DemoStore.leaveStudySession(sessionId, currentUser.id);
    refreshState();
  };

  const sendStudyMessage = (sessionId: string, content: string) => {
    DemoStore.sendStudyMessage({
      sessionId,
      senderId: currentUser.id,
      senderName: currentUser.fullName,
      senderAvatar: currentUser.avatarUrl,
      content
    });
    refreshState();
  };

  const updateStudyNotes = (sessionId: string, notes: string) => {
    DemoStore.updateStudyNotes(sessionId, notes);
    refreshState();
  };

  const toggleStudyTask = (sessionId: string, taskId: string) => {
    DemoStore.toggleStudyTask(sessionId, taskId, currentUser.id);
    refreshState();
  };

  const addStudyTask = (sessionId: string, text: string) => {
    DemoStore.addStudyTask(sessionId, text, currentUser.id);
    refreshState();
  };

  const completeQualifyingSession = (sessionId: string, durationMinutes: number) => {
    const res = DemoStore.completeQualifyingStudySession({
      sessionId,
      studentId: currentUser.id,
      sessionDurationMinutes: durationMinutes
    });
    refreshState();
    return res;
  };

  const updateWeeklyGoalHours = (hours: number) => {
    DemoStore.setWeeklyGoalHours(currentUser.id, hours);
    refreshState();
  };

  const toggleSaveSession = (sessionId: string) => {
    const res = DemoStore.toggleSaveSession(currentUser.id, sessionId);
    refreshState();
    return res;
  };

  const resetAllDemoData = () => {
    DemoStore.resetDemoData();
    refreshState();
  };

  const unreadNotifsCount = notifications.filter((n) => !n.isRead).length;

  return (
    <DemoContext.Provider
      value={{
        currentUser,
        allStudents,
        teams,
        tasks,
        missions,
        connections,
        connectionRequests,
        notifications,
        messages,
        feedback,
        savedIdeas,
        studySessions,
        studyStreak,
        savedSessionIds,
        unreadNotifsCount,
        isDemoMode,
        switchUser,
        updateProfile,
        createTeam,
        createTask,
        updateTask,
        deleteTask,
        createMission,
        sendConnectionRequest,
        acceptConnectionRequest,
        rejectConnectionRequest,
        removeConnection,
        markNotificationRead,
        markAllNotificationsRead,
        sendMessage,
        submitFeedback,
        saveProjectIdea,
        createStudySession,
        joinStudySession,
        leaveStudySession,
        sendStudyMessage,
        updateStudyNotes,
        toggleStudyTask,
        addStudyTask,
        completeQualifyingSession,
        updateWeeklyGoalHours,
        toggleSaveSession,
        resetAllDemoData,
        refreshState
      }}
    >
      {children}
    </DemoContext.Provider>
  );
}

export function useDemoStore() {
  const context = useContext(DemoContext);
  if (!context) {
    throw new Error("useDemoStore must be used within a DemoProvider");
  }
  return context;
}

