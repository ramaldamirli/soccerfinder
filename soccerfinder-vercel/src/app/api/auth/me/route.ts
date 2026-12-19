import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PlayerPosition, SkillLevel } from "@prisma/client";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null });
  }

  const [hostedCount, joinedCount] = await Promise.all([
    prisma.match.count({ where: { hostId: user.id } }),
    prisma.matchParticipant.count({ where: { userId: user.id } }),
  ]);

  return NextResponse.json({
    user,
    stats: { hostedCount, joinedCount },
  });
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Daxil olmalısınız." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        name: body.name ? String(body.name).trim() : user.name,
        position: (body.position as PlayerPosition) || user.position,
        skillLevel: (body.skillLevel as SkillLevel) || user.skillLevel,
        city: body.city ? String(body.city).trim() : user.city,
        phone: body.phone !== undefined ? String(body.phone).trim() || null : user.phone,
      },
      select: {
        id: true,
        name: true,
        email: true,
        position: true,
        skillLevel: true,
        city: true,
        phone: true,
      },
    });

    return NextResponse.json({ user: updated });
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json({ error: "Profil yenilənə bilmədi." }, { status: 500 });
  }
}
