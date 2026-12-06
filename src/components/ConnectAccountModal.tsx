import {AlertTriangle, ExternalLink, X} from 'lucide-react';
import {useState} from 'react';
import {REFERRAL_URL, type Translations} from '../i18n/translations.ts';
import {Logo} from './Logo.tsx';

interface ConnectAccountModalProps {
  t: Translations;
  open: boolean;
  onClose: () => void;
  onConnect: (payload: {
    email: string;
    password: string;
    riskConfirmed: boolean;
    referralLinkVisited: boolean;
  }) => Promise<void>;
}

export function ConnectAccountModal({t, open, onClose, onConnect}: ConnectAccountModalProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [riskConfirmed, setRiskConfirmed] = useState(true);
  const [referralLinkVisited, setReferralLinkVisited] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const handleStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanEmail = email.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError(t.errors.INVALID_EMAIL);
      return;
    }
    setStep(2);
  };

  const handleStep2 = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!riskConfirmed) {
      setError(t.errors.REFERRAL_REQUIRED);
      return;
    }
    setSubmitting(true);
    try {
      await onConnect({
        email: email.trim(),
        password,
        riskConfirmed,
        referralLinkVisited,
      });
      setPassword('');
      setStep(1);
      onClose();
    } catch (err) {
      const code = err instanceof Error ? err.message : 'GENERIC';
      setError(t.errors[code as keyof typeof t.errors] || t.errors.GENERIC);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-2xl border border-slate-800 bg-[#12151C] p-6 shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="rounded-full border border-rose-500/40 bg-rose-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-rose-300">
              {t.connectModal.badgeAccess}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {step === 1 ? (
          <form onSubmit={handleStep1} className="mt-5 space-y-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-50">{t.connectModal.title}</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{t.connectModal.subtitle}</p>
            </div>

            {/* Referral CTA Link */}
            <a
              href={REFERRAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setReferralLinkVisited(true)}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs font-semibold text-rose-200 transition-colors hover:bg-rose-500/20"
            >
              <span>{t.connectModal.registerBtn}</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            </a>

            <div className="flex items-center gap-3 text-[11px] text-slate-500">
              <div className="h-px flex-1 bg-slate-800" />
              <span>{t.connectModal.alreadyRegisteredDivider}</span>
              <div className="h-px flex-1 bg-slate-800" />
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-semibold tracking-wider text-slate-400">
                {t.connectModal.emailLabel}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.connectModal.emailPlaceholder}
                className="w-full rounded-xl border border-slate-800 bg-[#0B0D12] px-4 py-3 text-sm text-slate-100 placeholder:text-slate-600 focus:border-rose-500 focus:outline-none"
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-rose-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-rose-500"
            >
              {t.connectModal.continueBtn}
            </button>

            <p className="text-center text-[11px] text-slate-500">{t.connectModal.noSubscriptionNote}</p>
          </form>
        ) : (
          <form onSubmit={handleStep2} className="mt-5 space-y-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-50">{t.connectModal.step2Title}</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{t.connectModal.step2Subtitle}</p>
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-semibold tracking-wider text-slate-400">
                {t.connectModal.passwordLabel}
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(null);
                }}
                placeholder={t.connectModal.passwordPlaceholder}
                className="w-full rounded-xl border border-slate-800 bg-[#0B0D12] px-4 py-3 text-sm tracking-widest text-slate-100 placeholder:text-slate-600 focus:border-rose-500 focus:outline-none"
              />
            </div>

            {/* Error matching screenshot image_452d7a64.png */}
            {error && (
              <div className="flex items-center gap-2.5 rounded-xl border border-rose-500/45 bg-rose-950/50 px-3.5 py-2.5 text-xs text-rose-200">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
                <span>{error}</span>
              </div>
            )}

            <label className="flex cursor-pointer items-start gap-2.5 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={riskConfirmed}
                onChange={(e) => setRiskConfirmed(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-700 bg-[#0B0D12] accent-rose-600"
              />
              <span className="leading-relaxed">{t.connectModal.riskCheckbox}</span>
            </label>

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setStep(1);
                }}
                className="rounded-xl border border-slate-800 bg-[#0B0D12] px-4 py-3 text-xs font-semibold text-slate-300 transition-colors hover:bg-slate-800"
              >
                {t.connectModal.backBtn}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 rounded-xl bg-rose-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-rose-500 disabled:opacity-50"
              >
                {submitting ? t.connectModal.submittingBtn : t.connectModal.submitBtn}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
