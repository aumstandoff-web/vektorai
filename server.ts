import express from 'express';
import fs from 'fs';
import path from 'path';
import pg from 'pg';
import {fileURLToPath} from 'url';
import {createServer as createViteServer} from 'vite';
import type {
  AccountMode,
  AccountState,
  AutoTradeConfig,
  CandlePoint,
  MarketAsset,
  SignalDirection,
  SignalReasonCode,
  StrategyPreset,
  TradeRecord,
} from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, '.data');
const STATE_FILE = path.join(DATA_DIR, 'vektordesk-state.json');

interface ReferralRecord {
  email: string;
  traderUid: string;
  registeredAt: number;
  depositAmount: number;
  isReferral: boolean;
}

interface PersistedDb {
  accounts: Record<string, AccountState>;
  verifiedDeposits: Record<string, number>;
  referrals: Record<string, ReferralRecord>;
  strictReferralMode: boolean;
}

const DEFAULT_ALLOWED_ASSETS = [
  'EUR/USD OTC',
  'GBP/USD OTC',
  'USD/JPY OTC',
  'AUD/CAD OTC',
  'BTC/USD',
  'XAU/USD',
];

function createDefaultAccount(strictReferralMode = false): AccountState {
  return {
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
    strictReferralMode,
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
      allowedAssets: [...DEFAULT_ALLOWED_ASSETS],
      ssid: '',
    },
    openTrades: [],
    tradeHistory: [],
    lastAutoTradeNotice: null,
  };
}

let db: PersistedDb = {
  accounts: {},
  verifiedDeposits: {},
  referrals: {},
  strictReferralMode: false,
};

const pgPool = process.env.DATABASE_URL
  ? new pg.Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_URL.includes('localhost') ? false : {rejectUnauthorized: false},
    })
  : null;

let pgSaveTimer: ReturnType<typeof setTimeout> | null = null;

async function loadDb(): Promise<void> {
  if (pgPool) {
    try {
      await pgPool.query(
        `CREATE TABLE IF NOT EXISTS vektorai_state (
          id TEXT PRIMARY KEY,
          data JSONB NOT NULL,
          updated_at BIGINT NOT NULL
        )`,
      );
      const result = await pgPool.query<{data: PersistedDb}>(
        'SELECT data FROM vektorai_state WHERE id = $1',
        ['main'],
      );
      if (result.rows.length > 0 && result.rows[0].data) {
        const parsed = result.rows[0].data;
        db = {
          accounts: parsed.accounts || {},
          verifiedDeposits: parsed.verifiedDeposits || {},
          referrals: parsed.referrals || {},
          strictReferralMode: Boolean(parsed.strictReferralMode),
        };
        return;
      }
    } catch (err) {
      console.error('Failed to load state from PostgreSQL:', err);
    }
  }

  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, {recursive: true});
    }
    if (fs.existsSync(STATE_FILE)) {
      const raw = fs.readFileSync(STATE_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as PersistedDb;
      if (parsed && typeof parsed === 'object') {
        db = {
          accounts: parsed.accounts || {},
          verifiedDeposits: parsed.verifiedDeposits || {},
          referrals: parsed.referrals || {},
          strictReferralMode: Boolean(parsed.strictReferralMode),
        };
      }
    }
  } catch (err) {
    console.error('Failed to load state file:', err);
  }
}

function saveDb(): void {
  if (pgPool) {
    if (pgSaveTimer) clearTimeout(pgSaveTimer);
    pgSaveTimer = setTimeout(() => {
      void pgPool
        .query(
          `INSERT INTO vektorai_state (id, data, updated_at)
           VALUES ($1, $2::jsonb, $3)
           ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = EXCLUDED.updated_at`,
          ['main', JSON.stringify(db), Date.now()],
        )
        .catch((err) => {
          console.error('Failed to persist state to PostgreSQL:', err);
        });
    }, 300);
  }

  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, {recursive: true});
    }
    fs.writeFileSync(STATE_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to save state file:', err);
  }
}

function getOrCreateAccount(sessionId: string): AccountState {
  const existing = db.accounts[sessionId];
  const defaults = createDefaultAccount(db.strictReferralMode);
  if (!existing) {
    db.accounts[sessionId] = defaults;
    saveDb();
    return db.accounts[sessionId];
  }
  const merged: AccountState = {
    ...defaults,
    ...existing,
    strictReferralMode: db.strictReferralMode,
    autotrade: {
      ...defaults.autotrade,
      ...(existing.autotrade || {}),
    },
    openTrades: Array.isArray(existing.openTrades) ? existing.openTrades : [],
    tradeHistory: Array.isArray(existing.tradeHistory) ? existing.tradeHistory : [],
  };
  if (!merged.hasDeposit && merged.autotrade.accountMode === 'real') {
    merged.autotrade.accountMode = 'demo';
  }
  db.accounts[sessionId] = merged;
  return merged;
}

