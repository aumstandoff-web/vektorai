import {Shield, Sliders, X} from 'lucide-react';
import {useEffect, useState} from 'react';
import type {Translations} from '../i18n/translations.ts';
import type {AutoTradeConfig, Language, StrategyPreset} from '../types.ts';

interface SettingsModalProps {
  t: Translations;
  lang: Language;
  open: boolean;
  config: AutoTradeConfig;
  onClose: () => void;
  onSetLang: (lang: Language) => void;
  onSave: (patch: Partial<AutoTradeConfig>) => Promise<void>;
}

export function SettingsModal({t, lang, open, config, onClose, onSetLang, onSave}: SettingsModalProps) {
  const [preset, setPreset] = useState<StrategyPreset>(config.strategyPreset);
  const [manualEnabled, setManualEnabled] = useState(config.strategyPreset === 'custom');
  const [stopAfterLosses, setStopAfterLosses] = useState(config.stopAfterLosses);
  const [maxCycles, setMaxCycles] = useState(config.maxCycles);
  const [expirationSec, setExpirationSec] = useState(config.expirationSec);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setPreset(config.strategyPreset);
      setManualEnabled(config.strategyPreset === 'custom');
      setStopAfterLosses(config.stopAfterLosses);
      setMaxCycles(config.maxCycles);
      setExpirationSec(config.expirationSec);
    }
  }, [open, config]);

  if (!open) return null;

  const selectPreset = (next: 'balanced' | 'conservative') => {
    setPreset(next);
    setManualEnabled(false);
    if (next === 'balanced') {
      setStopAfterLosses(4);
      setMaxCycles(10);
      setExpirationSec(300);
    } else {
      setStopAfterLosses(3);
      setMaxCycles(10);
      setExpirationSec(60);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave({
        strategyPreset: manualEnabled ? 'custom' : preset,
        stopAfterLosses,
        maxCycles,
        expirationSec,
        strategy: preset === 'conservative' && !manualEnabled ? 'fixed' : 'recovery_1',
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const formatExp = (sec: number) => {
    if (sec === 15) return lang === 'ru' ? '15с' : '15s';
    if (sec === 60) return lang === 'ru' ? '1 мин' : '1 min';
    if (sec === 180) return lang === 'ru' ? '3 мин' : '3 min';
    if (sec === 300) return lang === 'ru' ? '5 мин' : '5 min';
    if (sec === 900) return lang === 'ru' ? '15 мин' : '15 min';
    return `${sec}s`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-[#12151C] p-6 shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-800 pb-4">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-50">{t.settingsModal.title}</h2>
            <p className="mt-0.5 font-mono-tabular text-xs text-slate-400">
              {manualEnabled ? t.settingsModal.manualTitle : preset === 'balanced' ? 'Balanced' : 'Conservative'} ·{' '}
              {stopAfterLosses} · {maxCycles} · {formatExp(expirationSec)}
            </p>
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

        {/* Preset Cards */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => selectPreset('balanced')}
            className={`rounded-xl border p-4 text-left transition-colors ${
              !manualEnabled && preset === 'balanced'
                ? 'border-rose-500/60 bg-rose-500/5'
                : 'border-slate-800 bg-[#0D1016] hover:border-slate-700'
            }`}
          >
            <Sliders className="h-4 w-4 text-emerald-400" />
            <div className="mt-2.5 text-sm font-semibold text-slate-100">{t.settingsModal.balancedTitle}</div>
            <p className="mt-1 text-[11px] text-slate-400">{t.settingsModal.balancedDesc}</p>
            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-800/80 pt-2.5 text-[10px]">
              <div>
                <div className="text-slate-500">{t.settingsModal.stopLabel}</div>
                <div className="font-mono-tabular text-xs font-semibold text-slate-200">4</div>
              </div>
              <div>
                <div className="text-slate-500">{t.settingsModal.cyclesLabel}</div>
                <div className="font-mono-tabular text-xs font-semibold text-slate-200">10</div>
              </div>
              <div>
                <div className="text-slate-500">{t.settingsModal.expiryLabel}</div>
                <div className="font-mono-tabular text-xs font-semibold text-slate-200">{formatExp(300)}</div>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => selectPreset('conservative')}
            className={`rounded-xl border p-4 text-left transition-colors ${
              !manualEnabled && preset === 'conservative'
                ? 'border-rose-500/60 bg-rose-500/5'
                : 'border-slate-800 bg-[#0D1016] hover:border-slate-700'
            }`}
          >
            <Shield className="h-4 w-4 text-rose-400" />
            <div className="mt-2.5 text-sm font-semibold text-slate-100">{t.settingsModal.conservativeTitle}</div>
            <p className="mt-1 text-[11px] text-slate-400">{t.settingsModal.conservativeDesc}</p>
            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-800/80 pt-2.5 text-[10px]">
              <div>
                <div className="text-slate-500">{t.settingsModal.stopLabel}</div>
                <div className="font-mono-tabular text-xs font-semibold text-slate-200">3</div>
              </div>
              <div>
                <div className="text-slate-500">{t.settingsModal.cyclesLabel}</div>
                <div className="font-mono-tabular text-xs font-semibold text-slate-200">10</div>
              </div>
              <div>
                <div className="text-slate-500">{t.settingsModal.expiryLabel}</div>
                <div className="font-mono-tabular text-xs font-semibold text-slate-200">{formatExp(60)}</div>
              </div>
            </div>
          </button>
        </div>

        {/* Manual Overrides */}
        <div className="mt-4 rounded-xl border border-slate-800 bg-[#0D1016] p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-slate-100">{t.settingsModal.manualTitle}</div>
              <div className="text-[11px] text-slate-400">{t.settingsModal.manualDesc}</div>
            </div>
            <button
              type="button"
              onClick={() => setManualEnabled(!manualEnabled)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                manualEnabled ? 'bg-rose-600' : 'bg-slate-700'
              }`}
              aria-pressed={manualEnabled}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  manualEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <div className="mb-1.5 text-[10px] font-semibold tracking-wider text-slate-500">
                {t.settingsModal.stopAfterLosses}
              </div>
              <div className="flex gap-1.5">
                {[3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => {
                      setManualEnabled(true);
                      setStopAfterLosses(n);
                    }}
                    className={`flex-1 rounded-lg border py-1.5 font-mono-tabular text-xs font-semibold transition-colors ${
                      stopAfterLosses === n
                        ? 'border-rose-500 bg-rose-500/15 text-rose-300'
                        : 'border-slate-800 bg-[#12151C] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1.5 text-[10px] font-semibold tracking-wider text-slate-500">
                {t.settingsModal.maxCycles}
              </div>
              <div className="flex gap-1.5">
                {[5, 10, 15].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => {
                      setManualEnabled(true);
                      setMaxCycles(n);
                    }}
                    className={`flex-1 rounded-lg border py-1.5 font-mono-tabular text-xs font-semibold transition-colors ${
                      maxCycles === n
                        ? 'border-rose-500 bg-rose-500/15 text-rose-300'
                        : 'border-slate-800 bg-[#12151C] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1.5 text-[10px] font-semibold tracking-wider text-slate-500">
                {t.settingsModal.expiry}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[15, 60, 180, 300].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => {
                      setManualEnabled(true);
                      setExpirationSec(sec);
                    }}
                    className={`rounded-lg border px-2 py-1.5 font-mono-tabular text-[11px] font-semibold transition-colors ${
                      expirationSec === sec
                        ? 'border-rose-500 bg-rose-500/15 text-rose-300'
                        : 'border-slate-800 bg-[#12151C] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {formatExp(sec)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Interface Language */}
        <div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-4">
          <span className="text-xs font-medium text-slate-400">{t.settingsModal.languageLabel}</span>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => onSetLang('ru')}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                lang === 'ru'
                  ? 'border-rose-500 bg-rose-500/15 text-rose-300'
                  : 'border-slate-800 bg-[#0D1016] text-slate-400 hover:text-slate-200'
              }`}
            >
              Русский
            </button>
            <button
              type="button"
              onClick={() => onSetLang('en')}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                lang === 'en'
                  ? 'border-rose-500 bg-rose-500/15 text-rose-300'
                  : 'border-slate-800 bg-[#0D1016] text-slate-400 hover:text-slate-200'
              }`}
            >
              English
            </button>
          </div>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="mt-5 w-full rounded-xl bg-rose-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-rose-500 disabled:opacity-50"
        >
          {t.settingsModal.saveBtn}
        </button>
      </div>
    </div>
  );
}
