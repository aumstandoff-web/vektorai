import {Gem} from 'lucide-react';
import {useCallback, useEffect, useState} from 'react';
import {
  checkDepositStatus,
  disconnectAccount,
  executeManualTrade,
  fetchSnapshot,
  purchaseTokenPack,
  registerAccount,
  resetDemoBalance,
  setStrictReferralMode,
  simulateDeposit,
  syncPocketBalance,
  updateAutoTradeConfig,
} from './api/client.ts';
import {ConnectAccountModal} from './components/ConnectAccountModal.tsx';
import {LandingPage} from './components/LandingPage.tsx';
import {Logo} from './components/Logo.tsx';
import {ProfileView} from './components/ProfileView.tsx';
import {SettingsModal} from './components/SettingsModal.tsx';
import {TokensView} from './components/TokensView.tsx';
import {TradingTerminal} from './components/TradingTerminal.tsx';
import {TRANSLATIONS} from './i18n/translations.ts';
import type {AccountState, AutoTradeConfig, Language, WorkspaceSnapshot} from './types.ts';

type ActiveTab = 'home' | 'trading' | 'tokens' | 'profile';

const LANG_STORAGE_KEY = 'vektordesk_lang';

const FALLBACK_ACCOUNT: AccountState = {
  email: null,
  traderUid: null,
  referralConfirmed: false,
  referralVerifiedByPostback: false,
  hasDeposit: false,
  depositAmount: 0,
  registeredAt: null,
  demoBalance: 10000,
  realBalance: 0,
  tokens: 4,
  currentCycle: 0,
  consecutiveLosses: 0,
  sessionProfit: 0,
  strictReferralMode: false,
  autotrade: {
    enabled: false,
    accountMode: 'demo',
    stakeAmount: 10,
    expirationSec: 60,
    minConfidence: 76,
    strategyPreset: 'balanced',
    strategy: 'recovery_1',
    stopAfterLosses: 4,
    maxCycles: 10,
    dailyStopLoss: 250,
    dailyTakeProfit: 500,
    maxConcurrent: 1,
    allowedAssets: ['EUR/USD OTC', 'GBP/USD OTC', 'USD/JPY OTC', 'AUD/CAD OTC', 'BTC/USD', 'XAU/USD'],
    ssid: '',
  },
  openTrades: [],
  tradeHistory: [],
  lastAutoTradeNotice: null,
};

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    return saved === 'en' ? 'en' : 'ru';
  });
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [selectedSymbol, setSelectedSymbol] = useState<string>('EUR/USD OTC');
  const [snapshot, setSnapshot] = useState<WorkspaceSnapshot | null>(null);
  const [connectOpen, setConnectOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const t = TRANSLATIONS[lang];

  const handleSetLang = (next: Language) => {
    setLang(next);
    localStorage.setItem(LANG_STORAGE_KEY, next);
    document.documentElement.lang = next;
  };

  const showError = useCallback(
    (err: unknown) => {
      const code = err instanceof Error ? err.message : 'GENERIC';
      const localized = t.errors[code as keyof typeof t.errors] || t.errors.GENERIC;
      setErrorMsg(localized);
      setTimeout(() => setErrorMsg(null), 5000);
    },
    [t.errors],
  );

  const refresh = useCallback(async () => {
    try {
      const data = await fetchSnapshot();
      setSnapshot(data);
    } catch {
      // Retry on next tick
    }
  }, []);

  useEffect(() => {
    void refresh();
    const timer = setInterval(() => {
      void refresh();
    }, 1000);
    return () => clearInterval(timer);
  }, [refresh]);

  const account = snapshot?.account || FALLBACK_ACCOUNT;
  const assets = snapshot?.assets || [];
  const serverTime = snapshot?.serverTime || Date.now();
  const isConnected = Boolean(account.email);
  const activeMode = account.hasDeposit ? account.autotrade.accountMode : 'demo';
  const activeBalance = activeMode === 'real' ? account.realBalance : account.demoBalance;

  const handleConnect = async (payload: {
    email: string;
    password: string;
    riskConfirmed: boolean;
    referralLinkVisited: boolean;
  }) => {
    const res = await registerAccount(payload);
    setSnapshot((prev) => (prev ? {...prev, account: res.account} : prev));
    setActiveTab('trading');
  };

  const handleSyncBalance = async (payload: {demoBalance?: number; realBalance?: number; ssid?: string}) => {
    try {
      const res = await syncPocketBalance(payload);
      setSnapshot((prev) => (prev ? {...prev, account: res.account} : prev));
    } catch (err) {
      showError(err);
    }
  };

  const handleCheckDeposit = async () => {
    const res = await checkDepositStatus();
    setSnapshot((prev) => (prev ? {...prev, account: res.account} : prev));
    return {hasDeposit: res.hasDeposit};
  };

  const handleSimulateDeposit = async (payload: {amount?: number; resetToNoDeposit?: boolean}) => {
    try {
      const res = await simulateDeposit(payload);
      setSnapshot((prev) => (prev ? {...prev, account: res.account} : prev));
    } catch (err) {
      showError(err);
    }
  };

  const handleToggleStrictMode = async (enabled: boolean) => {
    try {
      const res = await setStrictReferralMode(enabled);
      setSnapshot((prev) => (prev ? {...prev, account: res.account} : prev));
    } catch (err) {
      showError(err);
    }
  };

  const handlePurchaseTokens = async (pack: 100 | 200 | 400 | 1000) => {
    try {
      const res = await purchaseTokenPack(pack);
      setSnapshot((prev) => (prev ? {...prev, account: res.account} : prev));
    } catch (err) {
      showError(err);
    }
  };

  const handleSaveConfig = async (patch: Partial<AutoTradeConfig> & {resetSession?: boolean}) => {
    try {
      const res = await updateAutoTradeConfig(patch);
      setSnapshot((prev) => (prev ? {...prev, account: res.account} : prev));
    } catch (err) {
      showError(err);
    }
  };

  const handleExecuteTrade = async (payload: {
    symbol: string;
    direction: 'CALL' | 'PUT';
    stake: number;
    expirationSec: number;
  }) => {
    try {
      const res = await executeManualTrade({...payload, accountMode: activeMode});
      setSnapshot((prev) => (prev ? {...prev, account: res.account} : prev));
    } catch (err) {
      showError(err);
    }
  };

  const handleResetDemo = async () => {
    try {
      const res = await resetDemoBalance();
      setSnapshot((prev) => (prev ? {...prev, account: res.account} : prev));
    } catch (err) {
      showError(err);
    }
  };

  const handleDisconnect = async () => {
    try {
      const res = await disconnectAccount();
      setSnapshot((prev) => (prev ? {...prev, account: res.account} : prev));
      setActiveTab('home');
    } catch (err) {
      showError(err);
    }
  };

  const openProtectedTab = (tab: ActiveTab) => {
    if ((tab === 'trading' || tab === 'profile') && !isConnected) {
      setConnectOpen(true);
      return;
    }
    setActiveTab(tab);
  };

  const navLinks: Array<{id: ActiveTab; label: string}> = [
    {id: 'home', label: t.nav.home},
    {id: 'trading', label: t.nav.trading},
    {id: 'tokens', label: t.nav.tokens},
    {id: 'profile', label: t.nav.profile},
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#090B0F] text-slate-100">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#090B0F]/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="text-left focus:outline-none"
          >
            <Logo />
          </button>

          <nav className="hidden items-center gap-1 rounded-xl border border-slate-800/80 bg-[#10131A] p-1 md:flex">
            {navLinks.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openProtectedTab(item.id)}
                  className={`rounded-lg px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active ? 'bg-[#1A1F2B] text-slate-50' : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2.5">
            <div className="flex items-center rounded-lg border border-slate-800 bg-[#10131A] p-0.5">
              <button
                type="button"
                onClick={() => handleSetLang('ru')}
                className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                  lang === 'ru' ? 'bg-slate-800 text-slate-50' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                RU
              </button>
              <button
                type="button"
                onClick={() => handleSetLang('en')}
                className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                  lang === 'en' ? 'bg-slate-800 text-slate-50' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                EN
              </button>
            </div>

            {isConnected ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('tokens')}
                  className="hidden items-center gap-1.5 rounded-lg border border-purple-500/30 bg-[#141022] px-2.5 py-1.5 font-mono-tabular text-xs font-semibold text-slate-100 hover:border-purple-400/50 sm:inline-flex"
                >
                  <span>{account.tokens}</span>
                  <Gem className="h-3.5 w-3.5 text-sky-400" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('profile')}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-[#12151C] px-3 py-1.5 text-xs transition-colors hover:border-slate-700 whitespace-nowrap"
                >
                  <span className="max-w-[110px] truncate text-slate-300">{account.email}</span>
                  <span className="font-mono-tabular font-semibold text-emerald-400">
                    ${activeBalance.toFixed(2)}
                  </span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConnectOpen(true)}
                className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-500 whitespace-nowrap shrink-0"
              >
                {t.header.connectAccount}
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center justify-center gap-1 border-t border-slate-800/70 px-3 py-2 md:hidden">
          {navLinks.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => openProtectedTab(item.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                activeTab === item.id ? 'bg-[#1A1F2B] text-slate-50' : 'text-slate-400'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      {errorMsg && (
        <div className="mx-auto mt-4 w-full max-w-[1280px] px-4 sm:px-6">
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
            {errorMsg}
          </div>
        </div>
      )}

      <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {activeTab === 'home' && (
          <LandingPage
            t={t}
            account={account}
            onOpenConnect={() => setConnectOpen(true)}
            onOpenTrading={() => setActiveTab('trading')}
          />
        )}

        {activeTab === 'trading' && (
          <TradingTerminal
            t={t}
            account={account}
            assets={assets}
            serverTime={serverTime}
            selectedSymbol={selectedSymbol}
            onSelectSymbol={setSelectedSymbol}
            onOpenSettings={() => setSettingsOpen(true)}
            onOpenTokens={() => setActiveTab('tokens')}
            onOpenProfile={() => setActiveTab('profile')}
            onSaveConfig={handleSaveConfig}
            onExecuteTrade={handleExecuteTrade}
          />
        )}

        {activeTab === 'tokens' && (
          <TokensView
            t={t}
            account={account}
            onPurchasePack={handlePurchaseTokens}
            onNavigateProfile={() => openProtectedTab('profile')}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            t={t}
            account={account}
            onSyncBalance={handleSyncBalance}
            onCheckDeposit={handleCheckDeposit}
            onSimulateDeposit={handleSimulateDeposit}
            onToggleStrictMode={handleToggleStrictMode}
            onResetDemo={handleResetDemo}
            onDisconnect={handleDisconnect}
          />
        )}
      </main>

      <footer className="border-t border-slate-800/80 px-4 py-5 sm:px-6">
        <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-2 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p className="max-w-3xl">{t.footer.riskDisclaimer}</p>
          <span className="shrink-0">{t.footer.copyright}</span>
        </div>
      </footer>

      <ConnectAccountModal
        t={t}
        open={connectOpen}
        onClose={() => setConnectOpen(false)}
        onConnect={handleConnect}
      />

      <SettingsModal
        t={t}
        lang={lang}
        open={settingsOpen}
        config={account.autotrade}
        onClose={() => setSettingsOpen(false)}
        onSetLang={handleSetLang}
        onSave={handleSaveConfig}
      />
    </div>
  );
}