// --- Market Simulation & Technical Indicator Engine ---

interface AssetSeed {
  symbol: string;
  category: 'Forex OTC' | 'Crypto' | 'Commodities';
  basePrice: number;
  volatility: number;
  decimals: number;
  payout: number;
}

const ASSET_SEEDS: AssetSeed[] = [
  {symbol: 'EUR/USD OTC', category: 'Forex OTC', basePrice: 1.0846, volatility: 0.00022, decimals: 5, payout: 92},
  {symbol: 'GBP/USD OTC', category: 'Forex OTC', basePrice: 1.2714, volatility: 0.00028, decimals: 5, payout: 90},
  {symbol: 'USD/JPY OTC', category: 'Forex OTC', basePrice: 149.84, volatility: 0.032, decimals: 3, payout: 89},
  {symbol: 'AUD/CAD OTC', category: 'Forex OTC', basePrice: 0.8962, volatility: 0.00021, decimals: 5, payout: 88},
  {symbol: 'BTC/USD', category: 'Crypto', basePrice: 96420.0, volatility: 48.0, decimals: 2, payout: 86},
  {symbol: 'XAU/USD', category: 'Commodities', basePrice: 2645.4, volatility: 0.95, decimals: 2, payout: 87},
];

const CANDLE_INTERVAL_MS = 15_000;
const MAX_CANDLES = 64;

function roundTo(val: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(val * factor) / factor;
}

function calcEMA(values: number[], period: number): number {
  if (values.length === 0) return 0;
  const k = 2 / (period + 1);
  let ema = values[0];
  for (let i = 1; i < values.length; i++) {
    ema = values[i] * k + ema * (1 - k);
  }
  return ema;
}

function calcRSI(values: number[], period = 14): number {
  if (values.length < period + 1) return 50;
  let gains = 0;
  let losses = 0;
  const start = values.length - period;
  for (let i = start; i < values.length; i++) {
    const diff = values[i] - values[i - 1];
    if (diff >= 0) gains += diff;
    else losses += Math.abs(diff);
  }
  const avgGain = gains / period;
  const avgLoss = losses / period;
  if (avgLoss === 0) return 85;
  const rs = avgGain / avgLoss;
  return roundTo(100 - 100 / (1 + rs), 1);
}

interface InternalAssetState {
  seed: AssetSeed;
  candles: CandlePoint[];
  drift: number;
  lastSignalAt: number;
  asset: MarketAsset;
}

function evaluateSignal(
  candles: CandlePoint[],
  seed: AssetSeed,
  prevSignalAt: number,
): {
  ema9: number;
  ema21: number;
  rsi14: number;
  signal: SignalDirection;
  confidence: number;
  recommendedExpirySec: number;
  reasonCode: SignalReasonCode;
  signalUpdatedAt: number;
} {
  const closes = candles.map((c) => c.close);
  const ema9 = roundTo(calcEMA(closes.slice(-24), 9), seed.decimals);
  const ema21 = roundTo(calcEMA(closes.slice(-36), 21), seed.decimals);
  const prevCloses = closes.slice(0, -1);
  const prevEma9 = calcEMA(prevCloses.slice(-24), 9);
  const prevEma21 = calcEMA(prevCloses.slice(-36), 21);
  const rsi14 = calcRSI(closes, 14);

  let signal: SignalDirection = 'NEUTRAL';
  let confidence = 62;
  let reasonCode: SignalReasonCode = 'range_consolidation';
  let recommendedExpirySec = 60;

  const crossedUp = prevEma9 <= prevEma21 && ema9 > ema21;
  const crossedDown = prevEma9 >= prevEma21 && ema9 < ema21;

  if (crossedUp || (ema9 > ema21 && rsi14 >= 44 && rsi14 <= 64)) {
    signal = 'CALL';
    confidence = crossedUp ? 91 : Math.min(89, Math.round(74 + (65 - Math.abs(54 - rsi14)) * 0.25));
    reasonCode = crossedUp ? 'ema_bullish_cross' : 'trend_continuation_up';
    recommendedExpirySec = crossedUp ? 120 : 60;
  } else if (crossedDown || (ema9 < ema21 && rsi14 <= 56 && rsi14 >= 36)) {
    signal = 'PUT';
    confidence = crossedDown ? 90 : Math.min(88, Math.round(74 + (65 - Math.abs(46 - rsi14)) * 0.25));
    reasonCode = crossedDown ? 'ema_bearish_cross' : 'trend_continuation_down';
    recommendedExpirySec = crossedDown ? 120 : 60;
  } else if (rsi14 <= 34) {
    signal = 'CALL';
    confidence = Math.min(93, Math.round(80 + (34 - rsi14) * 0.8));
    reasonCode = 'rsi_oversold_reversal';
    recommendedExpirySec = 180;
  } else if (rsi14 >= 66) {
    signal = 'PUT';
    confidence = Math.min(93, Math.round(80 + (rsi14 - 66) * 0.8));
    reasonCode = 'rsi_overbought_reversal';
    recommendedExpirySec = 180;
  }

  return {
    ema9,
    ema21,
    rsi14,
    signal,
    confidence,
    recommendedExpirySec,
    reasonCode,
    signalUpdatedAt: prevSignalAt,
  };
}

