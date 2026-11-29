import { NextResponse } from "next/server";
import { DEMO_STUDY_SESSIONS } from "@/lib/demo/demoData";

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    const { studentId, action = "join" } = body;

    if (!studentId) {
      return NextResponse.json(
        { success: false, error: "studentId is required" },
        { status: 400 }
      );
    }

    const session = DEMO_STUDY_SESSIONS.find((s) => s.id === id);
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Study session not found" },
        { status: 404 }
      );
    }

    if (action === "join") {
      if (session.participantIds.includes(studentId)) {
        return NextResponse.json({
          success: true,
          message: "Already joined this session",
          session
        });
      }

      if (session.participantIds.length >= session.maxParticipants) {
        return NextResponse.json(
          { success: false, error: "Session has reached maximum participant capacity" },
          { status: 409 }
        );
      }

      const updatedSession = {
        ...session,
        participantIds: [...session.participantIds, studentId]
      };

      return NextResponse.json({
        success: true,
        message: "Successfully joined study session",
        session: updatedSession
      });
    } else if (action === "leave") {
      const updatedSession = {
        ...session,
        participantIds: session.participantIds.filter((pid) => pid !== studentId)
      };

      return NextResponse.json({
        success: true,
        message: "Left study session",
        session: updatedSession
      });
    }

    return NextResponse.json(
      { success: false, error: "Invalid action. Supported: join, leave" },
      { status: 400 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to process request" },
      { status: 500 }
    );
  }
}

