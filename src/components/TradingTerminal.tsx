import {
  ArrowDownRight,
  ArrowUpRight,
  Gem,
  Lock,
  Minus,
  Play,
  RotateCcw,
  Settings,
  Square,
} from 'lucide-react';
import {useState} from 'react';
import type {Translations} from '../i18n/translations.ts';
import type {AccountMode, AccountState, AutoTradeConfig, MarketAsset} from '../types.ts';
import {PriceChart} from './PriceChart.tsx';

interface TradingTerminalProps {
  t: Translations;
  account: AccountState;
  assets: MarketAsset[];
  serverTime: number;
  selectedSymbol: string;
  onSelectSymbol: (symbol: string) => void;
  onOpenSettings: () => void;
  onOpenTokens: () => void;
  onOpenProfile: () => void;
  onSaveConfig: (patch: Partial<AutoTradeConfig> & {resetSession?: boolean}) => Promise<void>;
  onExecuteTrade: (payload: {
    symbol: string;
    direction: 'CALL' | 'PUT';
    stake: number;
    expirationSec: number;
  }) => Promise<void>;
}

const STAKE_PRESETS = [5, 10, 25, 50, 100, 250, 500];
const PERCENT_PRESETS = [0.5, 1, 1.5, 2, 3];

export function TradingTerminal({
  t,
  account,
  assets,
  serverTime,
  selectedSymbol,
  onSelectSymbol,
  onOpenSettings,
  onOpenTokens,
  onOpenProfile,
  onSaveConfig,
  onExecuteTrade,
}: TradingTerminalProps) {
  const [customStake, setCustomStake] = useState(String(account.autotrade.stakeAmount || 10));
  const [chartMode, setChartMode] = useState<'candle' | 'line'>('candle');
  const [busy, setBusy] = useState(false);

  const activeMode: AccountMode = account.hasDeposit ? account.autotrade.accountMode : 'demo';
  const activeBalance = activeMode === 'real' ? account.realBalance : account.demoBalance;
  const selectedAsset = assets.find((a) => a.symbol === selectedSymbol) || assets[0];

  const handleSelectMode = async (mode: AccountMode) => {
    if (mode === 'real' && !account.hasDeposit) {
      return;
    }
    await onSaveConfig({accountMode: mode});
  };

  const handleStakeSelect = async (amount: number) => {
    const clean = Math.max(1, Math.round(amount * 100) / 100);
    setCustomStake(String(clean));
    await onSaveConfig({stakeAmount: clean});
  };

  const handlePercentSelect = async (pct: number) => {
    const computed = Math.max(1, Math.round((activeBalance * (pct / 100)) * 100) / 100);
    await handleStakeSelect(computed);
  };

  const handleToggleAuto = async (resetSession = false) => {
    setBusy(true);
    try {
      await onSaveConfig({
        enabled: !account.autotrade.enabled,
        resetSession,
      });
    } finally {
      setBusy(false);
    }
  };

  const handleNewSession = async () => {
    setBusy(true);
    try {
      await onSaveConfig({enabled: true, resetSession: true});
    } finally {
      setBusy(false);
    }
  };

  const cycleDots = Array.from({length: account.autotrade.maxCycles}, (_, i) => i);
  const recentTrades = account.tradeHistory.slice(0, 12);

  const strategyName =
    account.autotrade.strategyPreset === 'balanced'
      ? 'Balanced'
      : account.autotrade.strategyPreset === 'conservative'
        ? 'Conservative'
        : t.settingsModal.manualTitle;

  const noticeText =
    account.lastAutoTradeNotice && account.lastAutoTradeNotice in t.trading.notices
      ? t.trading.notices[account.lastAutoTradeNotice as keyof typeof t.trading.notices]
      : null;

  return (
    <div className="space-y-6">
      {/* Trading Header Row matching screenshot */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-2xl font-bold text-slate-50">{t.trading.title}</h1>
            <span
              className={`rounded-full border px-3 py-0.5 text-xs font-medium ${
                activeMode === 'real'
                  ? 'border-rose-500/40 bg-rose-500/10 text-rose-300'
                  : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
              }`}
            >
              {activeMode === 'real' ? t.trading.realModeActive : t.trading.demoModeActive}
            </span>
          </div>
          <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
            <span>
              {t.trading.strategySummary}: <strong className="text-slate-200">{strategyName}</strong> ·{' '}
              {account.autotrade.maxCycles} {t.trading.cyclesLabel}
            </span>
            <button
              type="button"
              onClick={onOpenSettings}
              className="text-rose-400 hover:underline"
            >
              {t.trading.changeStrategy}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenSettings}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-[#12151C] px-4 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-slate-700 hover:bg-[#171B24] whitespace-nowrap shrink-0"
        >
          <Settings className="h-4 w-4 text-slate-400" />
          <span>{t.trading.settingsBtn}</span>
        </button>
      </div>

      {/* 4 KPI Cards matching screenshot */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-800/90 bg-[#12151C] p-4">
          <div className="text-[11px] font-medium tracking-wider text-slate-500">{t.trading.kpiBalance}</div>
          <div className="mt-2 font-mono-tabular text-xl font-bold text-slate-50 sm:text-2xl">
            ${activeBalance.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-[#12151C] p-4">
          <div className="text-[11px] font-medium tracking-wider text-slate-500">{t.trading.kpiOpenTrades}</div>
          <div className="mt-2 font-mono-tabular text-xl font-bold text-slate-50 sm:text-2xl">
            {account.openTrades.length}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-[#12151C] p-4">
          <div className="text-[11px] font-medium tracking-wider text-slate-500">{t.trading.kpiProfit}</div>
          <div
            className={`mt-2 font-mono-tabular text-xl font-bold sm:text-2xl ${
              account.sessionProfit > 0
                ? 'text-emerald-400'
                : account.sessionProfit < 0
                  ? 'text-rose-400'
                  : 'text-slate-100'
            }`}
          >
            {account.sessionProfit >= 0 ? '+' : '-'}${Math.abs(account.sessionProfit).toFixed(2)}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-[#12151C] p-4">
          <div className="text-[11px] font-medium tracking-wider text-slate-500">{t.trading.kpiAccountType}</div>
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="font-display text-xl font-bold text-slate-50">
              {activeMode === 'real' ? t.trading.accountReal : t.trading.accountDemo}
            </span>
            {activeMode === 'real' && (
              <span className="inline-flex items-center gap-1 font-mono-tabular text-xs font-semibold text-sky-400">
                {account.tokens}
                <Gem className="h-3.5 w-3.5" />
              </span>
            )}
          </div>
        </div>
      </div>

      {noticeText && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
          {noticeText}
        </div>
      )}

      {/* Main 2-Column Trading Terminal */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Session Monitor + Live Market Signals */}
        <div className="space-y-6 xl:col-span-8">
          {/* Session Graph Card matching screenshot */}
          <div className="rounded-2xl border border-slate-800/90 bg-[#12151C] p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-200">{t.trading.sessionChartTitle}</h2>
              <span className="text-xs text-slate-400">
                {account.autotrade.enabled ? t.trading.sessionRunning : t.trading.waitingStart}
              </span>
            </div>

            <div className="mt-4 rounded-xl border border-slate-800/80 bg-[#0B0D12] px-6 py-8 text-center">
              <div className="text-[11px] font-semibold tracking-wider text-slate-500">{t.trading.sessionResult}</div>
              <div
                className={`mt-2 font-mono-tabular text-4xl font-bold ${
                  account.sessionProfit > 0
                    ? 'text-emerald-400'
                    : account.sessionProfit < 0
                      ? 'text-rose-400'
                      : 'text-slate-50'
                }`}
              >
                {account.sessionProfit >= 0 ? (account.sessionProfit > 0 ? '+' : '') : '-'}$
                {Math.abs(account.sessionProfit).toFixed(2)}
              </div>

              {/* Cycle Progress Dots */}
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                {cycleDots.map((idx) => {
                  const tradeForCycle = account.tradeHistory.find((tr) => tr.cycle === idx + 1);
                  const openForCycle = account.openTrades.find((tr) => tr.cycle === idx + 1);
                  let dotColor = 'border border-slate-700 bg-transparent';
                  if (tradeForCycle?.status === 'win') dotColor = 'bg-emerald-500';
                  else if (tradeForCycle?.status === 'loss') dotColor = 'bg-rose-500';
                  else if (openForCycle) dotColor = 'bg-amber-400';
                  return <span key={idx} className={`h-2.5 w-2.5 rounded-full ${dotColor}`} />;
                })}
              </div>

              <div className="mt-2 font-mono-tabular text-xs text-slate-500">
                {account.currentCycle}/{account.autotrade.maxCycles} {t.trading.cyclesLabel}
              </div>

              <div className="mt-5 flex justify-center">
                {account.autotrade.enabled ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleToggleAuto(false)}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-[#12151C] px-5 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
                  >
                    <Square className="h-3.5 w-3.5 text-rose-400" />
                    {t.trading.stopTradingBtn}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleNewSession}
                    className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-rose-500"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {t.trading.newSessionBtn}
                  </button>
                )}
              </div>
            </div>

            {/* Active Open Trades inside Session Card */}
            {account.openTrades.length > 0 && (
              <div className="mt-4 space-y-2">
                {account.openTrades.map((tr) => {
                  const asset = assets.find((a) => a.symbol === tr.symbol);
                  const curPrice = asset ? asset.price : tr.entryPrice;
                  const secLeft = Math.max(0, Math.ceil((tr.expiresAt - serverTime) / 1000));
                  const winning =
                    (tr.direction === 'CALL' && curPrice > tr.entryPrice) ||
                    (tr.direction === 'PUT' && curPrice < tr.entryPrice);
                  return (
                    <div
                      key={tr.id}
                      className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#0B0D12] px-4 py-2.5 text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono-tabular text-slate-500">#{tr.cycle}</span>
                        <span className="font-semibold text-slate-100">{tr.symbol}</span>
                        <span
                          className={`font-mono-tabular font-semibold ${
                            tr.direction === 'CALL' ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {tr.direction}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 font-mono-tabular">
                        <span className="text-slate-300">${tr.stake.toFixed(2)}</span>
                        <span className={winning ? 'text-emerald-400' : 'text-rose-400'}>
                          {curPrice.toFixed(asset?.decimals || 4)}
                        </span>
                        <span className="text-slate-400">{secLeft}s</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Live Signals & Price Chart Card */}
          {selectedAsset && (
            <div className="rounded-2xl border border-slate-800/90 bg-[#12151C] p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-sm font-semibold text-slate-200">{t.trading.signalsTitle}</h3>
                  <div className="mt-1 flex items-center gap-3 text-xs text-slate-400">
                    <span className="font-semibold text-slate-100">{selectedAsset.symbol}</span>
                    <span className="font-mono-tabular">{selectedAsset.price.toFixed(selectedAsset.decimals)}</span>
                    <span>
                      {t.trading.payoutLabel} {selectedAsset.payout}%
                    </span>
                    <span className="font-mono-tabular">
                      {t.trading.confidenceLabel} {selectedAsset.confidence}%
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onExecuteTrade({
                        symbol: selectedAsset.symbol,
                        direction: 'CALL',
                        stake: account.autotrade.stakeAmount,
                        expirationSec: account.autotrade.expirationSec || 60,
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" />
                    {t.trading.callBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onExecuteTrade({
                        symbol: selectedAsset.symbol,
                        direction: 'PUT',
                        stake: account.autotrade.stakeAmount,
                        expirationSec: account.autotrade.expirationSec || 60,
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500"
                  >
                    <ArrowDownRight className="h-3.5 w-3.5" />
                    {t.trading.putBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartMode(chartMode === 'candle' ? 'line' : 'candle')}
                    className="rounded-lg border border-slate-700 bg-[#0B0D12] px-2.5 py-1.5 text-xs text-slate-300 hover:text-white"
                  >
                    {chartMode === 'candle' ? 'Line' : 'Candles'}
                  </button>
                </div>
              </div>

              {/* Asset pills */}
              <div className="my-3 flex flex-wrap gap-1.5">
                {assets.map((a) => (
                  <button
                    key={a.symbol}
                    type="button"
                    onClick={() => onSelectSymbol(a.symbol)}
                    className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
                      a.symbol === selectedAsset.symbol
                        ? 'border-rose-500/60 bg-rose-500/10 text-slate-100'
                        : 'border-slate-800 bg-[#0B0D12] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span className="font-medium">{a.symbol}</span>
                    {a.signal === 'CALL' ? (
                      <ArrowUpRight className="h-3.5 w-3.5 text-emerald-400" />
                    ) : a.signal === 'PUT' ? (
                      <ArrowDownRight className="h-3.5 w-3.5 text-rose-400" />
                    ) : (
                      <Minus className="h-3.5 w-3.5 text-slate-500" />
                    )}
                  </button>
                ))}
              </div>

              <PriceChart
                asset={selectedAsset}
                openTrades={account.openTrades}
                mode={chartMode}
                entryLabel="Entry"
              />

              <div className="mt-3 text-xs text-slate-400">{t.trading.reasons[selectedAsset.reasonCode]}</div>
            </div>
          )}
        </div>

        {/* Right Control Column matching screenshot */}
        <div className="space-y-4 xl:col-span-4">
          {/* Account Type Card */}
          <div className="rounded-2xl border border-slate-800/90 bg-[#12151C] p-5">
            <div className="text-xs font-semibold text-slate-200">{t.trading.accountTypeLabel}</div>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleSelectMode('demo')}
                className={`rounded-xl border py-2.5 text-xs font-semibold transition-colors ${
                  activeMode === 'demo'
                    ? 'border-rose-500/70 bg-rose-500/10 text-slate-50'
                    : 'border-slate-800 bg-[#0B0D12] text-slate-400 hover:text-slate-200'
                }`}
              >
                {t.trading.accountDemo}
              </button>

              <button
                type="button"
                disabled={!account.hasDeposit}
                onClick={() => handleSelectMode('real')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-semibold transition-colors ${
                  !account.hasDeposit
                    ? 'cursor-not-allowed border-slate-800/80 bg-[#0B0D12]/60 text-slate-500'
                    : activeMode === 'real'
                      ? 'border-rose-500/70 bg-rose-500/10 text-slate-50'
                      : 'border-slate-800 bg-[#0B0D12] text-slate-400 hover:text-slate-200'
                }`}
              >
                {!account.hasDeposit && <Lock className="h-3.5 w-3.5 text-amber-400" />}
                <span>{t.trading.accountReal}</span>
              </button>
            </div>
          </div>

          {/* Unlock Real Account Promo Card (matching screenshot image_df58bc5c.png) */}
          {!account.hasDeposit ? (
            <div className="rounded-2xl border border-pink-500/25 bg-gradient-to-br from-[#230E24] via-[#170E1F] to-[#111018] p-5">
              <div className="text-[11px] font-semibold tracking-wider text-slate-300">
                {t.trading.realPromoTitle}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">{t.trading.realPromoDesc}</p>
              <div className="mt-2.5 text-xs font-bold text-amber-300">{t.trading.realPromoBonus}</div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onOpenProfile}
                  className="rounded-full bg-gradient-to-r from-pink-500 to-purple-500 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
                >
                  {t.trading.switchToRealBtn}
                </button>
                <button
                  type="button"
                  onClick={onOpenTokens}
                  className="rounded-full border border-purple-400/30 bg-[#0D0F17]/70 py-2.5 text-xs font-semibold text-purple-200 hover:bg-purple-500/10"
                >
                  {t.trading.buyTokensBtn}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between rounded-2xl border border-purple-500/25 bg-[#151124] px-5 py-3.5">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <Gem className="h-4 w-4 text-sky-400" />
                <span className="font-mono-tabular font-bold text-slate-100">{account.tokens}</span>
                <span>{t.header.tokensUnit}</span>
              </div>
              <button
                type="button"
                onClick={onOpenTokens}
                className="text-xs font-semibold text-pink-400 hover:underline"
              >
                {t.trading.buyTokensBtn}
              </button>
            </div>
          )}

          {/* Trade Stake & Start Trading Card */}
          <div className="rounded-2xl border border-slate-800/90 bg-[#12151C] p-5">
            <div className="text-xs font-semibold text-slate-200">{t.trading.stakeLabel}</div>

            <div className="mt-3 flex flex-wrap gap-2">
              {STAKE_PRESETS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => handleStakeSelect(amt)}
                  className={`rounded-lg border px-3 py-1.5 font-mono-tabular text-xs font-semibold transition-colors ${
                    account.autotrade.stakeAmount === amt
                      ? 'border-rose-500/70 bg-rose-500/15 text-rose-200'
                      : 'border-slate-800 bg-[#0B0D12] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  ${amt}
                </button>
              ))}
            </div>

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {PERCENT_PRESETS.map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => handlePercentSelect(pct)}
                  className="rounded-lg border border-slate-800 bg-[#0B0D12] px-2.5 py-1 font-mono-tabular text-[11px] text-slate-400 hover:border-slate-700 hover:text-slate-200"
                >
                  {pct}%
                </button>
              ))}
            </div>

            <div className="mt-3 flex gap-2">
              <input
                type="number"
                min={1}
                max={5000}
                value={customStake}
                onChange={(e) => setCustomStake(e.target.value)}
                className="w-full rounded-lg border border-slate-800 bg-[#0B0D12] px-3 py-2 font-mono-tabular text-xs text-slate-100 focus:border-rose-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => handleStakeSelect(Number(customStake) || 10)}
                className="rounded-lg border border-slate-700 bg-[#171B24] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
              >
                OK
              </button>
            </div>

            <div className="mt-2 text-[11px] text-slate-500">
              {t.trading.selectedStake}:{' '}
              <span className="font-mono-tabular font-semibold text-slate-200">
                ${account.autotrade.stakeAmount.toFixed(2)}
              </span>
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={() => handleToggleAuto(!account.autotrade.enabled)}
              className={`mt-4 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold text-white transition-colors ${
                account.autotrade.enabled ? 'bg-slate-700 hover:bg-slate-600' : 'bg-rose-600 hover:bg-rose-500'
              }`}
            >
              {account.autotrade.enabled ? (
                <>
                  <Square className="h-4 w-4" />
                  {t.trading.stopTradingBtn}
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  {t.trading.startTradingBtn}
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Trade Ledger matching screenshot image_52d2c70f.png */}
      <div className="rounded-2xl border border-slate-800/90 bg-[#12151C]">
        <div className="border-b border-slate-800 px-6 py-4">
          <h3 className="text-sm font-semibold text-slate-100">{t.trading.ledgerTitle}</h3>
        </div>
        {recentTrades.length === 0 ? (
          <div className="px-6 py-10 text-center text-xs text-slate-500">{t.trading.emptyLedger}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-[11px] tracking-wider text-slate-500">
                  <th className="px-6 py-3 font-medium">{t.trading.colCycle}</th>
                  <th className="px-6 py-3 font-medium">{t.trading.colAsset}</th>
                  <th className="px-6 py-3 font-medium">{t.trading.colStake}</th>
                  <th className="px-6 py-3 font-medium">{t.trading.colResult}</th>
                  <th className="px-6 py-3 font-medium text-right">{t.trading.colTotal}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 font-mono-tabular">
                {recentTrades.map((tr) => (
                  <tr key={tr.id} className="hover:bg-slate-800/30">
                    <td className="px-6 py-3 text-slate-400">#{tr.cycle}</td>
                    <td className="px-6 py-3 font-sans">
                      <span className="font-medium text-slate-200">{tr.symbol}</span>{' '}
                      <span className={tr.direction === 'CALL' ? 'text-emerald-400' : 'text-rose-400'}>
                        {tr.direction}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-slate-200">${tr.stake.toFixed(2)}</td>
                    <td
                      className={`px-6 py-3 font-semibold ${
                        tr.status === 'win'
                          ? 'text-emerald-400'
                          : tr.status === 'loss'
                            ? 'text-rose-400'
                            : 'text-slate-400'
                      }`}
                    >
                      {tr.status === 'win' ? 'Win' : tr.status === 'loss' ? 'Loss' : 'Refund'}
                    </td>
                    <td
                      className={`px-6 py-3 text-right font-semibold ${
                        tr.profit > 0
                          ? 'text-emerald-400'
                          : tr.profit < 0
                            ? 'text-rose-400'
                            : 'text-slate-400'
                      }`}
                    >
                      {tr.profit > 0 ? '+' : tr.profit < 0 ? '-' : ''}${Math.abs(tr.profit).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
