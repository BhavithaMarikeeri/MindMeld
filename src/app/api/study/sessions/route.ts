import { NextResponse } from "next/server";
import { CreateStudySessionSchema } from "@/lib/validation/schemas";
import { DEMO_STUDY_SESSIONS } from "@/lib/demo/demoData";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const subject = searchParams.get("subject");
  const status = searchParams.get("status");

  let sessions = [...DEMO_STUDY_SESSIONS];

  if (subject && subject !== "all") {
    sessions = sessions.filter((s) => s.subject.toLowerCase() === subject.toLowerCase());
  }
  if (status && status !== "all") {
    sessions = sessions.filter((s) => s.status.toLowerCase() === status.toLowerCase());
  }

  return NextResponse.json({
    success: true,
    data: sessions
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validated = CreateStudySessionSchema.parse(body);

    const newSession = {
      id: `study-${Date.now()}`,
      hostId: body.hostId || "student-1",
      hostName: body.hostName || "Host Student",
      hostAvatar: body.hostAvatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
      title: validated.title,
      subject: validated.subject as any,
      topic: validated.topic,
      description: validated.description,
      date: validated.date,
      startTime: validated.startTime,
      durationMinutes: Number(validated.durationMinutes),
      maxParticipants: Number(validated.maxParticipants),
      participantIds: [body.hostId || "student-1"],
      level: validated.level,
      sessionType: validated.sessionType,
      status: "upcoming" as const,
      isPrivate: Boolean(validated.isPrivate),
      meetingLink: validated.meetingLink || undefined,
      notes: `# ${validated.title}\n\n**Goal**: ${validated.description}`,
      checklist: [
        {
          id: `task-1`,
          text: `Prepare study setup and review ${validated.topic}`,
          completedBy: [],
          createdById: body.hostId || "student-1"
        }
      ],
      createdAt: new Date().toISOString()
    };

    return NextResponse.json({
      success: true,
      data: newSession
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error.errors || error.message || "Invalid payload"
      },
      { status: 400 }
    );
  }
}

