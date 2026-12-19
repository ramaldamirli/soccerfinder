export const FORMAT_LABELS: Record<string, string> = {
  F5V5: "5v5",
  F6V6: "6v6",
  F7V7: "7v7",
  F8V8: "8v8",
  F11V11: "11v11",
};

export const FORMAT_DEFAULT_PLAYERS: Record<string, number> = {
  F5V5: 10,
  F6V6: 12,
  F7V7: 14,
  F8V8: 16,
  F11V11: 22,
};

export const SKILL_LABELS: Record<string, string> = {
  ALL: "Bütün səviyyələr",
  BEGINNER: "Başlanğıc",
  INTERMEDIATE: "Orta",
  ADVANCED: "Peşəkar / Yüksək",
};

export const POSITION_LABELS: Record<string, string> = {
  ANY: "İstənilən",
  GK: "Qapıçı (GK)",
  DEF: "Müdafiəçi (DEF)",
  MID: "Yarımmüdafiəçi (MID)",
  FWD: "Hücumçu (FWD)",
};

export const SURFACE_LABELS: Record<string, string> = {
  SUNI_OT: "Süni ot",
  TEBII_OT: "Təbii ot",
  SALON: "Salon (Futsal)",
};

export const STATUS_LABELS: Record<string, string> = {
  OPEN: "Açıq",
  FULL: "Doludur",
  CANCELLED: "Ləğv edilib",
  COMPLETED: "Bitib",
};

export function formatDateTimeAz(isoString: string): string {
  const date = new Date(isoString);
  return new Intl.DateTimeFormat("az-AZ", {
    day: "2-digit",
    month: "short",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
