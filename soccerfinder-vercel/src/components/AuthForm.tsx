"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Lock, User, Phone, ArrowRight, Sparkles, Eye, EyeOff } from "lucide-react";
import { POSITION_LABELS } from "@/lib/labels";
import { useAuth } from "./AuthContext";

interface AuthFormProps {
  initialMode?: "login" | "register";
  redirectTo?: string;
  onSuccess?: () => void;
}

export function AuthForm({
  initialMode = "login",
  redirectTo = "/",
  onSuccess,
}: AuthFormProps) {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [mode, setMode] = useState<"login" | "register">(initialMode);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [position, setPosition] = useState("ANY");
  const [skillLevel, setSkillLevel] = useState("INTERMEDIATE");
  const [phone, setPhone] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
    const payload =
      mode === "login"
        ? { email, password }
        : { name, email, password, position, skillLevel, phone };

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Xəta baş verdi. Yenidən cəhd et.");
        return;
      }

      await refreshUser();
      if (onSuccess) {
        onSuccess();
      } else {
        router.push(redirectTo);
        router.refresh();
      }
    } catch {
      setError("Serverlə əlaqə qurula bilmədi.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="glass-panel p-6 sm:p-8 max-w-md w-full mx-auto relative overflow-hidden">
      <div className="absolute -top-16 -right-16 w-40 h-40 rounded-full bg-emerald-300/30 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-16 -left-16 w-40 h-40 rounded-full bg-sky-300/25 blur-3xl pointer-events-none" />

      <div className="relative z-10">
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full glass-pill text-xs font-semibold text-emerald-300 mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{mode === "login" ? "Yenidən xoş gəldin" : "Pulsuz hesab yarat"}</span>
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            {mode === "login" ? "Hesabına daxil ol" : "SoccerFinder-ə qoşul"}
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            {mode === "login"
              ? "Oyunlara qoşulmaq və matç yaratmaq üçün giriş et."
              : "1 dəqiqəyə qeydiyyatdan keç, oyunları qaçırma."}
          </p>
        </div>

        {/* Liquid Glass Segmented Switch */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-white/[0.06] border border-white/[0.1] mb-5">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError("");
            }}
            className={`py-2.5 text-sm font-semibold rounded-full transition-all ${
              mode === "login"
                ? "bg-white/[0.16] text-white shadow-sm border border-white/[0.14]"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Daxil ol
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError("");
            }}
            className={`py-2.5 text-sm font-semibold rounded-full transition-all ${
              mode === "register"
                ? "bg-white/[0.16] text-white shadow-sm border border-white/[0.14]"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Qeydiyyat
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-2xl bg-red-500/10 border border-red-400/30 text-red-700 text-xs font-medium backdrop-blur-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === "register" && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Ad və Soyad
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Məs: Kamran Əliyev"
                  className="glass-input w-full pl-10 pr-4 py-2.5 text-sm"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              E-poçt
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="demo@soccerfinder.az"
                className="glass-input w-full pl-10 pr-4 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Şifrə
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ən azı 6 simvol"
                className="glass-input w-full pl-10 pr-10 py-2.5 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label="Şifrəni göstər"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {mode === "register" && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Telefon (istəyə bağlı)
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+994 50 123 45 67"
                    className="glass-input w-full pl-10 pr-4 py-2.5 text-sm"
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
                    <option value="BEGINNER">Başlanğıc</option>
                    <option value="INTERMEDIATE">Orta</option>
                    <option value="ADVANCED">Yüksək</option>
                  </select>
                </div>
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="glass-btn-primary w-full py-3 font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-60 mt-2"
          >
            <span>
              {submitting
                ? "Gözləyin..."
                : mode === "login"
                ? "Daxil ol"
                : "Hesab yarat"}
            </span>
            {!submitting && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        {mode === "login" && (
          <div className="mt-5 p-3 rounded-2xl glass-pill text-center text-xs text-slate-600">
            Demo hesab:{" "}
            <strong className="text-slate-900">demo@soccerfinder.az</strong> /{" "}
            <strong className="text-slate-900">demo1234</strong>
          </div>
        )}

        <p className="text-center text-xs text-slate-500 mt-4">
          <Link href="/" className="hover:text-emerald-700 font-medium transition">
            ← Oyunlara qayıt
          </Link>
        </p>
      </div>
    </div>
  );
}
