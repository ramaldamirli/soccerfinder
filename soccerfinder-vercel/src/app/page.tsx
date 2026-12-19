"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Calendar,
  Clock,
  MapPin,
  Search,
  Users,
  ChevronRight,
  Plus,
  Sparkles,
  Zap,
  ShieldCheck,
  Compass,
} from "lucide-react";
import {
  FORMAT_LABELS,
  SKILL_LABELS,
  STATUS_LABELS,
  formatDateTimeAz,
} from "@/lib/labels";
import { SpotlightCard } from "@/components/SpotlightCard";
import { NumberTicker } from "@/components/NumberTicker";
import { StadiumBackdrop } from "@/components/StadiumBackdrop";

interface MatchItem {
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
  } | null;
  host: {
    id: string;
    name: string;
  };
}

const FORMAT_FILTERS = ["ALL", "F5V5", "F6V6", "F7V7", "F8V8", "F11V11"];

export default function HomePage() {
  const pageRef = useRef<HTMLDivElement>(null);
  const [matches, setMatches] = useState<MatchItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [format, setFormat] = useState("ALL");
  const [onlyOpen, setOnlyOpen] = useState(false);

  const loadMatches = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set("q", query.trim());
      if (format !== "ALL") params.set("format", format);
      if (onlyOpen) params.set("onlyOpen", "true");

      const res = await fetch(`/api/matches?${params.toString()}`);
      const data = await res.json();
      setMatches(data.matches || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [query, format, onlyOpen]);

  useEffect(() => {
    const t = setTimeout(() => {
      loadMatches();
    }, 180);
    return () => clearTimeout(t);
  }, [loadMatches]);

  // GSAP ScrollTrigger cinematic Apple-style animations
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.from(".gsap-hero-item", {
        y: 34,
        opacity: 0,
        duration: 0.95,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform",
      });

      gsap.from(".gsap-stat", {
        y: 28,
        opacity: 0,
        duration: 0.8,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".gsap-stats-band",
          start: "top 86%",
          once: true,
        },
      });

      gsap.from(".gsap-feature", {
        y: 36,
        opacity: 0,
        duration: 0.85,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".gsap-features-band",
          start: "top 85%",
          once: true,
        },
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const openCount = matches.filter((m) => m.status === "OPEN").length;

  return (
    <div ref={pageRef} className="space-y-10 sm:space-y-14">
      {/* Apple.com Cinematic Dark Football Hero */}
      <section className="glass-panel relative overflow-hidden px-6 py-12 sm:px-12 sm:py-20 text-center">
        <StadiumBackdrop />

        <div className="relative z-10 max-w-3xl mx-auto">
          <div className="gsap-hero-item inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-pill text-xs font-semibold text-emerald-300 mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            <span>SoccerFinder 2.0 • Bakının futbol platforması</span>
          </div>

          <h1 className="gsap-hero-item text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.06] text-white">
            Oyunu tap.{" "}
            <span className="bg-gradient-to-r from-emerald-300 via-green-400 to-sky-300 bg-clip-text text-transparent">
              Meydançaya çıx.
            </span>
          </h1>

          <p className="gsap-hero-item mt-5 text-base sm:text-lg text-slate-300/90 max-w-xl mx-auto leading-relaxed">
            Yaxınlıqdakı 5v5–11v11 oyunlara bir toxunuşla qoşul. Ödənişsiz, sürətli və tam
            müasir futbol təcrübəsi.
          </p>

          <div className="gsap-hero-item mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#matches"
              className="glass-btn-primary inline-flex items-center gap-2 px-7 py-3.5 text-sm font-bold"
            >
              <span>Oyunlara bax</span>
              <ChevronRight className="w-4 h-4" />
            </a>
            <Link
              href="/create"
              className="glass-btn-secondary inline-flex items-center gap-2 px-7 py-3.5 text-sm font-semibold"
            >
              <Plus className="w-4 h-4" />
              <span>Yeni oyun yarat</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Magic UI Number Ticker Stats Strip */}
      <section className="gsap-stats-band grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <SpotlightCard className="gsap-stat p-5 sm:p-6 text-center">
          <p className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            <NumberTicker value={1240} suffix="+" />
          </p>
          <p className="text-xs font-medium text-slate-400 mt-1.5">Aktiv oyunçu</p>
        </SpotlightCard>
        <SpotlightCard className="gsap-stat p-5 sm:p-6 text-center">
          <p className="text-3xl sm:text-4xl font-extrabold text-emerald-300 tracking-tight">
            <NumberTicker value={Math.max(openCount, 12)} />
          </p>
          <p className="text-xs font-medium text-slate-400 mt-1.5">Açıq matç</p>
        </SpotlightCard>
        <SpotlightCard className="gsap-stat p-5 sm:p-6 text-center">
          <p className="text-3xl sm:text-4xl font-extrabold text-sky-300 tracking-tight">
            <NumberTicker value={28} suffix="+" />
          </p>
          <p className="text-xs font-medium text-slate-400 mt-1.5">Bakı meydançası</p>
        </SpotlightCard>
        <SpotlightCard className="gsap-stat p-5 sm:p-6 text-center">
          <p className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            <NumberTicker value={0} suffix=" ₼" />
          </p>
          <p className="text-xs font-medium text-slate-400 mt-1.5">Komissiya & ödəniş</p>
        </SpotlightCard>
      </section>

      {/* Matches Filter & Grid */}
      <section id="matches" className="space-y-5 scroll-mt-24">
        <div className="glass-panel p-5 sm:p-7">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Yaxınlıqdakı oyunlar
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                Formatı seç və istədiyin oyuna dərhal qoşul.
              </p>
            </div>
            <Link
              href="/create"
              className="hidden sm:inline-flex items-center gap-2 glass-btn-primary text-xs font-bold px-5 py-2.5"
            >
              <Plus className="w-4 h-4" />
              <span>Oyun yarat</span>
            </Link>
          </div>

          <div className="relative mt-5">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Meydança, rayon və ya oyun adı axtar..."
              className="glass-input w-full pl-11 pr-4 py-3 text-sm"
            />
          </div>

          <div className="flex items-center gap-2 mt-4 overflow-x-auto no-scrollbar pb-1">
            {FORMAT_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFormat(f)}
                className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  format === f
                    ? "glass-btn-primary"
                    : "glass-pill hover:bg-white/[0.12] hover:text-white"
                }`}
              >
                {f === "ALL" ? "Hamısı" : FORMAT_LABELS[f]}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setOnlyOpen((v) => !v)}
              className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                onlyOpen
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/40"
                  : "glass-pill hover:bg-white/[0.12]"
              }`}
            >
              Yalnız boş yerlər
            </button>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-48 glass-card animate-pulse p-5" />
            ))}
          </div>
        ) : matches.length === 0 ? (
          <SpotlightCard className="p-10 text-center">
            <p className="text-lg font-bold text-white">Uyğun oyun tapılmadı</p>
            <p className="text-sm text-slate-400 mt-1">
              Filtrləri dəyiş və ya öz oyununu yaradıb oyunçu topla.
            </p>
            <Link
              href="/create"
              className="inline-flex items-center gap-2 mt-5 glass-btn-primary text-sm font-semibold px-6 py-2.5"
            >
              <Plus className="w-4 h-4" />
              <span>Oyun yarat</span>
            </Link>
          </SpotlightCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {matches.map((match) => {
              const fillPercent = Math.min(
                100,
                Math.round((match.participantCount / match.maxPlayers) * 100)
              );
              const spotsLeft = Math.max(0, match.maxPlayers - match.participantCount);

              return (
                <Link key={match.id} href={`/matches/${match.id}`} className="group block">
                  <SpotlightCard className="p-5 h-full">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold">
                            {FORMAT_LABELS[match.format] || match.format}
                          </span>
                          <span className="px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/[0.1] text-slate-300 text-xs font-medium">
                            {SKILL_LABELS[match.skillLevel] || match.skillLevel}
                          </span>
                          {match.isJoined && (
                            <span className="px-2.5 py-1 rounded-full bg-emerald-500 text-white text-xs font-semibold">
                              Qoşulmusan
                            </span>
                          )}
                        </div>
                        <span
                          className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                            match.status === "FULL"
                              ? "bg-amber-500/15 text-amber-300 border border-amber-400/30"
                              : "bg-emerald-500/12 text-emerald-300 border border-emerald-400/25"
                          }`}
                        >
                          {STATUS_LABELS[match.status] || match.status}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-white mt-3.5 group-hover:text-emerald-300 transition">
                        {match.title}
                      </h3>

                      <div className="space-y-1.5 mt-3 text-xs sm:text-sm text-slate-300/90">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span>{formatDateTimeAz(match.dateTime)}</span>
                          <span className="text-slate-600">•</span>
                          <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{match.durationMin} dəq</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-sky-400 shrink-0" />
                          <span className="truncate">
                            {match.pitch
                              ? `${match.pitch.name} (${match.pitch.district})`
                              : match.customLocation}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 pt-3.5 border-t border-white/[0.08]">
                      <div className="flex items-center justify-between text-xs mb-2">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                          <Users className="w-3.5 h-3.5 text-emerald-400" />
                          {match.participantCount} / {match.maxPlayers} oyunçu
                        </span>
                        <span className="text-slate-400 group-hover:text-emerald-300 inline-flex items-center gap-0.5 transition">
                          {spotsLeft > 0 ? `${spotsLeft} boş yer` : "Tam doludur"}
                          <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </div>
                      <div className="w-full h-2 bg-white/[0.08] rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            match.status === "FULL"
                              ? "bg-gradient-to-r from-amber-400 to-orange-500"
                              : "bg-gradient-to-r from-emerald-400 to-green-500"
                          }`}
                          style={{ width: `${fillPercent}%` }}
                        />
                      </div>
                    </div>
                  </SpotlightCard>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Apple-style Feature Highlights Band (GSAP Scroll + Spotlight Cards) */}
      <section className="gsap-features-band grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
        <SpotlightCard className="gsap-feature p-6">
          <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 border border-emerald-400/25 flex items-center justify-center text-emerald-300 mb-4">
            <Zap className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-white">1 toxunuşla qoşul</h3>
          <p className="text-sm text-slate-400 mt-1.5 leading-relaxed">
            Uzun yazışmalara son. Formatı seç, boş yeri gör və dərhal heyətdə yerini al.
          </p>
        </SpotlightCard>

        <SpotlightCard className="gsap-feature p-6">
          <div className="w-11 h-11 rounded-2xl bg-sky-500/15 border border-sky-400/25 flex items-center justify-center text-sky-300 mb-4">
            <Compass className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-white">Bakı üzrə meydançalar</h3>
          <p className="text-sm text-slate-400 mt-1.5 leading-relaxed">
            İşıqlandırma, parkinq, duş və örtük növünə görə sənə ən yaxın meydançanı tap.
          </p>
        </SpotlightCard>

        <SpotlightCard className="gsap-feature p-6">
          <div className="w-11 h-11 rounded-2xl bg-white/[0.08] border border-white/[0.14] flex items-center justify-center text-white mb-4">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-white">Tamamilə ödənişsiz</h3>
          <p className="text-sm text-slate-400 mt-1.5 leading-relaxed">
            Gizli komissiya yoxdur. Təhlükəsiz hesab sistemi ilə istədiyin qədər oyun yarat.
          </p>
        </SpotlightCard>
      </section>
    </div>
  );
}
