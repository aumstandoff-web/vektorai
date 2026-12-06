import {Check, Gem, Sparkles, X} from 'lucide-react';
import {useState} from 'react';
import {TOKEN_PACKS, type TokenPack, type Translations} from '../i18n/translations.ts';
import type {AccountState} from '../types.ts';

interface TokensViewProps {
  t: Translations;
  account: AccountState;
  onPurchasePack: (pack: 100 | 200 | 400 | 1000) => Promise<void>;
  onNavigateProfile: () => void;
}

export function TokensView({t, account, onPurchasePack, onNavigateProfile}: TokensViewProps) {
  const [selectedPack, setSelectedPack] = useState<TokenPack | null>(null);
  const [purchasing, setPurchasing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const handleConfirmPurchase = async () => {
    if (!selectedPack) return;
    setPurchasing(true);
    try {
      await onPurchasePack(selectedPack.tokens);
      setNotice(t.tokens.purchasedNotice);
      setSelectedPack(null);
      setTimeout(() => setNotice(null), 3500);
    } finally {
      setPurchasing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top 2x Tokens Promo + Real Account Deposit Card */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Promo Banner matching screenshot */}
        <div className="relative overflow-hidden rounded-2xl border border-purple-500/25 bg-gradient-to-br from-[#1B1130] via-[#131122] to-[#0E1017] p-6 lg:col-span-7">
          <div className="text-[11px] font-semibold tracking-wider text-purple-300/80">
            {t.tokens.promoKicker}
          </div>
          <h1 className="mt-2 font-display text-3xl font-bold leading-tight text-slate-50 sm:text-4xl">
            <span className="block">{t.tokens.promoTitleLine1}</span>
            <span className="block bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">
              {t.tokens.promoTitleLine2}
            </span>
          </h1>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-300/80">{t.tokens.promoDesc}</p>

          <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
            <span className="text-xs font-semibold tracking-wider text-slate-400">
              {t.tokens.currentBalanceLabel}
            </span>
            <div className="inline-flex items-center gap-2 rounded-full border border-purple-400/30 bg-[#0D0F17]/80 px-4 py-1.5 font-mono-tabular text-base font-bold text-slate-50">
              <span>{account.tokens}</span>
              <Gem className="h-4 w-4 text-sky-400" />
            </div>
          </div>
        </div>

        {/* Unlock Real Account Banner matching screenshot */}
        <div className="flex flex-col justify-between rounded-2xl border border-pink-500/25 bg-gradient-to-br from-[#230E24] via-[#170E1F] to-[#111018] p-6 lg:col-span-5">
          <div>
            <div className="text-[11px] font-semibold tracking-wider text-slate-300">{t.trading.realPromoTitle}</div>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{t.trading.realPromoDesc}</p>
            <div className="mt-3 text-sm font-bold text-amber-300">{t.trading.realPromoBonus}</div>
          </div>

          <button
            type="button"
            onClick={onNavigateProfile}
            className="mt-6 w-full rounded-full bg-gradient-to-r from-pink-500 to-purple-500 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
          >
            {t.trading.switchToRealBtn}
          </button>
        </div>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs font-medium text-emerald-300">
          <Check className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* 4 Token Packages Grid matching exact prices from screenshot */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {TOKEN_PACKS.map((pack) => {
          const isBest = pack.tagKey === 'best';
          const isPopular = pack.tagKey === 'popular';
          return (
            <div
              key={pack.tokens}
              className={`relative flex flex-col justify-between rounded-2xl border p-6 transition-transform hover:-translate-y-0.5 ${
                isBest
                  ? 'border-amber-500/40 bg-gradient-to-b from-[#251E0D] to-[#111217]'
                  : isPopular
                    ? 'border-purple-500/40 bg-gradient-to-b from-[#1E1233] to-[#111217]'
                    : 'border-slate-800 bg-gradient-to-b from-[#181228] to-[#111217]'
              }`}
            >
              <div className="space-y-4">
                <div className="flex min-h-[26px] items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/10 border border-sky-400/20">
                    <Gem className={`h-5 w-5 ${isBest ? 'text-amber-300' : 'text-sky-400'}`} />
                  </div>
                  {isPopular && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                      <Sparkles className="h-3 w-3" />
                      {t.tokens.popularTag}
                    </span>
                  )}
                  {isBest && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold text-amber-300">
                      {t.tokens.bestValueTag}
                    </span>
                  )}
                </div>

                <div>
                  <div className="flex items-center gap-2 font-mono-tabular text-2xl font-bold text-slate-50">
                    <span>{pack.tokens}</span>
                    <Gem className="h-5 w-5 text-sky-400" />
                  </div>
                  <div className="mt-1 font-mono-tabular text-3xl font-bold text-amber-100">{pack.priceUsd}</div>
                  <div className="mt-1 font-mono-tabular text-xs text-slate-400">
                    {t.tokens.cryptoPrefix}
                    {pack.cryptoPriceUsd}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPack(pack)}
                className={`mt-6 w-full rounded-full py-2.5 text-sm font-semibold transition-opacity hover:opacity-90 ${
                  isBest
                    ? 'bg-gradient-to-r from-amber-300 to-amber-500 text-slate-950'
                    : 'bg-gradient-to-r from-pink-500 to-purple-500 text-white'
                }`}
              >
                {t.tokens.buyBtn}
              </button>
            </div>
          );
        })}
      </div>

      {/* Purchase Confirmation Dialog */}
      {selectedPack && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-[#12151C] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-slate-50">{t.tokens.modalTitle}</h3>
              <button
                type="button"
                onClick={() => setSelectedPack(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">{t.tokens.modalDesc}</p>

            <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-800 bg-[#0B0D12] p-4">
              <div className="flex items-center gap-2 font-mono-tabular text-lg font-bold text-slate-50">
                <span>{selectedPack.tokens}</span>
                <Gem className="h-4 w-4 text-sky-400" />
              </div>
              <div className="text-right font-mono-tabular">
                <div className="text-base font-bold text-amber-200">{selectedPack.priceUsd}</div>
                <div className="text-[11px] text-slate-400">
                  {t.tokens.cryptoPrefix}
                  {selectedPack.cryptoPriceUsd}
                </div>
              </div>
            </div>

            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                disabled={purchasing}
                onClick={handleConfirmPurchase}
                className="w-full rounded-xl bg-gradient-to-r from-pink-500 to-purple-500 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {t.tokens.payCryptoBtn} ({selectedPack.cryptoPriceUsd})
              </button>
              <button
                type="button"
                disabled={purchasing}
                onClick={handleConfirmPurchase}
                className="w-full rounded-xl border border-slate-700 bg-[#0B0D12] py-2.5 text-sm font-semibold text-slate-200 transition-colors hover:bg-slate-800 disabled:opacity-50"
              >
                {t.tokens.payCardBtn} ({selectedPack.priceUsd})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
