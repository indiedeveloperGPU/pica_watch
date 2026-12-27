"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Loader2, Lock } from "lucide-react";
import { PicaLogo } from "@/components/PicaLogo";

export function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!password.trim() || submitting) return;

    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        error?: string;
        ok?: boolean;
      };

      if (!response.ok) {
        setError(payload.error || "Credenziali non valide.");
        setSubmitting(false);
        return;
      }

      setPassword("");
      router.refresh();
    } catch {
      setError("Errore di connessione. Riprova tra qualche istante.");
      setSubmitting(false);
    }
  };

  return (
    <main className="marble-fallback-bg flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="liquid-glass w-full max-w-md rounded-[32px] p-7 sm:p-9">
        <div className="flex flex-col items-center text-center">
          <PicaLogo size={58} variant="gold" />
          <p className="mt-4 font-serif text-2xl font-medium uppercase tracking-[0.34em] text-[#F5F6F8]">
            PICA
          </p>
          <p className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.26em] text-[#98A0AE]">
            Area Riservata · Gestione Catalogo
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label
              htmlFor="admin-password"
              className="mb-2 block text-[11px] font-medium uppercase tracking-[0.22em] text-[#B8BFC9]"
            >
              Password Amministratore
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7E8591]" />
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
                placeholder="Inserisci la chiave di accesso"
                className="w-full rounded-2xl border border-white/14 bg-black/45 py-3.5 pl-11 pr-12 text-sm text-[#F4F5F7] placeholder:text-[#6C7380] focus:border-[#D4AF6A]/70 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Nascondi password" : "Mostra password"}
                className="absolute right-3 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[#8F96A3] hover:text-white"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {error ? (
            <div
              role="alert"
              className="rounded-2xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-xs text-rose-200"
            >
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="liquid-glass-gold-cta inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#FCF0CA] disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Verifica in corso...
              </>
            ) : (
              "Accedi alla Dashboard"
            )}
          </button>
        </form>

        <div className="mt-7 border-t border-white/10 pt-5 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs tracking-[0.14em] text-[#98A0AE] transition-colors hover:text-[#E5C77B]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Torna alla Vetrina PICA
          </Link>
        </div>
      </div>
    </main>
  );
}
