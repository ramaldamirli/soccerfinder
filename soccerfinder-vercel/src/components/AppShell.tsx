"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  MapPin,
  PlusCircle,
  User,
  LogIn,
  ChevronDown,
  Zap,
  ShieldCheck,
  Users,
} from "lucide-react";
import { SoccerFinderLogo } from "./Logo";
import { useAuth } from "./AuthContext";

const NAV_ITEMS = [
  { href: "/", label: "Oyunlar", icon: CalendarDays },
  { href: "/pitches", label: "Meydançalar", icon: MapPin },
  { href: "/create", label: "Yarat", icon: PlusCircle },
  { href: "/profile", label: "Profil", icon: User },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, loading } = useAuth();
  const [megaOpen, setMegaOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "";

  return (
    <div className="liquid-scene flex flex-col">
      <div className="liquid-orb liquid-orb-1 animate-float-slow" aria-hidden="true" />
      <div className="liquid-orb liquid-orb-2 animate-float-reverse" aria-hidden="true" />
      <div className="liquid-orb liquid-orb-3 animate-float-slow" aria-hidden="true" />

      {/* Header + Apple.com Mega Menu */}
      <header
        className="sticky top-0 z-40 glass-nav"
        onMouseLeave={() => setMegaOpen(false)}
      >
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <Link href="/" className="focus:outline-none shrink-0">
            <SoccerFinderLogo />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 p-1 rounded-full bg-white/[0.04] border border-white/[0.08] backdrop-blur-md">
            <button
              type="button"
              onMouseEnter={() => setMegaOpen(true)}
              onClick={() => setMegaOpen((v) => !v)}
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                megaOpen || pathname === "/"
                  ? "bg-white/[0.14] text-emerald-300 border border-white/[0.14]"
                  : "text-slate-300 hover:bg-white/[0.07] hover:text-white border border-transparent"
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Kəşf et</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-300 ${
                  megaOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {NAV_ITEMS.slice(1).map((item) => {
              const Icon = item.icon;
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onMouseEnter={() => setMegaOpen(false)}
                  className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    active
                      ? "bg-white/[0.14] text-emerald-300 border border-white/[0.14]"
                      : "text-slate-300 hover:bg-white/[0.07] hover:text-white border border-transparent"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Auth / Morphing Dropdown */}
          <div className="flex items-center gap-2" ref={dropRef}>
            {loading ? (
              <div className="h-9 w-24 rounded-full bg-white/[0.08] animate-pulse" />
            ) : user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setDropdownOpen((v) => !v)}
                  className="inline-flex items-center gap-2 glass-btn-secondary pl-1.5 pr-3 py-1.5 text-xs font-semibold"
                >
                  <span className="w-6 h-6 rounded-full bg-gradient-to-br from-emerald-400 to-green-600 text-white text-[10px] font-bold flex items-center justify-center">
                    {initials}
                  </span>
                  <span className="hidden sm:inline max-w-[100px] truncate">
                    {user.name}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-300 ${
                      dropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                <div
                  className={`absolute right-0 mt-2 w-48 rounded-2xl glass-panel p-1.5 transition-all duration-250 origin-top-right ${
                    dropdownOpen
                      ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
                      : "opacity-0 scale-95 -translate-y-2 pointer-events-none"
                  }`}
                >
                  <Link
                    href="/profile"
                    onClick={() => setDropdownOpen(false)}
                    className="block px-3 py-2 rounded-xl text-xs font-semibold text-slate-200 hover:bg-white/[0.08]"
                  >
                    Profilim
                  </Link>
                  <Link
                    href="/create"
                    onClick={() => setDropdownOpen(false)}
                    className="block px-3 py-2 rounded-xl text-xs font-semibold text-emerald-300 hover:bg-white/[0.08]"
                  >
                    + Yeni oyun yarat
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className="btn-fill inline-flex items-center gap-1.5 glass-btn-secondary px-4 py-2 text-xs font-semibold"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Daxil ol</span>
                </Link>
                <Link
                  href="/register"
                  className="hidden sm:inline-flex items-center glass-btn-primary px-4 py-2 text-xs font-semibold"
                >
                  Qeydiyyat
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Full-Width Animated Mega Menu */}
        <div
          className={`hidden md:block absolute inset-x-0 top-16 bg-[#070b14]/92 backdrop-blur-2xl border-b border-white/[0.1] shadow-2xl transition-all duration-300 origin-top ${
            megaOpen
              ? "opacity-100 translate-y-0 pointer-events-auto"
              : "opacity-0 -translate-y-3 pointer-events-none"
          }`}
        >
          <div className="max-w-6xl mx-auto px-4 py-7 grid grid-cols-3 gap-5">
            <Link
              href="/#matches"
              onClick={() => setMegaOpen(false)}
              className="group p-4 rounded-2xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.08] transition"
            >
              <Zap className="w-5 h-5 text-emerald-400 mb-2" />
              <p className="text-sm font-bold text-white group-hover:text-emerald-300 transition">
                Canlı Oyunlar
              </p>
              <p className="text-xs text-slate-400 mt-1">
                5v5, 6v6, 7v7 və 11v11 açıq matçları tap.
              </p>
            </Link>
            <Link
              href="/pitches"
              onClick={() => setMegaOpen(false)}
              className="group p-4 rounded-2xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.08] transition"
            >
              <MapPin className="w-5 h-5 text-sky-400 mb-2" />
              <p className="text-sm font-bold text-white group-hover:text-sky-300 transition">
                Bakı Meydançaları
              </p>
              <p className="text-xs text-slate-400 mt-1">
                İşıqlandırma, parkinq və örtük növünə görə seç.
              </p>
            </Link>
            <Link
              href="/create"
              onClick={() => setMegaOpen(false)}
              className="group p-4 rounded-2xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.08] transition"
            >
              <Users className="w-5 h-5 text-emerald-300 mb-2" />
              <p className="text-sm font-bold text-white group-hover:text-emerald-300 transition">
                Öz Oyununu Yarat
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Vaxt təyin et və komanda yoldaşlarını topla.
              </p>
            </Link>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 pt-5 pb-28 md:pb-14">
        {children}
      </main>

      <footer className="relative z-10 hidden md:flex items-center justify-center gap-2 max-w-6xl w-full mx-auto px-4 pb-10 pt-5 border-t border-white/[0.07] text-xs text-slate-500">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
        <span>SoccerFinder • Bakı üzrə ödənişsiz futbol oyunu tapma platforması</span>
      </footer>

      {/* Floating Mobile Glass Dock */}
      <nav
        aria-label="Mobil menyu"
        className="md:hidden fixed bottom-4 inset-x-4 z-40 glass-dock rounded-full px-2 py-1.5"
      >
        <div className="grid grid-cols-4 gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-0.5 py-2 rounded-full text-[10px] font-semibold transition-all ${
                  active ? "bg-emerald-500/20 text-emerald-300" : "text-slate-400"
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? "stroke-[2.4]" : "stroke-[1.9]"}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
