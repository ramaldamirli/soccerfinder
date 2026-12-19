"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Lightbulb, Car, Droplets, Plus, X } from "lucide-react";
import { FORMAT_LABELS, SURFACE_LABELS } from "@/lib/labels";

interface Pitch {
  id: string;
  name: string;
  district: string;
  address: string;
  surface: string;
  format: string;
  hasLighting: boolean;
  hasParking: boolean;
  hasShowers: boolean;
  _count: { matches: number };
}

export default function PitchesPage() {
  const router = useRouter();
  const [pitches, setPitches] = useState<Pitch[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState("");
  const [district, setDistrict] = useState("Nərimanov");
  const [address, setAddress] = useState("");
  const [surface, setSurface] = useState("SUNI_OT");
  const [format, setFormat] = useState("F7V7");
  const [error, setError] = useState("");

  const loadPitches = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/pitches");
      const data = await res.json();
      setPitches(data.pitches || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPitches();
  }, [loadPitches]);

  async function handleAddPitch(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/pitches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, district, address, surface, format }),
    });
    const data = await res.json();
    if (res.status === 401) {
      router.push("/login");
      return;
    }
    if (!res.ok) {
      setError(data.error || "Meydança əlavə edilə bilmədi.");
      return;
    }
    setName("");
    setAddress("");
    setShowAdd(false);
    loadPitches();
  }

  return (
    <div className="space-y-4">
      <div className="glass-panel p-5 sm:p-6 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Meydançalar
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Bakı üzrə mövcud futbol meydançaları
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="glass-btn-primary inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold px-4 py-2.5"
        >
          {showAdd ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showAdd ? "Bağla" : "Əlavə et"}</span>
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleAddPitch} className="glass-panel p-5 sm:p-6 space-y-3.5">
          <h2 className="text-base font-bold text-slate-900">Yeni meydança əlavə et</h2>
          {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Meydança adı"
              className="glass-input px-4 py-2.5 text-sm"
            />
            <input
              type="text"
              required
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              placeholder="Rayon (məs: Yasamal)"
              className="glass-input px-4 py-2.5 text-sm"
            />
          </div>
          <input
            type="text"
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Tam ünvan"
            className="glass-input w-full px-4 py-2.5 text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={surface}
              onChange={(e) => setSurface(e.target.value)}
              className="glass-input px-3 py-2.5 text-sm"
            >
              {Object.entries(SURFACE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              className="glass-input px-3 py-2.5 text-sm"
            >
              {Object.entries(FORMAT_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="glass-btn-primary w-full sm:w-auto px-6 py-2.5 text-sm font-semibold"
          >
            Yadda saxla
          </button>
        </form>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-40 glass-card animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pitches.map((p) => (
            <div key={p.id} className="glass-card p-5 flex flex-col justify-between gap-3">
              <div className="relative z-10">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-800 text-xs font-bold">
                    {FORMAT_LABELS[p.format]}
                  </span>
                  <span className="text-xs font-semibold text-slate-600">
                    {SURFACE_LABELS[p.surface]}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-slate-900 mt-2.5">{p.name}</h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-1.5 flex items-start gap-1.5">
                  <MapPin className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                  <span>
                    {p.district} — {p.address}
                  </span>
                </p>
              </div>

              <div className="relative z-10 flex flex-wrap items-center gap-2 pt-3 border-t border-white/60 text-xs font-medium text-slate-700">
                {p.hasLighting && (
                  <span className="glass-pill inline-flex items-center gap-1 px-2.5 py-1 rounded-xl">
                    <Lightbulb className="w-3.5 h-3.5 text-amber-500" /> İşıqlandırma
                  </span>
                )}
                {p.hasParking && (
                  <span className="glass-pill inline-flex items-center gap-1 px-2.5 py-1 rounded-xl">
                    <Car className="w-3.5 h-3.5 text-slate-600" /> Parkinq
                  </span>
                )}
                {p.hasShowers && (
                  <span className="glass-pill inline-flex items-center gap-1 px-2.5 py-1 rounded-xl">
                    <Droplets className="w-3.5 h-3.5 text-sky-500" /> Duş
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