const marketState: InternalAssetState[] = ASSET_SEEDS.map((seed) => {
  const now = Date.now();
  const currentBucket = Math.floor(now / CANDLE_INTERVAL_MS) * CANDLE_INTERVAL_MS;
  const candles: CandlePoint[] = [];
  let price = seed.basePrice;
  let drift = (Math.random() - 0.5) * seed.volatility * 0.6;

  for (let i = MAX_CANDLES - 1; i >= 0; i--) {
    const bucketTime = currentBucket - i * CANDLE_INTERVAL_MS;
    const open = price;
    let high = open;
    let low = open;
    let close = open;
    for (let step = 0; step < 5; step++) {
      if (Math.random() < 0.15) {
        drift = (Math.random() - 0.5) * seed.volatility * 0.85;
      }
      const meanPull = ((seed.basePrice - close) / seed.basePrice) * seed.volatility * 0.3;
      const move = drift + (Math.random() - 0.5) * seed.volatility + meanPull;
      close = roundTo(Math.max(seed.basePrice * 0.85, close + move), seed.decimals);
      if (close > high) high = close;
      if (close < low) low = close;
    }
    candles.push({
      time: bucketTime,
      open: roundTo(open, seed.decimals),
      high: roundTo(high, seed.decimals),
      low: roundTo(low, seed.decimals),
      close,
    });
    price = close;
  }

  const evalRes = evaluateSignal(candles, seed, now);
  const firstOpen = candles[0].open;
  const changePct = roundTo(((price - firstOpen) / firstOpen) * 100, 2);

  return {
    seed,
    candles,
    drift,
    lastSignalAt: now,
    asset: {
      symbol: seed.symbol,
      category: seed.category,
      decimals: seed.decimals,
      payout: seed.payout,
      price,
      prevPrice: price,
      changePct,
      ...evalRes,
      candles,
    },
  };
});

const lastAutoTradeAssetTime: Record<string, number> = {};

function getNextStake(account: AccountState): number {
  const base = account.autotrade.stakeAmount;
  if (account.autotrade.strategy === 'fixed') {
    return base;
  }
  const maxSteps = account.autotrade.strategy === 'recovery_1' ? 1 : 2;
  const steps = Math.min(account.consecutiveLosses, maxSteps);
  return roundTo(base * Math.pow(2.1, steps), 2);
}

