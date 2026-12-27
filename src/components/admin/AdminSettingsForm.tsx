"use client";

import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import type { SiteSettings } from "@/types/catalog";

interface AdminSettingsFormProps {
  initialSettings: SiteSettings;
  onSave: (settings: SiteSettings) => Promise<void>;
}

export function AdminSettingsForm({
  initialSettings,
  onSave,
}: AdminSettingsFormProps) {
  const [form, setForm] = useState<SiteSettings>(initialSettings);
  const [saving, setSaving] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setValidationError(null);

    const cleaned: SiteSettings = {
      heroPayoff: form.heroPayoff.trim(),
      heroSubtitle: form.heroSubtitle.trim(),
      whatsappNumber: form.whatsappNumber.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      instagramUrl: form.instagramUrl.trim(),
    };

    if (cleaned.heroPayoff.length < 3) {
      setValidationError("Inserisci il payoff principale della Hero.");
      return;
    }
    if (cleaned.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned.email)) {
      setValidationError("Inserisci un indirizzo e-mail valido.");
      return;
    }
    if (cleaned.instagramUrl && !/^https?:\/\/\S+$/i.test(cleaned.instagramUrl)) {
      setValidationError("Il link Instagram deve iniziare con https://");
      return;
    }

    setSaving(true);
    try {
      await onSave(cleaned);
      setForm(cleaned);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mt-6">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="liquid-glass rounded-[28px] p-6 sm:p-8"
      >
        <div className="mb-6">
          <h2 className="font-serif text-2xl font-medium text-[#F5F6F8]">
            Impostazioni Vetrina &amp; Contatti Concierge
          </h2>
          <p className="mt-1 text-xs text-[#98A0AE]">
            Tutte le modifiche vengono salvate nel file{" "}
            <code className="text-[#E5C77B]">catalog.json</code> e aggiornano
            immediatamente tutte le pagine pubbliche.
          </p>
        </div>

        <div className="space-y-5">
          <div>
            <label
              htmlFor="settings-hero-payoff"
              className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.2em] text-[#B8BFC9]"
            >
              Payoff Hero Principale *
            </label>
            <input
              id="settings-hero-payoff"
              type="text"
              value={form.heroPayoff}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, heroPayoff: e.target.value }))
              }
              className="pica-input w-full rounded-2xl px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="settings-hero-subtitle"
              className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.2em] text-[#B8BFC9]"
            >
              Testo Editoriale Hero (usa una riga vuota tra i paragrafi)
            </label>
            <textarea
              id="settings-hero-subtitle"
              rows={6}
              value={form.heroSubtitle}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, heroSubtitle: e.target.value }))
              }
              className="pica-input w-full resize-none rounded-2xl px-4 py-3 text-sm leading-relaxed"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="settings-whatsapp"
                className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.2em] text-[#B8BFC9]"
              >
                WhatsApp Direct Line
              </label>
              <input
                id="settings-whatsapp"
                type="text"
                value={form.whatsappNumber}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    whatsappNumber: e.target.value,
                  }))
                }
                placeholder="+39 388 7976779"
                className="pica-input w-full rounded-2xl px-4 py-3 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="settings-phone"
                className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.2em] text-[#B8BFC9]"
              >
                Telefono (Phone)
              </label>
              <input
                id="settings-phone"
                type="text"
                value={form.phone}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, phone: e.target.value }))
                }
                placeholder="+39 085 9118587"
                className="pica-input w-full rounded-2xl px-4 py-3 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="settings-email"
                className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.2em] text-[#B8BFC9]"
              >
                E-Mail Ufficiale
              </label>
              <input
                id="settings-email"
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, email: e.target.value }))
                }
                placeholder="info@angelopica.com"
                className="pica-input w-full rounded-2xl px-4 py-3 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="settings-instagram"
                className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.2em] text-[#B8BFC9]"
              >
                Link Instagram (opzionale)
              </label>
              <input
                id="settings-instagram"
                type="url"
                value={form.instagramUrl}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, instagramUrl: e.target.value }))
                }
                placeholder="https://instagram.com/..."
                className="pica-input w-full rounded-2xl px-4 py-3 text-sm"
              />
            </div>
          </div>

          {validationError ? (
            <div
              role="alert"
              className="rounded-2xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-xs text-rose-200"
            >
              {validationError}
            </div>
          ) : null}
        </div>

        <div className="mt-7 flex justify-end border-t border-white/10 pt-5">
          <button
            type="submit"
            disabled={saving}
            className="liquid-glass-gold-cta inline-flex items-center gap-2 rounded-full px-7 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#FCF0CA] disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Salva Impostazioni
          </button>
        </div>
      </form>
    </section>
  );
}
