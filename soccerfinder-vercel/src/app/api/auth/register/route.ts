import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { setSessionCookie } from "@/lib/auth";
import { PlayerPosition, SkillLevel } from "@prisma/client";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const position = (body.position as PlayerPosition) || PlayerPosition.ANY;
    const skillLevel = (body.skillLevel as SkillLevel) || SkillLevel.INTERMEDIATE;
    const phone = body.phone ? String(body.phone).trim() : null;

    if (!name || name.length < 2) {
      return NextResponse.json({ error: "Ad ən azı 2 simvol olmalıdır." }, { status: 400 });
    }
    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Düzgün e-poçt ünvanı daxil edin." }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ error: "Şifrə ən azı 6 simvol olmalıdır." }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "Bu e-poçt artıq qeydiyyatdadır." }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        position,
        skillLevel,
        phone,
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

    await setSessionCookie(user.id);
    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json({ error: "Qeydiyyat zamanı xəta baş verdi." }, { status: 500 });
  }
}
