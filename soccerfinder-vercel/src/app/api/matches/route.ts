import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { MatchFormat, MatchStatus, SkillLevel } from "@prisma/client";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim();
    const format = searchParams.get("format");
    const skillLevel = searchParams.get("skillLevel");
    const onlyOpen = searchParams.get("onlyOpen") === "true";
    const mine = searchParams.get("mine") === "true";

    const currentUser = await getCurrentUser();

    const matches = await prisma.match.findMany({
      where: {
        status: onlyOpen ? MatchStatus.OPEN : { not: MatchStatus.CANCELLED },
        ...(format && format !== "ALL" ? { format: format as MatchFormat } : {}),
        ...(skillLevel && skillLevel !== "ALL"
          ? { skillLevel: skillLevel as SkillLevel }
          : {}),
        ...(mine && currentUser
          ? {
              OR: [
                { hostId: currentUser.id },
                { participants: { some: { userId: currentUser.id } } },
              ],
            }
          : {}),
        ...(q
          ? {
              OR: [
                { title: { contains: q, mode: "insensitive" } },
                { description: { contains: q, mode: "insensitive" } },
                { customLocation: { contains: q, mode: "insensitive" } },
                { pitch: { name: { contains: q, mode: "insensitive" } } },
                { pitch: { district: { contains: q, mode: "insensitive" } } },
              ],
            }
          : {}),
      },
      orderBy: { dateTime: "asc" },
      include: {
        pitch: true,
        host: {
          select: { id: true, name: true, position: true, skillLevel: true },
        },
        participants: {
          select: { userId: true, position: true },
        },
      },
    });

    const formatted = matches.map((m) => ({
      ...m,
      participantCount: m.participants.length,
      isJoined: currentUser
        ? m.participants.some((p) => p.userId === currentUser.id)
        : false,
      isHost: currentUser ? m.hostId === currentUser.id : false,
    }));

    return NextResponse.json({ matches: formatted });
  } catch (error) {
    console.error("Get matches error:", error);
    return NextResponse.json({ error: "Oyunlar yüklənə bilmədi." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Oyun yaratmaq üçün daxil olun." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const title = String(body.title || "").trim();
    const description = body.description ? String(body.description).trim() : null;
    const dateTime = new Date(body.dateTime);
    const durationMin = Math.min(Math.max(Number(body.durationMin) || 60, 30), 180);
    const format = (body.format as MatchFormat) || MatchFormat.F7V7;
    const skillLevel = (body.skillLevel as SkillLevel) || SkillLevel.ALL;
    const maxPlayers = Math.min(Math.max(Number(body.maxPlayers) || 14, 4), 26);
    const pitchId = body.pitchId ? String(body.pitchId) : null;
    const customLocation = body.customLocation ? String(body.customLocation).trim() : null;

    if (!title || title.length < 3) {
      return NextResponse.json(
        { error: "Oyun başlığı ən azı 3 simvol olmalıdır." },
        { status: 400 }
      );
    }
    if (Number.isNaN(dateTime.getTime())) {
      return NextResponse.json({ error: "Tarix və saat düzgün deyil." }, { status: 400 });
    }
    if (!pitchId && !customLocation) {
      return NextResponse.json(
        { error: "Meydança seçin və ya ünvan daxil edin." },
        { status: 400 }
      );
    }

    const match = await prisma.match.create({
      data: {
        title,
        description,
        dateTime,
        durationMin,
        format,
        skillLevel,
        maxPlayers,
        pitchId,
        customLocation: pitchId ? null : customLocation,
        hostId: user.id,
        participants: {
          create: {
            userId: user.id,
            position: user.position,
          },
        },
      },
      include: {
        pitch: true,
        host: { select: { id: true, name: true } },
        participants: true,
      },
    });

    return NextResponse.json({ match }, { status: 201 });
  } catch (error) {
    console.error("Create match error:", error);
    return NextResponse.json({ error: "Oyun yaradıla bilmədi." }, { status: 500 });
  }
}