function tickMarketAndTrades(): void {
  const now = Date.now();
  const bucketTime = Math.floor(now / CANDLE_INTERVAL_MS) * CANDLE_INTERVAL_MS;

  for (const item of marketState) {
    const {seed, candles} = item;
    const lastCandle = candles[candles.length - 1];
    const prevPrice = lastCandle.close;

    if (Math.random() < 0.14) {
      item.drift = (Math.random() - 0.5) * seed.volatility * 0.9;
    }
    const meanPull = ((seed.basePrice - prevPrice) / seed.basePrice) * seed.volatility * 0.28;
    const stepMove = item.drift + (Math.random() - 0.5) * seed.volatility * 0.85 + meanPull;
    const nextPrice = roundTo(Math.max(seed.basePrice * 0.85, prevPrice + stepMove), seed.decimals);

    if (lastCandle.time === bucketTime) {
      lastCandle.close = nextPrice;
      if (nextPrice > lastCandle.high) lastCandle.high = nextPrice;
      if (nextPrice < lastCandle.low) lastCandle.low = nextPrice;
    } else {
      candles.push({
        time: bucketTime,
        open: prevPrice,
        high: Math.max(prevPrice, nextPrice),
        low: Math.min(prevPrice, nextPrice),
        close: nextPrice,
      });
      if (candles.length > MAX_CANDLES) {
        candles.shift();
      }
    }

    const prevSig = item.asset.signal;
    const evalRes = evaluateSignal(candles, seed, item.lastSignalAt);
    if (evalRes.signal !== prevSig) {
      item.lastSignalAt = now;
      evalRes.signalUpdatedAt = now;
    }

    const firstOpen = candles[0].open;
    item.asset = {
      symbol: seed.symbol,
      category: seed.category,
      decimals: seed.decimals,
      payout: seed.payout,
      price: nextPrice,
      prevPrice,
      changePct: roundTo(((nextPrice - firstOpen) / firstOpen) * 100, 2),
      ...evalRes,
      candles,
    };
  }

  let changed = false;
  for (const [sessionId, account] of Object.entries(db.accounts)) {
    if (account.openTrades.length > 0) {
      const stillOpen: TradeRecord[] = [];
      for (const trade of account.openTrades) {
        if (now >= trade.expiresAt) {
          const marketAsset = marketState.find((m) => m.seed.symbol === trade.symbol)?.asset;
          const exitPrice = marketAsset ? marketAsset.price : trade.entryPrice;
          let status: 'win' | 'loss' | 'refund' = 'loss';
          let profit = -trade.stake;

          if (exitPrice === trade.entryPrice) {
            status = 'refund';
            profit = 0;
          } else if (
            (trade.direction === 'CALL' && exitPrice > trade.entryPrice) ||
            (trade.direction === 'PUT' && exitPrice < trade.entryPrice)
          ) {
            status = 'win';
            profit = roundTo(trade.stake * (trade.payoutPct / 100), 2);
          }

          const settled: TradeRecord = {
            ...trade,
            exitPrice,
            status,
            profit,
          };

          const payoutReturn = trade.stake + profit;
          if (trade.accountMode === 'demo') {
            account.demoBalance = roundTo(account.demoBalance + payoutReturn, 2);
          } else {
            account.realBalance = roundTo(account.realBalance + payoutReturn, 2);
          }

          account.sessionProfit = roundTo(account.sessionProfit + profit, 2);
          if (status === 'loss') {
            account.consecutiveLosses += 1;
          } else if (status === 'win') {
            account.consecutiveLosses = 0;
          }

          account.tradeHistory.unshift(settled);
          if (account.tradeHistory.length > 150) {
            account.tradeHistory = account.tradeHistory.slice(0, 150);
          }
          changed = true;
        } else {
          stillOpen.push(trade);
        }
      }
      account.openTrades = stillOpen;
    }

    if (account.autotrade.enabled && account.email) {
      const mode: AccountMode = account.hasDeposit ? account.autotrade.accountMode : 'demo';
      if (account.autotrade.accountMode !== mode) {
        account.autotrade.accountMode = mode;
        changed = true;
      }

      if (account.consecutiveLosses >= account.autotrade.stopAfterLosses) {
        account.autotrade.enabled = false;
        account.lastAutoTradeNotice = 'stop_loss_hit';
        changed = true;
        continue;
      }

      if (account.currentCycle >= account.autotrade.maxCycles && account.openTrades.length === 0) {
        account.autotrade.enabled = false;
        account.lastAutoTradeNotice = 'cycles_completed';
        changed = true;
        continue;
      }

      if (account.openTrades.length < account.autotrade.maxConcurrent && account.currentCycle < account.autotrade.maxCycles) {
        const candidates = marketState
          .map((m) => m.asset)
          .filter(
            (a) =>
              a.signal !== 'NEUTRAL' &&
              a.confidence >= account.autotrade.minConfidence &&
              account.autotrade.allowedAssets.includes(a.symbol),
          )
          .sort((a, b) => b.confidence - a.confidence);

        for (const candidate of candidates) {
          if (account.openTrades.length >= account.autotrade.maxConcurrent) break;
          if (account.currentCycle >= account.autotrade.maxCycles) break;

          if (mode === 'real' && account.tokens < 1) {
            account.autotrade.enabled = false;
            account.lastAutoTradeNotice = 'no_tokens';
            changed = true;
            break;
          }

          const alreadyOpenOnPair = account.openTrades.some((t) => t.symbol === candidate.symbol);
          const cooldownKey = `${sessionId}:${candidate.symbol}`;
          const lastAt = lastAutoTradeAssetTime[cooldownKey] || 0;
          if (alreadyOpenOnPair || now - lastAt < 12_000) continue;

          const stake = getNextStake(account);
          const availableBalance = mode === 'demo' ? account.demoBalance : account.realBalance;
          if (stake <= 0 || availableBalance < stake) {
            account.autotrade.enabled = false;
            account.lastAutoTradeNotice = 'insufficient_balance';
            changed = true;
            break;
          }

          const expirySec =
            account.autotrade.expirationSec === 0
              ? candidate.recommendedExpirySec
              : account.autotrade.expirationSec;

          if (mode === 'demo') {
            account.demoBalance = roundTo(account.demoBalance - stake, 2);
          } else {
            account.realBalance = roundTo(account.realBalance - stake, 2);
            account.tokens = Math.max(0, account.tokens - 1);
          }

          account.currentCycle += 1;

          const newTrade: TradeRecord = {
            id: `tr_${now}_${Math.random().toString(36).slice(2, 7)}`,
            cycle: account.currentCycle,
            symbol: candidate.symbol,
            direction: candidate.signal as 'CALL' | 'PUT',
            accountMode: mode,
            source: 'auto',
            stake,
            payoutPct: candidate.payout,
            entryPrice: candidate.price,
            exitPrice: null,
            openedAt: now,
            expiresAt: now + expirySec * 1000,
            status: 'open',
            profit: 0,
          };

          account.openTrades.push(newTrade);
          account.lastAutoTradeNotice = null;
          lastAutoTradeAssetTime[cooldownKey] = now;
          changed = true;
        }
      }
    }
  }

  if (changed) {
    saveDb();
  }
}

