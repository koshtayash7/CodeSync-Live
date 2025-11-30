import { NextRequest, NextResponse } from 'next/server';
import { nanoid } from 'nanoid';

// In-memory storage (replace with database in production)
const sessions: Map<string, any> = new Map();

export async function POST(request: NextRequest) {
  try {
    const { title, description, isPublic, password } = await request.json();

    const sessionId = nanoid(10);
    const newSession = {
      id: sessionId,
      title: title || 'Untitled Session',
      description: description || '',
      isPublic: isPublic !== false,
      password: !isPublic ? password : undefined,
      code: '',
      language: 'javascript',
      users: [],
      chatMessages: [],
      snapshots: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    sessions.set(sessionId, newSession);

    return NextResponse.json(newSession, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Session creation failed' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('id');

    if (!sessionId) {
      return NextResponse.json(
        { sessions: Array.from(sessions.values()).filter((s) => s.isPublic) },
        { status: 200 }
      );
    }

    const session = sessions.get(sessionId);

    if (!session) {
      return NextResponse.json(
        { error: 'Session not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(session);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch session' },
      { status: 500 }
    );
  }
}
