"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PlusCircle } from "lucide-react";
import { FORMAT_DEFAULT_PLAYERS, FORMAT_LABELS, SKILL_LABELS } from "@/lib/labels";

interface PitchOption {
  id: string;
  name: string;
  district: string;
}

export default function CreateMatchPage() {
  const router = useRouter();
  const [pitches, setPitches] = useState<PitchOption[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [format, setFormat] = useState("F7V7");
  const [maxPlayers, setMaxPlayers] = useState(14);
  const [skillLevel, setSkillLevel] = useState("ALL");
  const [durationMin, setDurationMin] = useState(60);
  const [pitchId, setPitchId] = useState("");
  const [customLocation, setCustomLocation] = useState("");
  const [dateTime, setDateTime] = useState(() => {
    const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
    d.setMinutes(0, 0, 0);
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
      d.getHours()
    )}:00`;
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/pitches")
      .then((r) => r.json())
      .then((d) => {
        setPitches(d.pitches || []);
        if (d.pitches?.length > 0) {
          setPitchId(d.pitches[0].id);
        }
      })
      .catch(() => {});
  }, []);

  function handleFormatChange(nextFormat: string) {
    setFormat(nextFormat);
    setMaxPlayers(FORMAT_DEFAULT_PLAYERS[nextFormat] || 14);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    const res = await fetch("/api/matches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        description,
        format,
        maxPlayers,
        skillLevel,
        durationMin,
        dateTime: new Date(dateTime).toISOString(),
        pitchId: pitchId === "CUSTOM" ? null : pitchId || null,
        customLocation: pitchId === "CUSTOM" ? customLocation : null,
      }),
    });

    const data = await res.json();
    setSubmitting(false);

    if (res.status === 401) {
      router.push("/login");
      return;
    }
    if (!res.ok) {
      setError(data.error || "Oyun yaradıla bilmədi.");
      return;
    }

    router.push(`/matches/${data.match.id}`);
  }

  return (
    <div className="max-w-xl mx-auto">
      <div className="glass-panel p-5 sm:p-7 relative overflow-hidden">
        <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-emerald-300/25 blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center gap-2.5 mb-1">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-700">
              <PlusCircle className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Yeni oyun yarat
            </h1>
          </div>
          <p className="text-sm text-slate-600 mt-1">
            Tarix və meydançanı seç, oyunçular birbaşa qoşulsun.
          </p>

          {error && (
            <div className="mt-4 p-3 rounded-2xl bg-red-500/10 border border-red-400/30 text-red-700 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Oyun başlığı
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Məs: Axşam 7v7 Dostluq Matçı"
                className="glass-input w-full px-4 py-2.5 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Format
                </label>
                <select
                  value={format}
                  onChange={(e) => handleFormatChange(e.target.value)}
                  className="glass-input w-full px-3 py-2.5 text-sm"
                >
                  {Object.entries(FORMAT_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Maksimum oyunçu
                </label>
                <input
                  type="number"
                  min={4}
                  max={26}
                  value={maxPlayers}
                  onChange={(e) => setMaxPlayers(Number(e.target.value))}
                  className="glass-input w-full px-4 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Tarix və saat
                </label>
                <input
                  type="datetime-local"
                  required
                  value={dateTime}
                  onChange={(e) => setDateTime(e.target.value)}
                  className="glass-input w-full px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Müddət (dəqiqə)
                </label>
                <select
                  value={durationMin}
                  onChange={(e) => setDurationMin(Number(e.target.value))}
                  className="glass-input w-full px-3 py-2.5 text-sm"
                >
                  <option value={60}>60 dəqiqə</option>
                  <option value={90}>90 dəqiqə</option>
                  <option value={120}>120 dəqiqə</option>
                </select>
              </div>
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
                {Object.entries(SKILL_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Meydança
              </label>
              <select
                value={pitchId}
                onChange={(e) => setPitchId(e.target.value)}
                className="glass-input w-full px-3 py-2.5 text-sm"
              >
                {pitches.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.district})
                  </option>
                ))}
                <option value="CUSTOM">Digər ünvan (özüm yazacam)</option>
              </select>
            </div>

            {pitchId === "CUSTOM" && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Ünvan
                </label>
                <input
                  type="text"
                  required
                  value={customLocation}
                  onChange={(e) => setCustomLocation(e.target.value)}
                  placeholder="Məs: Nərimanov parkı yaxınlığı"
                  className="glass-input w-full px-4 py-2.5 text-sm"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Əlavə qeyd (istəyə bağlı)
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Məs: Qapıçı lazımdır, yaşıl və ağ köynəklə gəlin..."
                className="glass-input w-full px-4 py-2.5 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="glass-btn-primary w-full py-3.5 font-semibold text-sm disabled:opacity-50"
            >
              {submitting ? "Yaradılır..." : "Oyunu paylaş"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
