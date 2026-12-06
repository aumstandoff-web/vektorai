import type {Translations} from '../i18n/translations.ts';
import type {AccountState} from '../types.ts';

interface LandingPageProps {
  t: Translations;
  account: AccountState;
  onOpenConnect: () => void;
  onOpenTrading: () => void;
}

export function LandingPage({t, account, onOpenConnect, onOpenTrading}: LandingPageProps) {
  const isConnected = Boolean(account.email || account.traderUid);

  const scrollToHow = () => {
    document.getElementById('how-it-works')?.scrollIntoView({behavior: 'smooth'});
  };

  return (
    <div className="space-y-24 pb-12">
      {/* Hero Section matching screenshot layout */}
      <section className="relative pt-8 sm:pt-14">
        <div
          className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-rose-600/10 blur-3xl"
          aria-hidden="true"
        />
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Hero Copy */}
          <div className="space-y-6 lg:col-span-6">
            <h1 className="font-display text-5xl font-bold tracking-tight text-slate-50 sm:text-6xl leading-[1.03]">
              <span className="block">{t.landing.heroTitleTop}</span>
              <span className="block text-rose-500">{t.landing.heroTitleAccent}</span>
            </h1>

            <p className="max-w-lg text-sm leading-relaxed text-slate-400 sm:text-base">
              {t.landing.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={isConnected ? onOpenTrading : onOpenConnect}
                className="rounded-lg bg-rose-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-rose-500 whitespace-nowrap"
              >
                {isConnected ? t.landing.goToTradingCta : t.landing.primaryCta}
              </button>
              <button
                type="button"
                onClick={scrollToHow}
                className="rounded-lg border border-slate-800 bg-[#12151C] px-6 py-3 text-sm font-medium text-slate-200 transition-colors hover:border-slate-700 hover:bg-[#171B24] whitespace-nowrap"
              >
                {t.landing.secondaryCta}
              </button>
            </div>

            <div className="grid max-w-md grid-cols-3 gap-6 pt-6">
              <div>
                <div className="font-display text-xl font-bold text-slate-50 font-mono-tabular">
                  {t.landing.metric1Val}
                </div>
                <div className="mt-0.5 text-xs text-slate-500">{t.landing.metric1Label}</div>
              </div>
              <div>
                <div className="font-display text-xl font-bold text-slate-50 font-mono-tabular">
                  {t.landing.metric2Val}
                </div>
                <div className="mt-0.5 text-xs text-slate-500">{t.landing.metric2Label}</div>
              </div>
              <div>
                <div className="font-display text-xl font-bold text-slate-50 font-mono-tabular">
                  {t.landing.metric3Val}
                </div>
                <div className="mt-0.5 text-xs text-slate-500">{t.landing.metric3Label}</div>
              </div>
            </div>
          </div>

          {/* Right Terminal Preview Card */}
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-slate-800/90 bg-[#11141B] shadow-2xl">
              {/* Browser Window Bar */}
              <div className="flex items-center gap-3 border-b border-slate-800/80 bg-[#0D1016] px-4 py-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
                </div>
                <span className="font-mono-tabular text-[11px] text-slate-500">vektorai.app/trading</span>
              </div>

              <div className="p-6">
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-md border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-[11px] font-medium text-rose-300">
                    {t.landing.previewStatusActive}
                  </span>
                  <span className="font-mono-tabular text-[11px] text-slate-500">{t.landing.previewPair}</span>
                </div>

                {/* Smooth Emerald Profit Curve SVG */}
                <div className="mt-5">
                  <svg viewBox="0 0 420 140" className="h-36 w-full" aria-hidden="true">
                    <defs>
                      <linearGradient id="heroCurveGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10B981" stopOpacity="0.32" />
                        <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M 0 100 L 55 108 L 110 74 L 165 86 L 240 46 L 285 60 L 345 26 L 420 38 L 420 140 L 0 140 Z"
                      fill="url(#heroCurveGrad)"
                    />
                    <path
                      d="M 0 100 L 55 108 L 110 74 L 165 86 L 240 46 L 285 60 L 345 26 L 420 38"
                      fill="none"
                      stroke="#10B981"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>

                {/* 3 Bottom Metrics */}
                <div className="mt-4 grid grid-cols-3 gap-4 border-t border-slate-800/80 pt-4 text-center">
                  <div>
                    <div className="text-[10px] font-medium tracking-wider text-slate-500">
                      {t.landing.previewBalance}
                    </div>
                    <div className="mt-1 font-mono-tabular text-base font-bold text-slate-50">$10 482</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-medium tracking-wider text-slate-500">
                      {t.landing.previewProfit}
                    </div>
                    <div className="mt-1 font-mono-tabular text-base font-bold text-emerald-400">+$482</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-medium tracking-wider text-slate-500">
                      {t.landing.previewCycles}
                    </div>
                    <div className="mt-1 font-mono-tabular text-base font-bold text-slate-50">3/5</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works 4-Step Section */}
      <section id="how-it-works" className="space-y-6 pt-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-50 sm:text-3xl">{t.landing.howTitle}</h2>
          <p className="mt-1.5 text-sm text-slate-400">{t.landing.howSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {t.landing.steps.map((step) => (
            <div
              key={step.num}
              className="rounded-xl border border-slate-800/90 bg-[#11141B] p-5 transition-colors hover:border-slate-700"
            >
              <div className="font-mono-tabular text-sm font-bold text-rose-500">{step.num}</div>
              <h3 className="mt-3 font-display text-base font-semibold text-slate-100">{step.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
