"use client";

import { useEffect, useState, useCallback, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Shield,
  Trash2,
  UserCheck,
  UserMinus,
  Users,
} from "lucide-react";
import {
  FORMAT_LABELS,
  POSITION_LABELS,
  SKILL_LABELS,
  SURFACE_LABELS,
  formatDateTimeAz,
} from "@/lib/labels";

interface MatchDetail {
  id: string;
  title: string;
  description: string | null;
  dateTime: string;
  durationMin: number;
  format: string;
  skillLevel: string;
  maxPlayers: number;
  status: string;
  customLocation: string | null;
  participantCount: number;
  isJoined: boolean;
  isHost: boolean;
  pitch: {
    id: string;
    name: string;
    district: string;
    address: string;
    surface: string;
    hasLighting: boolean;
    hasParking: boolean;
    hasShowers: boolean;
  } | null;
  host: {
    id: string;
    name: string;
    phone: string | null;
  };
  participants: {
    id: string;
    position: string;
    user: {
      id: string;
      name: string;
      skillLevel: string;
    };
  }[];
}

export default function MatchDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [match, setMatch] = useState<MatchDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchMatch = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/matches/${id}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Oyun tapılmadı.");
      } else {
        setMatch(data.match);
      }
    } catch {
      setError("Serverlə əlaqə xətası.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchMatch();
  }, [fetchMatch]);

  async function handleJoin() {
    setActionLoading(true);
    setError("");
    const res = await fetch(`/api/matches/${id}/join`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    const data = await res.json();
    setActionLoading(false);
    if (res.status === 401) {
      router.push("/login");
      return;
    }
    if (!res.ok) {
      setError(data.error || "Qoşulmaq mümkün olmadı.");
      return;
    }
    fetchMatch();
  }

  async function handleLeave() {
    setActionLoading(true);
    setError("");
    const res = await fetch(`/api/matches/${id}/join`, { method: "DELETE" });
    setActionLoading(false);
    if (!res.ok) {
      setError("Oyundan çıxmaq mümkün olmadı.");
      return;
    }
    fetchMatch();
  }

  async function handleDelete() {
    if (!confirm("Bu oyunu silmək istədiyinizə əminsiniz?")) return;
    setActionLoading(true);
    const res = await fetch(`/api/matches/${id}`, { method: "DELETE" });
    setActionLoading(false);
    if (res.ok) {
      router.push("/");
    } else {
      const data = await res.json();
      setError(data.error || "Oyun silinə bilmədi.");
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-52 glass-panel animate-pulse" />
        <div className="h-44 glass-panel animate-pulse" />
      </div>
    );
  }

  if (!match) {
    return (
      <div className="glass-panel p-8 text-center">
        <p className="font-bold text-slate-900">{error || "Oyun tapılmadı"}</p>
        <Link href="/" className="inline-block mt-3 text-sm font-semibold text-emerald-700">
          ← Oyunlara qayıt
        </Link>
      </div>
    );
  }

  const isFull = match.participantCount >= match.maxPlayers;

  return (
    <div className="space-y-4">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 glass-pill px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-white/80 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Oyunlara qayıt</span>
      </Link>

      {error && (
        <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-400/30 text-red-700 text-sm backdrop-blur-sm">
          {error}
        </div>
      )}

      {/* Main Glass Card */}
      <section className="glass-panel p-5 sm:p-7 space-y-5 relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-56 h-56 rounded-full bg-emerald-300/25 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-wrap items-center gap-2">
          <span className="px-3 py-1 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-800 text-xs font-bold">
            {FORMAT_LABELS[match.format] || match.format}
          </span>
          <span className="px-3 py-1 rounded-xl glass-pill text-slate-700 text-xs font-medium">
            {SKILL_LABELS[match.skillLevel] || match.skillLevel}
          </span>
        </div>

        <div className="relative z-10">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {match.title}
          </h1>
          {match.description && (
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              {match.description}
            </p>
          )}
        </div>

        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-4 border-t border-white/60 text-sm">
          <div className="flex items-start gap-3 glass-pill p-3.5 rounded-2xl">
            <Calendar className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
            <div>
              <p className="font-bold text-slate-900">
                {formatDateTimeAz(match.dateTime)}
              </p>
              <p className="text-xs text-slate-600 flex items-center gap-1 mt-0.5">
                <Clock className="w-3.5 h-3.5" /> {match.durationMin} dəqiqə
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 glass-pill p-3.5 rounded-2xl">
            <MapPin className="w-5 h-5 text-sky-600 mt-0.5 shrink-0" />
            <div>
              <p className="font-bold text-slate-900">
                {match.pitch ? match.pitch.name : match.customLocation}
              </p>
              {match.pitch && (
                <p className="text-xs text-slate-600 mt-0.5">
                  {match.pitch.district} • {match.pitch.address} •{" "}
                  {SURFACE_LABELS[match.pitch.surface]}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between pt-3 border-t border-white/60 text-xs sm:text-sm text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-emerald-600" />
            Təşkilatçı: <strong className="text-slate-900">{match.host.name}</strong>
          </span>
          {match.host.phone && (
            <a href={`tel:${match.host.phone}`} className="text-emerald-700 font-bold">
              {match.host.phone}
            </a>
          )}
        </div>

        {/* Actions */}
        <div className="relative z-10 flex flex-col sm:flex-row gap-2.5 pt-1">
          {match.isJoined ? (
            <button
              type="button"
              disabled={actionLoading}
              onClick={handleLeave}
              className="flex-1 glass-btn-secondary inline-flex items-center justify-center gap-2 py-3.5 px-5 font-semibold text-sm disabled:opacity-50"
            >
              <UserMinus className="w-4 h-4" />
              <span>Oyundan çıx</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={actionLoading || isFull}
              onClick={handleJoin}
              className="flex-1 glass-btn-primary inline-flex items-center justify-center gap-2 py-3.5 px-5 font-semibold text-sm disabled:opacity-50"
            >
              <UserCheck className="w-4 h-4" />
              <span>{isFull ? "Boş yer yoxdur" : "Oyuna qoşul"}</span>
            </button>
          )}

          {match.isHost && (
            <button
              type="button"
              disabled={actionLoading}
              onClick={handleDelete}
              className="inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl bg-red-500/12 border border-red-400/30 text-red-700 hover:bg-red-500/20 font-semibold text-sm transition"
            >
              <Trash2 className="w-4 h-4" />
              <span>Oyunu sil</span>
            </button>
          )}
        </div>
      </section>

      {/* Roster */}
      <section className="glass-panel p-5 sm:p-7">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-600" />
            <span>Oyunçular</span>
          </h2>
          <span className="glass-pill px-3 py-1 rounded-full text-xs font-bold text-slate-700">
            {match.participantCount} / {match.maxPlayers}
          </span>
        </div>

        <div className="space-y-2">
          {match.participants.map((p, idx) => (
            <div
              key={p.id}
              className="glass-pill p-3 rounded-2xl flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-400 to-green-600 text-white text-xs font-bold flex items-center justify-center shrink-0 shadow-sm">
                  {idx + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">
                    {p.user.name}
                    {p.user.id === match.host.id && (
                      <span className="ml-1.5 text-[11px] font-semibold text-emerald-700">
                        (Təşkilatçı)
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-slate-600">
                    {SKILL_LABELS[p.user.skillLevel]}
                  </p>
                </div>
              </div>
              <span className="text-xs px-2.5 py-1 rounded-xl bg-white/70 border border-white text-slate-700 font-semibold shrink-0">
                {POSITION_LABELS[p.position] || p.position}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
