import {Check, RefreshCw, RotateCcw, ShieldCheck, Unlink} from 'lucide-react';
import {useEffect, useState} from 'react';
import type {Translations} from '../i18n/translations.ts';
import type {AccountState} from '../types.ts';

interface ProfileViewProps {
  t: Translations;
  account: AccountState;
  onSyncBalance: (payload: {demoBalance?: number; realBalance?: number; ssid?: string}) => Promise<void>;
  onCheckDeposit: () => Promise<{hasDeposit: boolean}>;
  onSimulateDeposit: (payload: {amount?: number; resetToNoDeposit?: boolean}) => Promise<void>;
  onToggleStrictMode: (enabled: boolean) => Promise<void>;
  onResetDemo: () => Promise<void>;
  onDisconnect: () => Promise<void>;
}

export function ProfileView({
  t,
  account,
  onSyncBalance,
  onCheckDeposit,
  onSimulateDeposit,
  onToggleStrictMode,
  onResetDemo,
  onDisconnect,
}: ProfileViewProps) {
  const [demoInput, setDemoInput] = useState(String(account.demoBalance));
  const [realInput, setRealInput] = useState(String(account.realBalance));
  const [ssidInput, setSsidInput] = useState(account.autotrade.ssid);
  const [saved, setSaved] = useState(false);
  const [checking, setChecking] = useState(false);
  const [depositMsg, setDepositMsg] = useState<string | null>(null);

  useEffect(() => {
    setDemoInput(String(account.demoBalance));
    setRealInput(String(account.realBalance));
    setSsidInput(account.autotrade.ssid);
  }, [account.demoBalance, account.realBalance, account.autotrade.ssid]);

  const handleSaveBalance = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSyncBalance({
      demoBalance: Number(demoInput),
      realBalance: account.hasDeposit ? Number(realInput) : undefined,
      ssid: ssidInput,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleCheck = async () => {
    setChecking(true);
    setDepositMsg(null);
    try {
      const res = await onCheckDeposit();
      setDepositMsg(res.hasDeposit ? t.profile.depositFound : t.profile.noDepositFound);
    } finally {
      setChecking(false);
    }
  };

  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-50">{t.profile.title}</h1>
        <p className="mt-1 text-xs text-slate-400">{t.profile.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Synced Pocket Option Details & Balance */}
        <form
          onSubmit={handleSaveBalance}
          className="space-y-4 rounded-2xl border border-slate-800/90 bg-[#12151C] p-6 lg:col-span-6"
        >
          <div>
            <h2 className="text-base font-semibold text-slate-100">{t.profile.pocketSyncTitle}</h2>
            <p className="mt-1 text-xs text-slate-400">{t.profile.pocketSyncDesc}</p>
          </div>

          <div className="grid grid-cols-2 gap-4 rounded-xl border border-slate-800 bg-[#0B0D12] p-4 text-xs">
            <div>
              <div className="text-slate-500">{t.profile.emailLabel}</div>
              <div className="mt-1 truncate font-medium text-slate-100">{account.email || '—'}</div>
            </div>
            <div>
              <div className="text-slate-500">{t.profile.uidLabel}</div>
              <div className="mt-1 font-medium text-emerald-400">
                {account.referralVerifiedByPostback ? 'Postback Verified' : account.referralConfirmed ? 'Referral Active' : '—'}
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs text-slate-400">{t.profile.demoBalanceInput}</label>
            <input
              type="number"
              step="0.01"
              min={0}
              value={demoInput}
              onChange={(e) => setDemoInput(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-[#0B0D12] px-3.5 py-2.5 font-mono-tabular text-sm text-slate-100 focus:border-rose-500 focus:outline-none"
            />
          </div>

          {account.hasDeposit && (
            <div>
              <label className="mb-1.5 block text-xs text-slate-400">{t.profile.realBalanceInput}</label>
              <input
                type="number"
                step="0.01"
                min={0}
                value={realInput}
                onChange={(e) => setRealInput(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-[#0B0D12] px-3.5 py-2.5 font-mono-tabular text-sm text-emerald-300 focus:border-rose-500 focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs text-slate-400">{t.profile.ssidInput}</label>
            <input
              type="text"
              value={ssidInput}
              onChange={(e) => setSsidInput(e.target.value)}
              placeholder='42["auth",{"session":"..."}]'
              className="w-full rounded-xl border border-slate-800 bg-[#0B0D12] px-3.5 py-2.5 font-mono-tabular text-xs text-slate-200 placeholder:text-slate-600 focus:border-rose-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400">
              {saved && (
                <>
                  <Check className="h-3.5 w-3.5" />
                  {t.profile.balanceSaved}
                </>
              )}
            </span>
            <button
              type="submit"
              className="rounded-xl bg-rose-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-rose-500"
            >
              {t.profile.saveBalanceBtn}
            </button>
          </div>
        </form>

        {/* Deposit Gate & Verification */}
        <div className="flex flex-col justify-between space-y-5 rounded-2xl border border-slate-800/90 bg-[#12151C] p-6 lg:col-span-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-100">{t.profile.depositSectionTitle}</h2>
              <ShieldCheck className={`h-5 w-5 ${account.hasDeposit ? 'text-emerald-400' : 'text-amber-400'}`} />
            </div>
            <p className="text-xs leading-relaxed text-slate-400">{t.profile.depositSectionDesc}</p>

            {depositMsg && (
              <div
                className={`rounded-xl border px-3.5 py-2.5 text-xs ${
                  account.hasDeposit
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                    : 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                }`}
              >
                {depositMsg}
              </div>
            )}

            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                disabled={checking}
                onClick={handleCheck}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-[#0B0D12] px-4 py-2.5 text-xs font-semibold text-slate-200 hover:border-slate-600"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${checking ? 'animate-spin' : ''}`} />
                {t.profile.checkDepositBtn}
              </button>

              {!account.hasDeposit ? (
                <button
                  type="button"
                  onClick={() => onSimulateDeposit({amount: 250})}
                  className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"
                >
                  {t.profile.simulateDepositBtn}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onSimulateDeposit({resetToNoDeposit: true})}
                  className="rounded-xl border border-slate-700 bg-[#0B0D12] px-4 py-2.5 text-xs font-semibold text-slate-300 hover:text-amber-300"
                >
                  {t.profile.resetDepositBtn}
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
            <button
              type="button"
              onClick={onResetDemo}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-[#0B0D12] px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t.profile.resetDemoBtn}
            </button>
            <button
              type="button"
              onClick={onDisconnect}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-[#0B0D12] px-3.5 py-2 text-xs font-medium text-rose-300 hover:border-rose-500/40"
            >
              <Unlink className="h-3.5 w-3.5" />
              {t.profile.disconnectBtn}
            </button>
          </div>
        </div>
      </div>

      {/* Partner Postbacks & Worker Sync Card */}
      <div className="rounded-2xl border border-slate-800/90 bg-[#12151C] p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-800 pb-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-slate-100">{t.profile.partnerTitle}</h2>
            <p className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-400">{t.profile.partnerDesc}</p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs font-medium text-slate-300">{t.profile.strictModeLabel}</span>
            <button
              type="button"
              onClick={() => onToggleStrictMode(!account.strictReferralMode)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                account.strictReferralMode ? 'bg-rose-600' : 'bg-slate-700'
              }`}
              aria-pressed={account.strictReferralMode}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  account.strictReferralMode ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        <p className="mt-3 text-xs text-slate-500">{t.profile.strictModeDesc}</p>

        <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-[#0B0D12] p-3.5">
            <div className="text-[11px] font-medium text-slate-400">{t.profile.postbackRegLabel}</div>
            <div className="mt-1.5 break-all font-mono-tabular text-[11px] text-slate-200">
              {`${origin}/api/postback/pocketoption?event=reg&email={email}&trader_id={trader_id}`}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#0B0D12] p-3.5">
            <div className="text-[11px] font-medium text-slate-400">{t.profile.postbackFtdLabel}</div>
            <div className="mt-1.5 break-all font-mono-tabular text-[11px] text-slate-200">
              {`${origin}/api/postback/pocketoption?event=ftd&email={email}&trader_id={trader_id}&sumdep={sumdep}`}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#0B0D12] p-3.5">
            <div className="text-[11px] font-medium text-slate-400">{t.profile.workerEndpointLabel}</div>
            <div className="mt-1.5 break-all font-mono-tabular text-[11px] text-slate-200">
              {`POST ${origin}/api/worker/sync`}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
