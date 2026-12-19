import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const currentUser = await getCurrentUser();

    const match = await prisma.match.findUnique({
      where: { id },
      include: {
        pitch: true,
        host: {
          select: { id: true, name: true, position: true, skillLevel: true, phone: true },
        },
        participants: {
          orderBy: { joinedAt: "asc" },
          include: {
            user: {
              select: { id: true, name: true, position: true, skillLevel: true },
            },
          },
        },
      },
    });

    if (!match) {
      return NextResponse.json({ error: "Oyun tapılmadı." }, { status: 404 });
    }

    return NextResponse.json({
      match: {
        ...match,
        participantCount: match.participants.length,
        isJoined: currentUser
          ? match.participants.some((p) => p.userId === currentUser.id)
          : false,
        isHost: currentUser ? match.hostId === currentUser.id : false,
      },
    });
  } catch (error) {
    console.error("Get match error:", error);
    return NextResponse.json({ error: "Oyun məlumatı yüklənə bilmədi." }, { status: 500 });
  }
}

export async function DELETE(_req: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Daxil olmalısınız." }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const match = await prisma.match.findUnique({ where: { id } });

    if (!match) {
      return NextResponse.json({ error: "Oyun tapılmadı." }, { status: 404 });
    }
    if (match.hostId !== user.id) {
      return NextResponse.json(
        { error: "Yalnız oyunu yaradan şəxs ləğv edə bilər." },
        { status: 403 }
      );
    }

    await prisma.match.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Delete match error:", error);
    return NextResponse.json({ error: "Oyun silinə bilmədi." }, { status: 500 });
  }
}
