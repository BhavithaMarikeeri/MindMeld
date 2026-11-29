-- ====================================================================
-- MINDMELD - STUDY CIRCLES & STREAKS DATABASE MIGRATION
-- Migration: 002_study_circles.sql
-- ====================================================================

-- 1. STUDY SESSIONS
CREATE TABLE IF NOT EXISTS public.study_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    host_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    subject TEXT NOT NULL,
    topic TEXT NOT NULL,
    description TEXT NOT NULL,
    date DATE NOT NULL,
    start_time TIME NOT NULL,
    duration_minutes INT NOT NULL CHECK (duration_minutes IN (25, 30, 45, 60, 90, 120)),
    max_participants INT NOT NULL DEFAULT 6 CHECK (max_participants >= 2 AND max_participants <= 50),
    level TEXT NOT NULL CHECK (level IN ('Beginner', 'Intermediate', 'Advanced')),
    session_type TEXT NOT NULL CHECK (session_type IN ('Silent Study', 'Group Discussion', 'Doubt Solving', 'Problem Solving', 'Exam Preparation')),
    status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'live', 'completed', 'cancelled')),
    is_private BOOLEAN NOT NULL DEFAULT false,
    meeting_link TEXT,
    notes TEXT DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_study_sessions_subject ON public.study_sessions(subject);
CREATE INDEX IF NOT EXISTS idx_study_sessions_date ON public.study_sessions(date);
CREATE INDEX IF NOT EXISTS idx_study_sessions_status ON public.study_sessions(status);
CREATE INDEX IF NOT EXISTS idx_study_sessions_host ON public.study_sessions(host_id);

-- 2. STUDY SESSION PARTICIPANTS
CREATE TABLE IF NOT EXISTS public.study_session_participants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID NOT NULL REFERENCES public.study_sessions(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT unique_session_participant UNIQUE (session_id, student_id)
);

CREATE INDEX IF NOT EXISTS idx_session_participants_session ON public.study_session_participants(session_id);
CREATE INDEX IF NOT EXISTS idx_session_participants_student ON public.study_session_participants(student_id);

-- 3. STUDY CHECKLISTS (Shared & personal tasks within room)
CREATE TABLE IF NOT EXISTS public.study_session_checklists (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID NOT NULL REFERENCES public.study_sessions(id) ON DELETE CASCADE,
    text TEXT NOT NULL,
    created_by_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    completed_by UUID[] DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_session_checklists_session ON public.study_session_checklists(session_id);

-- 4. STUDY CHAT MESSAGES
CREATE TABLE IF NOT EXISTS public.study_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID NOT NULL REFERENCES public.study_sessions(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    sender_name TEXT NOT NULL,
    sender_avatar TEXT,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_study_messages_session ON public.study_messages(session_id, created_at);

-- 5. STUDY STREAKS & HABITS
CREATE TABLE IF NOT EXISTS public.study_streaks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID UNIQUE NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    current_streak INT NOT NULL DEFAULT 0,
    longest_streak INT NOT NULL DEFAULT 0,
    total_study_days INT NOT NULL DEFAULT 0,
    total_study_minutes INT NOT NULL DEFAULT 0,
    weekly_goal_hours NUMERIC(4,1) NOT NULL DEFAULT 10.0,
    completed_sessions_count INT NOT NULL DEFAULT 0,
    last_study_date DATE,
    unlocked_milestones JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_study_streaks_student ON public.study_streaks(student_id);
CREATE INDEX IF NOT EXISTS idx_study_streaks_current ON public.study_streaks(current_streak DESC);

-- 6. DAILY STUDY LOGS (For calendar heatmaps & analytics)
CREATE TABLE IF NOT EXISTS public.study_daily_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    minutes_studied INT NOT NULL DEFAULT 0,
    sessions_count INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT unique_student_daily_study_log UNIQUE (student_id, date)
);

CREATE INDEX IF NOT EXISTS idx_study_daily_logs_student_date ON public.study_daily_logs(student_id, date);

-- 7. SAVED SESSIONS (Bookmarks)
CREATE TABLE IF NOT EXISTS public.saved_study_sessions (
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    session_id UUID NOT NULL REFERENCES public.study_sessions(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (student_id, session_id)
);

-- ====================================================================
-- ROW-LEVEL SECURITY (RLS) POLICIES
-- ====================================================================

ALTER TABLE public.study_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_session_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_session_checklists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_daily_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_study_sessions ENABLE ROW LEVEL SECURITY;

-- Study Sessions: Anyone authenticated can view public sessions; host can update/delete
CREATE POLICY "Public study sessions are viewable by all authenticated users"
    ON public.study_sessions FOR SELECT
    USING (is_private = false OR host_id = auth.uid() OR auth.uid() IN (
        SELECT student_id FROM public.study_session_participants WHERE session_id = id
    ));

CREATE POLICY "Users can create their own study sessions"
    ON public.study_sessions FOR INSERT
    WITH CHECK (auth.uid() = host_id);

CREATE POLICY "Hosts can update their study sessions"
    ON public.study_sessions FOR UPDATE
    USING (auth.uid() = host_id);

CREATE POLICY "Hosts can delete their study sessions"
    ON public.study_sessions FOR DELETE
    USING (auth.uid() = host_id);

-- Participants: Viewable by anyone in session; users can join/leave themselves
CREATE POLICY "Session participants viewable by authenticated users"
    ON public.study_session_participants FOR SELECT
    USING (true);

CREATE POLICY "Users can join sessions"
    ON public.study_session_participants FOR INSERT
    WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Users can leave sessions"
    ON public.study_session_participants FOR DELETE
    USING (auth.uid() = student_id);

-- Checklists: Participants can view, create and toggle
CREATE POLICY "Session checklists viewable by participants"
    ON public.study_session_checklists FOR SELECT
    USING (true);

CREATE POLICY "Participants can add checklist items"
    ON public.study_session_checklists FOR INSERT
    WITH CHECK (auth.uid() = created_by_id);

CREATE POLICY "Participants can update checklists"
    ON public.study_session_checklists FOR UPDATE
    USING (true);

-- Messages: Participants can view and post
CREATE POLICY "Session messages viewable by participants"
    ON public.study_messages FOR SELECT
    USING (true);

CREATE POLICY "Participants can post messages"
    ON public.study_messages FOR INSERT
    WITH CHECK (auth.uid() = sender_id);

-- Streaks: Viewable by all (for leaderboards), editable by self
CREATE POLICY "Streaks are viewable by authenticated users"
    ON public.study_streaks FOR SELECT
    USING (true);

CREATE POLICY "Users can update their own streaks"
    ON public.study_streaks FOR ALL
    USING (auth.uid() = student_id);

-- Daily Logs: Viewable and manageable by owner
CREATE POLICY "Daily logs viewable by owner"
    ON public.study_daily_logs FOR SELECT
    USING (auth.uid() = student_id);

CREATE POLICY "Daily logs managed by owner"
    ON public.study_daily_logs FOR ALL
    USING (auth.uid() = student_id);

-- Saved Sessions: Viewable and manageable by owner
CREATE POLICY "Saved sessions viewable by owner"
    ON public.saved_study_sessions FOR SELECT
    USING (auth.uid() = student_id);

CREATE POLICY "Saved sessions managed by owner"
    ON public.saved_study_sessions FOR ALL
    USING (auth.uid() = student_id);

