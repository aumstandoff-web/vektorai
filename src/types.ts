export type Language = 'ru' | 'en';

export type SignalDirection = 'CALL' | 'PUT' | 'NEUTRAL';

export type AccountMode = 'demo' | 'real';

export type StrategyPreset = 'balanced' | 'conservative' | 'custom';

export type MoneyManagementStrategy = 'fixed' | 'recovery_1' | 'recovery_2';

export type SignalReasonCode =
  | 'ema_bullish_cross'
  | 'ema_bearish_cross'
  | 'rsi_oversold_reversal'
  | 'rsi_overbought_reversal'
  | 'trend_continuation_up'
  | 'trend_continuation_down'
  | 'range_consolidation';

export interface CandlePoint {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface MarketAsset {
  symbol: string;
  category: 'Forex OTC' | 'Crypto' | 'Commodities';
  decimals: number;
  payout: number;
  price: number;
  prevPrice: number;
  changePct: number;
  ema9: number;
  ema21: number;
  rsi14: number;
  signal: SignalDirection;
  confidence: number;
  recommendedExpirySec: number;
  reasonCode: SignalReasonCode;
  signalUpdatedAt: number;
  candles: CandlePoint[];
}

export interface AutoTradeConfig {
  enabled: boolean;
  accountMode: AccountMode;
  stakeAmount: number;
  expirationSec: number;
  minConfidence: number;
  strategyPreset: StrategyPreset;
  strategy: MoneyManagementStrategy;
  stopAfterLosses: number;
  maxCycles: number;
  dailyStopLoss: number;
  dailyTakeProfit: number;
  maxConcurrent: number;
  allowedAssets: string[];
  ssid: string;
}

export interface TradeRecord {
  id: string;
  cycle: number;
  symbol: string;
  direction: 'CALL' | 'PUT';
  accountMode: AccountMode;
  source: 'auto' | 'manual' | 'pocket_sync';
  stake: number;
  payoutPct: number;
  entryPrice: number;
  exitPrice: number | null;
  openedAt: number;
  expiresAt: number;
  status: 'open' | 'win' | 'loss' | 'refund';
  profit: number;
}

export interface AccountState {
  email: string | null;
  traderUid: string | null;
  referralConfirmed: boolean;
  referralVerifiedByPostback: boolean;
  hasDeposit: boolean;
  depositAmount: number;
  registeredAt: number | null;
  demoBalance: number;
  realBalance: number;
  tokens: number;
  currentCycle: number;
  consecutiveLosses: number;
  sessionProfit: number;
  strictReferralMode: boolean;
  autotrade: AutoTradeConfig;
  openTrades: TradeRecord[];
  tradeHistory: TradeRecord[];
  lastAutoTradeNotice: string | null;
}

export interface WorkspaceSnapshot {
  serverTime: number;
  assets: MarketAsset[];
  account: AccountState;
}
