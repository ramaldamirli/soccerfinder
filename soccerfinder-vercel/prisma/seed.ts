import { PrismaClient, MatchFormat, PitchSurface, SkillLevel, PlayerPosition } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding SoccerFinder database...");

  const passwordHash = await bcrypt.hash("demo1234", 10);

  const demoUser = await prisma.user.upsert({
    where: { email: "demo@soccerfinder.az" },
    update: {},
    create: {
      name: "Kamran Əliyev",
      email: "demo@soccerfinder.az",
      passwordHash,
      position: PlayerPosition.MID,
      skillLevel: SkillLevel.INTERMEDIATE,
      city: "Bakı",
      phone: "+994 50 555 01 02",
    },
  });

  const player2 = await prisma.user.upsert({
    where: { email: "rashad@soccerfinder.az" },
    update: {},
    create: {
      name: "Rəşad Məmmədov",
      email: "rashad@soccerfinder.az",
      passwordHash,
      position: PlayerPosition.FWD,
      skillLevel: SkillLevel.ADVANCED,
      city: "Bakı",
    },
  });

  const player3 = await prisma.user.upsert({
    where: { email: "elvin@soccerfinder.az" },
    update: {},
    create: {
      name: "Elvin Həsənov",
      email: "elvin@soccerfinder.az",
      passwordHash,
      position: PlayerPosition.GK,
      skillLevel: SkillLevel.INTERMEDIATE,
      city: "Bakı",
    },
  });

  const pitchesData = [
    {
      id: "pitch-genclik",
      name: "Gənclik Arena Mini-Futbol",
      district: "Nərimanov",
      address: "Fətəli xan Xoyski pr., Gənclik m/s yaxınlığı",
      surface: PitchSurface.SUNI_OT,
      format: MatchFormat.F7V7,
      hasLighting: true,
      hasParking: true,
      hasShowers: true,
    },
    {
      id: "pitch-yasamal",
      name: "Yasamal Sport Park",
      district: "Yasamal",
      address: "Şərifzadə küç., İnşaatçılar m/s yaxınlığı",
      surface: PitchSurface.SUNI_OT,
      format: MatchFormat.F6V6,
      hasLighting: true,
      hasParking: true,
      hasShowers: false,
    },
    {
      id: "pitch-xetai",
      name: "Xətai Yaşıl Meydança",
      district: "Xətai",
      address: "Babək prospekti, Ağ Şəhər istiqaməti",
      surface: PitchSurface.SUNI_OT,
      format: MatchFormat.F8V8,
      hasLighting: true,
      hasParking: true,
      hasShowers: true,
    },
    {
      id: "pitch-nizami",
      name: "Nizami Salon Futbol",
      district: "Nizami",
      address: "Qara Qarayev pr., Neftçilər m/s yaxınlığı",
      surface: PitchSurface.SALON,
      format: MatchFormat.F5V5,
      hasLighting: true,
      hasParking: false,
      hasShowers: true,
    },
    {
      id: "pitch-badamdar",
      name: "Badamdar Stadion",
      district: "Səbail",
      address: "Badamdar şossesi 14",
      surface: PitchSurface.TEBII_OT,
      format: MatchFormat.F11V11,
      hasLighting: true,
      hasParking: true,
      hasShowers: true,
    },
  ];

  for (const p of pitchesData) {
    await prisma.pitch.upsert({
      where: { id: p.id },
      update: {},
      create: p,
    });
  }

  const now = new Date();
  const addHours = (h: number) => {
    const d = new Date(now.getTime() + h * 60 * 60 * 1000);
    d.setMinutes(0, 0, 0);
    return d;
  };

  const existingMatches = await prisma.match.count();
  if (existingMatches === 0) {
    await prisma.match.create({
      data: {
        title: "Axşam 7v7 Dostluq Oyunu",
        description: "Orta səviyyəli dostluq oyunu. Qapıçı və müdafiəçi axtarılır, dostlar da qoşula bilər.",
        dateTime: addHours(24),
        durationMin: 60,
        format: MatchFormat.F7V7,
        skillLevel: SkillLevel.INTERMEDIATE,
        maxPlayers: 14,
        pitchId: "pitch-genclik",
        hostId: demoUser.id,
        participants: {
          create: [
            { userId: demoUser.id, position: PlayerPosition.MID },
            { userId: player2.id, position: PlayerPosition.FWD },
            { userId: player3.id, position: PlayerPosition.GK },
          ],
        },
      },
    });

    await prisma.match.create({
      data: {
        title: "Sürətli 5v5 Salon Matçı",
        description: "Hər kəsə açıq intensiv 5v5 oyun. İdman ayaqqabısı (düz altlıq) ilə gəlin.",
        dateTime: addHours(48),
        durationMin: 60,
        format: MatchFormat.F5V5,
        skillLevel: SkillLevel.ALL,
        maxPlayers: 10,
        pitchId: "pitch-nizami",
        hostId: player2.id,
        participants: {
          create: [
            { userId: player2.id, position: PlayerPosition.FWD },
            { userId: demoUser.id, position: PlayerPosition.MID },
          ],
        },
      },
    });

    await prisma.match.create({
      data: {
        title: "Həftəsonu 6v6 Yasamal",
        description: "Sakit atmosferdə komanda oyunu, yeni başlayanlar da rahatlıqla qoşula bilər.",
        dateTime: addHours(72),
        durationMin: 90,
        format: MatchFormat.F6V6,
        skillLevel: SkillLevel.BEGINNER,
        maxPlayers: 12,
        pitchId: "pitch-yasamal",
        hostId: player3.id,
        participants: {
          create: [{ userId: player3.id, position: PlayerPosition.GK }],
        },
      },
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
