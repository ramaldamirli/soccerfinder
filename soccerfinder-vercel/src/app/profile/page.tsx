"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { LogOut, Calendar, CheckCircle2, ChevronRight } from "lucide-react";
import { POSITION_LABELS, SKILL_LABELS, formatDateTimeAz } from "@/lib/labels";
import { useAuth } from "@/components/AuthContext";
import { AuthForm } from "@/components/AuthForm";

interface MyMatch {
  id: string;
  title: string;
  dateTime: string;
  participantCount: number;
  maxPlayers: number;
  isHost: boolean;
}

export default function ProfilePage() {
  const { user, loading, refreshUser, logout } = useAuth();
  const [myMatches, setMyMatches] = useState<MyMatch[]>([]);
  const [name, setName] = useState("");
  const [position, setPosition] = useState("ANY");
  const [skillLevel, setSkillLevel] = useState("INTERMEDIATE");
  const [phone, setPhone] = useState("");
  const [savedMsg, setSavedMsg] = useState("");

  const loadMyMatches = useCallback(async () => {
    try {
      const mRes = await fetch("/api/matches?mine=true");
      if (mRes.ok) {
        const mData = await mRes.json();
        setMyMatches(mData.matches || []);
      }
    } catch {
      setMyMatches([]);
    }
  }, []);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setPosition(user.position);
      setSkillLevel(user.skillLevel);
      setPhone(user.phone || "");
      loadMyMatches();
    }
  }, [user, loadMyMatches]);

  async function handleUpdateProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavedMsg("");
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, position, skillLevel, phone }),
    });
    if (res.ok) {
      setSavedMsg("Profil yeniləndi");
      await refreshUser();
    }
  }

  async function handleLogout() {
    await logout();
    setMyMatches([]);
  }

  if (loading) {
    return <div className="h-64 glass-panel animate-pulse" />;
  }

  if (!user) {
    return (
      <div className="py-4 sm:py-8">
        <AuthForm initialMode="login" onSuccess={() => refreshUser()} />
      </div>
    );
  }

  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <section className="glass-panel p-5 sm:p-7 relative overflow-hidden">
        <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-emerald-300/25 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-green-600 text-white text-lg font-extrabold flex items-center justify-center shadow-[0_8px_22px_rgba(22,163,74,0.3)]">
              {initials}
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900">{user.name}</h1>
              <p className="text-xs text-slate-600">{user.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="glass-btn-secondary inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-red-600 px-3.5 py-2 rounded-xl"
          >
            <LogOut className="w-4 h-4" />
            <span>Çıxış</span>
          </button>
        </div>

        <form onSubmit={handleUpdateProfile} className="relative z-10 mt-6 space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Ad</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="glass-input w-full px-4 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Telefon (istəyə bağlı)
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+994 50 ..."
                className="glass-input w-full px-4 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Mövqe
              </label>
              <select
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                className="glass-input w-full px-3 py-2.5 text-sm"
              >
                {Object.entries(POSITION_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Səviyyə
              </label>
              <select
                value={skillLevel}
                onChange={(e) => setSkillLevel(e.target.value)}
                className="glass-input w-full px-3 py-2.5 text-sm"
              >
                {Object.entries(SKILL_LABELS)
                  .filter(([k]) => k !== "ALL")
                  .map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              className="glass-btn-primary px-5 py-2.5 text-sm font-semibold"
            >
              Yadda saxla
            </button>
            {savedMsg && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="w-4 h-4" /> {savedMsg}
              </span>
            )}
          </div>
        </form>
      </section>

      <section className="glass-panel p-5 sm:p-7">
        <h2 className="text-lg font-bold text-slate-900 mb-3.5 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-emerald-600" />
          <span>Mənim oyunlarım ({myMatches.length})</span>
        </h2>
        {myMatches.length === 0 ? (
          <p className="text-sm text-slate-600">Hələ heç bir oyuna qoşulmamısan.</p>
        ) : (
          <div className="space-y-2">
            {myMatches.map((m) => (
              <Link
                key={m.id}
                href={`/matches/${m.id}`}
                className="glass-pill p-3.5 rounded-2xl flex items-center justify-between gap-2 hover:bg-white/80 transition"
              >
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {m.title}
                    {m.isHost && (
                      <span className="ml-2 text-[11px] font-semibold text-emerald-700">
                        Təşkilatçı
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {formatDateTimeAz(m.dateTime)}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 shrink-0">
                  {m.participantCount}/{m.maxPlayers}
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