setInterval(tickMarketAndTrades, 1000);

function getSessionId(req: express.Request): string {
  const header = req.headers['x-session-id'];
  if (typeof header === 'string' && /^[a-zA-Z0-9_-]{6,64}$/.test(header)) {
    return header;
  }
  return 'default_workspace';
}

function isSuspiciousFakeEmail(email: string): boolean {
  const lower = email.toLowerCase();
  return (
    lower.startsWith('fake@') ||
    lower.startsWith('nonref@') ||
    lower.startsWith('noref@') ||
    lower.endsWith('@fake.com') ||
    lower.endsWith('@invalid.com')
  );
}

async function startServer(): Promise<void> {
  await loadDb();
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({status: 'ok'});
  });

  app.get('/api/snapshot', (req, res) => {
    const sessionId = getSessionId(req);
    const account = getOrCreateAccount(sessionId);
    res.json({
      serverTime: Date.now(),
      assets: marketState.map((m) => m.asset),
      account,
    });
  });

  // Login/Register using Pocket Option Email + Password (never saves plaintext password to disk)
  app.post('/api/account/register', async (req, res) => {
    const sessionId = getSessionId(req);
    const account = getOrCreateAccount(sessionId);
    const body = req.body as {
      email?: string;
      password?: string;
      riskConfirmed?: boolean;
      referralLinkVisited?: boolean;
    };

    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({error: 'INVALID_EMAIL'});
      return;
    }
    if (!password || password.length < 6) {
      res.status(401).json({error: 'PO_AUTH_FAILED'});
      return;
    }
    if (!body.riskConfirmed) {
      res.status(400).json({error: 'REFERRAL_REQUIRED'});
      return;
    }

    const referralRecord = db.referrals[email];

    // If explicitly marked non-referral or obvious fake email -> reject with Pocket Option auth error
    if (isSuspiciousFakeEmail(email) || (referralRecord && !referralRecord.isReferral)) {
      res.status(401).json({error: 'PO_AUTH_FAILED'});
      return;
    }

    // If strict affiliate postback mode is enabled, require verified postback record
    if (db.strictReferralMode && !referralRecord) {
      res.status(401).json({error: 'PO_AUTH_FAILED'});
      return;
    }

    // If user neither clicked referral link nor has a postback record -> reject
    if (!body.referralLinkVisited && !referralRecord) {
      res.status(401).json({error: 'PO_AUTH_FAILED'});
      return;
    }

    const uid = referralRecord?.traderUid || String(Math.floor(10000000 + Math.random() * 89999999));
    const depositAmount = referralRecord?.depositAmount || db.verifiedDeposits[uid] || 0;

    account.email = email;
    account.traderUid = uid;
    account.referralConfirmed = true;
    account.referralVerifiedByPostback = Boolean(referralRecord);
    account.registeredAt = Date.now();
    account.hasDeposit = depositAmount > 0;
    account.depositAmount = depositAmount;
    if (depositAmount > 0) {
      account.realBalance = depositAmount;
      account.tokens = Math.max(account.tokens, Math.round(depositAmount * 10));
    }
    account.autotrade.accountMode = 'demo';

    saveDb();
    res.json({account});
  });

  app.post('/api/account/strict-mode', (req, res) => {
    const sessionId = getSessionId(req);
    const body = req.body as {enabled?: boolean};
    db.strictReferralMode = Boolean(body.enabled);
    const account = getOrCreateAccount(sessionId);
    account.strictReferralMode = db.strictReferralMode;
    saveDb();
    res.json({account});
  });

  app.post('/api/account/sync-balance', (req, res) => {
    const sessionId = getSessionId(req);
    const account = getOrCreateAccount(sessionId);
    const body = req.body as {demoBalance?: number; realBalance?: number; ssid?: string};
    if (typeof body.demoBalance === 'number' && Number.isFinite(body.demoBalance) && body.demoBalance >= 0) {
      account.demoBalance = roundTo(body.demoBalance, 2);
    }
    if (account.hasDeposit && typeof body.realBalance === 'number' && Number.isFinite(body.realBalance) && body.realBalance >= 0) {
      account.realBalance = roundTo(body.realBalance, 2);
    }
    if (typeof body.ssid === 'string') {
      account.autotrade.ssid = body.ssid.trim().slice(0, 256);
    }
    saveDb();
    res.json({account});
  });

  app.post('/api/account/check-deposit', (req, res) => {
    const sessionId = getSessionId(req);
    const account = getOrCreateAccount(sessionId);
    if (!account.email && !account.traderUid) {
      res.status(400).json({error: 'REGISTRATION_REQUIRED'});
      return;
    }

    const refByEmail = account.email ? db.referrals[account.email] : undefined;
    const verifiedAmount = Math.max(
      refByEmail?.depositAmount || 0,
      account.traderUid ? db.verifiedDeposits[account.traderUid] || 0 : 0,
    );
    if (verifiedAmount > 0 && !account.hasDeposit) {
      account.hasDeposit = true;
      account.depositAmount = verifiedAmount;
      if (account.realBalance === 0) {
        account.realBalance = verifiedAmount;
      }
      account.tokens += Math.round(verifiedAmount * 10);
      saveDb();
    }

    res.json({
      hasDeposit: account.hasDeposit,
      depositAmount: account.depositAmount,
      account,
    });
  });

  // Pocket Option Affiliate Postback Webhook:
  // Supports ?event=reg&email=...&trader_id=... AND ?event=ftd&email=...&trader_id=...&sumdep=...
  app.get('/api/postback/pocketoption', (req, res) => {
    const event = typeof req.query.event === 'string' ? req.query.event.toLowerCase() : '';
    const email = typeof req.query.email === 'string' ? req.query.email.trim().toLowerCase() : '';
    const uid = typeof req.query.trader_id === 'string' ? req.query.trader_id.trim() : '';
    const sumdep = Number(req.query.sumdep || req.query.amount || 0);

    if (!email && !/^\d{5,12}$/.test(uid)) {
      res.status(400).json({error: 'INVALID_POSTBACK'});
      return;
    }

    const effectiveUid = uid || String(Math.floor(10000000 + Math.random() * 89999999));

    if (email) {
      const existing = db.referrals[email];
      db.referrals[email] = {
        email,
        traderUid: existing?.traderUid || effectiveUid,
        registeredAt: existing?.registeredAt || Date.now(),
        depositAmount: existing?.depositAmount || 0,
        isReferral: true,
      };
    }

    if ((event === 'ftd' || event === 'redeposit' || sumdep > 0) && Number.isFinite(sumdep) && sumdep > 0) {
      db.verifiedDeposits[effectiveUid] = roundTo((db.verifiedDeposits[effectiveUid] || 0) + sumdep, 2);
      if (email && db.referrals[email]) {
        db.referrals[email].depositAmount = roundTo(db.referrals[email].depositAmount + sumdep, 2);
      }
      for (const acc of Object.values(db.accounts)) {
        if ((email && acc.email === email) || (uid && acc.traderUid === uid)) {
          acc.referralVerifiedByPostback = true;
          acc.hasDeposit = true;
          acc.depositAmount = roundTo(acc.depositAmount + sumdep, 2);
          acc.realBalance = roundTo(acc.realBalance + sumdep, 2);
          acc.tokens += Math.round(sumdep * 10);
        }
      }
    }

    saveDb();
    res.json({ok: true, email, traderUid: effectiveUid, depositAmount: sumdep});
  });

  // External Local Pocket Option Worker Sync API (Playwright / WebSocket bridge)
  app.post('/api/worker/sync', (req, res) => {
    const expectedSecret = process.env.WORKER_SECRET;
    if (expectedSecret) {
      const provided = req.headers['x-worker-secret'];
      if (provided !== expectedSecret) {
        res.status(401).json({error: 'UNAUTHORIZED_WORKER'});
        return;
      }
    }
    const body = req.body as {
      email?: string;
      traderUid?: string;
      demoBalance?: number;
      realBalance?: number;
      depositAmount?: number;
      trades?: TradeRecord[];
    };
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const uid = typeof body.traderUid === 'string' ? body.traderUid.trim() : '';

    let matched = 0;
    for (const acc of Object.values(db.accounts)) {
      if ((email && acc.email === email) || (uid && acc.traderUid === uid)) {
        if (typeof body.demoBalance === 'number' && Number.isFinite(body.demoBalance)) {
          acc.demoBalance = roundTo(body.demoBalance, 2);
        }
        if (typeof body.realBalance === 'number' && Number.isFinite(body.realBalance)) {
          acc.realBalance = roundTo(body.realBalance, 2);
          if (body.realBalance > 0) acc.hasDeposit = true;
        }
        if (typeof body.depositAmount === 'number' && body.depositAmount > 0) {
          acc.hasDeposit = true;
          acc.depositAmount = roundTo(body.depositAmount, 2);
        }
        if (Array.isArray(body.trades) && body.trades.length > 0) {
          const existingIds = new Set(acc.tradeHistory.map((t) => t.id));
          const incoming = body.trades.filter((t) => !existingIds.has(t.id));
          acc.tradeHistory = [...incoming, ...acc.tradeHistory].slice(0, 150);
        }
        matched++;
      }
    }
    if (matched > 0) saveDb();
    res.json({ok: true, updatedAccounts: matched});
  });

  app.post('/api/account/simulate-deposit', (req, res) => {
    const sessionId = getSessionId(req);
    const account = getOrCreateAccount(sessionId);
    if (!account.email && !account.traderUid) {
      res.status(400).json({error: 'REGISTRATION_REQUIRED'});
      return;
    }
    const body = req.body as {amount?: number; resetToNoDeposit?: boolean};
    const uid = account.traderUid || '00000000';
    if (body.resetToNoDeposit) {
      delete db.verifiedDeposits[uid];
      if (account.email && db.referrals[account.email]) {
        db.referrals[account.email].depositAmount = 0;
      }
      account.hasDeposit = false;
      account.depositAmount = 0;
      account.realBalance = 0;
      account.autotrade.accountMode = 'demo';
      saveDb();
      res.json({account});
      return;
    }

    const amount = Math.max(10, Math.min(50000, Number(body.amount) || 250));
    db.verifiedDeposits[uid] = amount;
    if (account.email) {
      db.referrals[account.email] = {
        email: account.email,
        traderUid: uid,
        registeredAt: account.registeredAt || Date.now(),
        depositAmount: amount,
        isReferral: true,
      };
    }
    account.referralVerifiedByPostback = true;
    account.hasDeposit = true;
    account.depositAmount = amount;
    account.realBalance = amount;
    account.tokens += Math.round(amount * 10);
    saveDb();
    res.json({account});
  });

  app.post('/api/tokens/purchase', (req, res) => {
    const sessionId = getSessionId(req);
    const account = getOrCreateAccount(sessionId);
    const body = req.body as {pack?: number};
    const pack = Number(body.pack);
    if (![100, 200, 400, 1000].includes(pack)) {
      res.status(400).json({error: 'INVALID_TOKEN_PACK'});
      return;
    }
    account.tokens += pack;
    saveDb();
    res.json({account});
  });

  app.post('/api/account/reset-demo', (req, res) => {
    const sessionId = getSessionId(req);
    const account = getOrCreateAccount(sessionId);
    account.demoBalance = 10000;
    account.lastAutoTradeNotice = null;
    saveDb();
    res.json({account});
  });

  app.post('/api/account/disconnect', (req, res) => {
    const sessionId = getSessionId(req);
    db.accounts[sessionId] = createDefaultAccount(db.strictReferralMode);
    saveDb();
    res.json({account: db.accounts[sessionId]});
  });

  app.post('/api/autotrade/config', (req, res) => {
    const sessionId = getSessionId(req);
    const account = getOrCreateAccount(sessionId);
    const patch = req.body as Partial<AutoTradeConfig> & {resetSession?: boolean};

    if (!account.email && patch.enabled) {
      res.status(403).json({error: 'REGISTRATION_REQUIRED'});
      return;
    }

    if (patch.accountMode === 'real' && !account.hasDeposit) {
      res.status(403).json({error: 'DEPOSIT_REQUIRED_FOR_REAL'});
      return;
    }

    const effectiveMode =
      patch.accountMode === 'real' && account.hasDeposit
        ? 'real'
        : patch.accountMode === 'demo'
          ? 'demo'
          : account.autotrade.accountMode;

    if (patch.enabled && effectiveMode === 'real' && account.tokens < 1) {
      res.status(403).json({error: 'NO_TOKENS_FOR_REAL'});
      return;
    }

    if (patch.resetSession || (patch.enabled && !account.autotrade.enabled)) {
      account.currentCycle = 0;
      account.consecutiveLosses = 0;
      account.sessionProfit = 0;
    }

    const preset: StrategyPreset =
      patch.strategyPreset === 'balanced' || patch.strategyPreset === 'conservative' || patch.strategyPreset === 'custom'
        ? patch.strategyPreset
        : account.autotrade.strategyPreset;

    const nextConfig: AutoTradeConfig = {
      ...account.autotrade,
      enabled: typeof patch.enabled === 'boolean' ? patch.enabled : account.autotrade.enabled,
      accountMode: effectiveMode,
      stakeAmount:
        typeof patch.stakeAmount === 'number' && Number.isFinite(patch.stakeAmount)
          ? Math.max(1, Math.min(5000, roundTo(patch.stakeAmount, 2)))
          : account.autotrade.stakeAmount,
      expirationSec:
        typeof patch.expirationSec === 'number' && [0, 15, 60, 180, 300, 900].includes(patch.expirationSec)
          ? patch.expirationSec
          : account.autotrade.expirationSec,
      minConfidence:
        typeof patch.minConfidence === 'number'
          ? Math.max(65, Math.min(95, Math.round(patch.minConfidence)))
          : account.autotrade.minConfidence,
      strategyPreset: preset,
      strategy:
        patch.strategy === 'fixed' || patch.strategy === 'recovery_1' || patch.strategy === 'recovery_2'
          ? patch.strategy
          : account.autotrade.strategy,
      stopAfterLosses:
        typeof patch.stopAfterLosses === 'number'
          ? Math.max(2, Math.min(10, Math.round(patch.stopAfterLosses)))
          : account.autotrade.stopAfterLosses,
      maxCycles:
        typeof patch.maxCycles === 'number'
          ? Math.max(1, Math.min(30, Math.round(patch.maxCycles)))
          : account.autotrade.maxCycles,
      dailyStopLoss:
        typeof patch.dailyStopLoss === 'number' && Number.isFinite(patch.dailyStopLoss)
          ? Math.max(10, Math.min(10000, Math.round(patch.dailyStopLoss)))
          : account.autotrade.dailyStopLoss,
      dailyTakeProfit:
        typeof patch.dailyTakeProfit === 'number' && Number.isFinite(patch.dailyTakeProfit)
          ? Math.max(10, Math.min(50000, Math.round(patch.dailyTakeProfit)))
          : account.autotrade.dailyTakeProfit,
      maxConcurrent:
        typeof patch.maxConcurrent === 'number'
          ? Math.max(1, Math.min(5, Math.round(patch.maxConcurrent)))
          : account.autotrade.maxConcurrent,
      allowedAssets: Array.isArray(patch.allowedAssets)
        ? patch.allowedAssets.filter((s) => DEFAULT_ALLOWED_ASSETS.includes(s))
        : account.autotrade.allowedAssets,
      ssid: typeof patch.ssid === 'string' ? patch.ssid.trim().slice(0, 256) : account.autotrade.ssid,
    };

    if (nextConfig.allowedAssets.length === 0) {
      nextConfig.allowedAssets = [...DEFAULT_ALLOWED_ASSETS];
    }

    account.autotrade = nextConfig;
    account.lastAutoTradeNotice = null;
    saveDb();
    res.json({account});
  });

  app.post('/api/trades/execute', (req, res) => {
    const sessionId = getSessionId(req);
    const account = getOrCreateAccount(sessionId);
    const body = req.body as {
      symbol?: string;
      direction?: 'CALL' | 'PUT';
      stake?: number;
      expirationSec?: number;
      accountMode?: AccountMode;
    };

    if (!account.email) {
      res.status(403).json({error: 'REGISTRATION_REQUIRED'});
      return;
    }

    const mode: AccountMode = body.accountMode === 'real' ? 'real' : 'demo';
    if (mode === 'real' && !account.hasDeposit) {
      res.status(403).json({error: 'DEPOSIT_REQUIRED_FOR_REAL'});
      return;
    }

    const marketAsset = marketState.find((m) => m.seed.symbol === body.symbol)?.asset;
    if (!marketAsset) {
      res.status(400).json({error: 'INVALID_ASSET'});
      return;
    }

    const direction = body.direction === 'PUT' ? 'PUT' : body.direction === 'CALL' ? 'CALL' : null;
    if (!direction) {
      res.status(400).json({error: 'INVALID_DIRECTION'});
      return;
    }

    const stake = Math.max(1, Math.min(5000, roundTo(Number(body.stake) || account.autotrade.stakeAmount, 2)));
    const expirySec = [15, 60, 120, 180, 300].includes(Number(body.expirationSec))
      ? Number(body.expirationSec)
      : 60;

    const available = mode === 'demo' ? account.demoBalance : account.realBalance;
    if (available < stake) {
      res.status(400).json({error: 'INSUFFICIENT_BALANCE'});
      return;
    }

    if (mode === 'demo') {
      account.demoBalance = roundTo(account.demoBalance - stake, 2);
    } else {
      account.realBalance = roundTo(account.realBalance - stake, 2);
    }

    const now = Date.now();
    account.currentCycle += 1;
    const trade: TradeRecord = {
      id: `tr_${now}_${Math.random().toString(36).slice(2, 7)}`,
      cycle: account.currentCycle,
      symbol: marketAsset.symbol,
      direction,
      accountMode: mode,
      source: 'manual',
      stake,
      payoutPct: marketAsset.payout,
      entryPrice: marketAsset.price,
      exitPrice: null,
      openedAt: now,
      expiresAt: now + expirySec * 1000,
      status: 'open',
      profit: 0,
    };

    account.openTrades.push(trade);
    saveDb();
    res.json({trade, account});
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`VektorDesk server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup failed:', err);
  process.exit(1);
});
