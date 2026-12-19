'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { BAKU_DISTRICTS } from '@/lib/seed-data';

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [district, setDistrict] = useState('Nərimanov');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const configured = isSupabaseConfigured();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!configured) {
      setError('Supabase açarları (.env.local) hələ əlavə edilməyib.');
      return;
    }

    if (password.length < 6) {
      setError('Parol ən azı 6 simvoldan ibarət olmalıdır.');
      return;
    }

    const supabase = createClient();
    if (!supabase) return;

    setLoading(true);
    const { data, error: signUpErr } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName.trim(), district },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    setLoading(false);

    if (signUpErr) {
      setError(signUpErr.message);
      return;
    }

    if (data.session) {
      router.push('/profile');
      router.refresh();
    } else {
      setSuccess(
        'Qeydiyyat uğurludur! Zəhmət olmasa email ünvanınıza göndərilən təsdiq linkinə klikləyin.'
      );
    }
  };

  return (
    <>
      <Navbar minimal />
      <main className="hero-atmosphere flex min-h-[calc(100vh-65px)] items-center justify-center px-4 py-14">
        <div className="surface-card w-full max-w-md rounded-3xl p-7 sm:p-8">
          <span className="inline-flex rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-500">
            Yeni Hesab
          </span>
          <h1 className="t-ink mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
            İcmaya <span className="editorial-serif t-emerald text-[1.12em]">qoşulun.</span>
          </h1>
          <p className="t-muted mt-1.5 text-sm">
            Pulsuz qeydiyyatdan keçin, təcili oyunlara qoşulun və meydança rezerv edin.
          </p>

          <form onSubmit={handleRegister} className="mt-6 space-y-4">
            <div>
              <label htmlFor="regName" className="t-muted block text-xs font-semibold uppercase tracking-wider">
                Ad və soyad
              </label>
              <input
                id="regName"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="t-bg-soft t-border t-ink mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                placeholder="Elvin Məmmədov"
              />
            </div>

            <div>
              <label htmlFor="regDistrict" className="t-muted block text-xs font-semibold uppercase tracking-wider">
                Rayon
              </label>
              <select
                id="regDistrict"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="t-bg-soft t-border t-ink mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
              >
                {BAKU_DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="regEmail" className="t-muted block text-xs font-semibold uppercase tracking-wider">
                Email
              </label>
              <input
                id="regEmail"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="t-bg-soft t-border t-ink mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                placeholder="adiniz@mail.com"
              />
            </div>

            <div>
              <label htmlFor="regPassword" className="t-muted block text-xs font-semibold uppercase tracking-wider">
                Parol
              </label>
              <input
                id="regPassword"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="t-bg-soft t-border t-ink mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                placeholder="Ən az 6 simvol"
              />
            </div>

            {error && (
              <div className="rounded-xl bg-red-500/15 px-3.5 py-2.5 text-xs font-semibold text-red-500">
                {error}
              </div>
            )}
            {success && (
              <div className="rounded-xl bg-emerald-500/15 px-3.5 py-2.5 text-xs font-semibold text-emerald-500">
                {success}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-fill btn-fill-emerald flex w-full items-center justify-center rounded-full py-3 text-sm font-semibold"
            >
              {loading ? 'Hesab yaradılır...' : 'Qeydiyyatdan keç'}
            </button>
          </form>

          <p className="t-muted mt-6 text-center text-xs">
            Artıq hesabınız var?{' '}
            <Link href="/login" className="font-bold text-emerald-500 hover:underline">
              Daxil ol
            </Link>
          </p>
        </div>
      </main>
    </>
  );
}
