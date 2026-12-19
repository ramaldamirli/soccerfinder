import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { MatchStatus, PlayerPosition } from "@prisma/client";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(req: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Oyuna qoşulmaq üçün daxil olun." }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await req.json().catch(() => ({}));
    const position = (body.position as PlayerPosition) || user.position;

    const result = await prisma.$transaction(async (tx) => {
      const match = await tx.match.findUnique({
        where: { id },
        include: { participants: true },
      });

      if (!match) {
        return { error: "Oyun tapılmadı.", status: 404 as const };
      }
      if (match.status === MatchStatus.CANCELLED) {
        return { error: "Bu oyun ləğv edilib.", status: 400 as const };
      }
      if (match.participants.some((p) => p.userId === user.id)) {
        return { error: "Artıq bu oyuna qoşulmusunuz.", status: 409 as const };
      }
      if (match.participants.length >= match.maxPlayers) {
        return { error: "Oyunda boş yer qalmayıb.", status: 409 as const };
      }

      await tx.matchParticipant.create({
        data: {
          matchId: id,
          userId: user.id,
          position,
        },
      });

      const newCount = match.participants.length + 1;
      if (newCount >= match.maxPlayers) {
        await tx.match.update({
          where: { id },
          data: { status: MatchStatus.FULL },
        });
      }

      return { ok: true, status: 200 as const };
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Join match error:", error);
    return NextResponse.json({ error: "Qoşulma zamanı xəta baş verdi." }, { status: 500 });
  }
}

export async function DELETE(_req: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Daxil olmalısınız." }, { status: 401 });
  }

  try {
    const { id } = await context.params;

    await prisma.$transaction(async (tx) => {
      await tx.matchParticipant.deleteMany({
        where: { matchId: id, userId: user.id },
      });

      const match = await tx.match.findUnique({
        where: { id },
        include: { participants: true },
      });

      if (match && match.status === MatchStatus.FULL && match.participants.length < match.maxPlayers) {
        await tx.match.update({
          where: { id },
          data: { status: MatchStatus.OPEN },
        });
      }
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Leave match error:", error);
    return NextResponse.json({ error: "Oyundan çıxmaq mümkün olmadı." }, { status: 500 });
  }
}
