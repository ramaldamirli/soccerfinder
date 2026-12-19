import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { MatchFormat, PitchSurface } from "@prisma/client";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const district = searchParams.get("district")?.trim();
    const q = searchParams.get("q")?.trim();

    const pitches = await prisma.pitch.findMany({
      where: {
        ...(district && district !== "ALL" ? { district } : {}),
        ...(q
          ? {
              OR: [
                { name: { contains: q, mode: "insensitive" } },
                { address: { contains: q, mode: "insensitive" } },
                { district: { contains: q, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: { matches: true },
        },
      },
    });

    return NextResponse.json({ pitches });
  } catch (error) {
    console.error("Get pitches error:", error);
    return NextResponse.json({ error: "Meydançalar yüklənə bilmədi." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Meydança əlavə etmək üçün daxil olun." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const district = String(body.district || "").trim();
    const address = String(body.address || "").trim();

    if (!name || !district || !address) {
      return NextResponse.json(
        { error: "Meydança adı, rayon və ünvan mütləqdir." },
        { status: 400 }
      );
    }

    const pitch = await prisma.pitch.create({
      data: {
        name,
        district,
        address,
        surface: (body.surface as PitchSurface) || PitchSurface.SUNI_OT,
        format: (body.format as MatchFormat) || MatchFormat.F7V7,
        hasLighting: Boolean(body.hasLighting ?? true),
        hasParking: Boolean(body.hasParking ?? true),
        hasShowers: Boolean(body.hasShowers ?? false),
      },
    });

    return NextResponse.json({ pitch }, { status: 201 });
  } catch (error) {
    console.error("Create pitch error:", error);
    return NextResponse.json({ error: "Meydança yaradıla bilmədi." }, { status: 500 });
  }
}
