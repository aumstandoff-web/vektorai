import {useMemo, useState} from 'react';
import type {MarketAsset, TradeRecord} from '../types.ts';

interface PriceChartProps {
  asset: MarketAsset;
  openTrades: TradeRecord[];
  mode: 'candle' | 'line';
  entryLabel: string;
}

function calcEMASeries(closes: number[], period: number): number[] {
  if (closes.length === 0) return [];
  const k = 2 / (period + 1);
  const res: number[] = [closes[0]];
  for (let i = 1; i < closes.length; i++) {
    res.push(closes[i] * k + res[i - 1] * (1 - k));
  }
  return res;
}

export function PriceChart({asset, openTrades, mode, entryLabel}: PriceChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const width = 760;
  const height = 290;
  const padLeft = 14;
  const padRight = 76;
  const padTop = 18;
  const padBottom = 26;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const {candles, ema9Series, ema21Series, minPrice, maxPrice} = useMemo(() => {
    const list = asset.candles.slice(-48);
    const closes = list.map((c) => c.close);
    const e9 = calcEMASeries(closes, 9);
    const e21 = calcEMASeries(closes, 21);

    let lo = Infinity;
    let hi = -Infinity;
    for (const c of list) {
      if (c.low < lo) lo = c.low;
      if (c.high > hi) hi = c.high;
    }
    for (const t of openTrades) {
      if (t.symbol === asset.symbol) {
        if (t.entryPrice < lo) lo = t.entryPrice;
        if (t.entryPrice > hi) hi = t.entryPrice;
      }
    }
    const span = Math.max(hi - lo, asset.price * 0.0004);
    return {
      candles: list,
      ema9Series: e9,
      ema21Series: e21,
      minPrice: lo - span * 0.14,
      maxPrice: hi + span * 0.14,
    };
  }, [asset.candles, asset.price, asset.symbol, openTrades]);

  const toY = (price: number): number => {
    const ratio = (price - minPrice) / (maxPrice - minPrice || 1);
    return padTop + plotH - ratio * plotH;
  };

  const stepX = candles.length > 1 ? plotW / candles.length : plotW;
  const candleW = Math.max(4, Math.min(10, stepX * 0.62));

  const gridTicks = [0, 0.25, 0.5, 0.75, 1].map((r) => {
    const val = maxPrice - r * (maxPrice - minPrice);
    return {
      y: padTop + r * plotH,
      label: val.toFixed(asset.decimals),
    };
  });

  const linePath = candles
    .map((c, idx) => {
      const x = padLeft + idx * stepX + stepX / 2;
      const y = toY(c.close);
      return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const areaPath =
    candles.length > 0
      ? `${linePath} L${(padLeft + (candles.length - 1) * stepX + stepX / 2).toFixed(1)},${(padTop + plotH).toFixed(1)} L${(padLeft + stepX / 2).toFixed(1)},${(padTop + plotH).toFixed(1)} Z`
      : '';

  const ema9Path = ema9Series
    .map((v, idx) => {
      const x = padLeft + idx * stepX + stepX / 2;
      return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${toY(v).toFixed(1)}`;
    })
    .join(' ');

  const ema21Path = ema21Series
    .map((v, idx) => {
      const x = padLeft + idx * stepX + stepX / 2;
      return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${toY(v).toFixed(1)}`;
    })
    .join(' ');

  const currentY = toY(asset.price);
  const isUp = asset.price >= asset.prevPrice;
  const activeCandle = hoverIdx !== null && candles[hoverIdx] ? candles[hoverIdx] : candles[candles.length - 1];
  const pairTrades = openTrades.filter((t) => t.symbol === asset.symbol);

  return (
    <div className="relative w-full select-none">
      {activeCandle && (
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <div className="flex flex-wrap items-center gap-3 font-mono-tabular">
            <span>O {activeCandle.open.toFixed(asset.decimals)}</span>
            <span>H {activeCandle.high.toFixed(asset.decimals)}</span>
            <span>L {activeCandle.low.toFixed(asset.decimals)}</span>
            <span className="text-slate-200">C {activeCandle.close.toFixed(asset.decimals)}</span>
          </div>
          <div className="flex items-center gap-4 text-[11px] font-mono-tabular">
            <span className="text-sky-400">EMA 9: {asset.ema9.toFixed(asset.decimals)}</span>
            <span className="text-amber-400">EMA 21: {asset.ema21.toFixed(asset.decimals)}</span>
          </div>
        </div>
      )}

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-[260px] w-full overflow-visible sm:h-[290px]"
        onMouseLeave={() => setHoverIdx(null)}
      >
        <defs>
          <linearGradient id="vdPriceArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Horizontal grid lines */}
        {gridTicks.map((tick, idx) => (
          <g key={idx}>
            <line
              x1={padLeft}
              y1={tick.y}
              x2={width - padRight}
              y2={tick.y}
              stroke="#1E293B"
              strokeWidth="1"
            />
            <text
              x={width - padRight + 8}
              y={tick.y + 4}
              fill="#64748B"
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
            >
              {tick.label}
            </text>
          </g>
        ))}

        {/* EMA overlays */}
        <path d={ema21Path} fill="none" stroke="#F59E0B" strokeWidth="1.3" strokeOpacity="0.75" />
        <path d={ema9Path} fill="none" stroke="#38BDF8" strokeWidth="1.4" strokeOpacity="0.85" />

        {/* Price candles or line */}
        {mode === 'line' ? (
          <>
            <path d={areaPath} fill="url(#vdPriceArea)" />
            <path d={linePath} fill="none" stroke="#60A5FA" strokeWidth="2" />
          </>
        ) : (
          candles.map((c, idx) => {
            const xCenter = padLeft + idx * stepX + stepX / 2;
            const yOpen = toY(c.open);
            const yClose = toY(c.close);
            const yHigh = toY(c.high);
            const yLow = toY(c.low);
            const bullish = c.close >= c.open;
            const color = bullish ? '#10B981' : '#EF4444';
            const bodyTop = Math.min(yOpen, yClose);
            const bodyH = Math.max(1.5, Math.abs(yClose - yOpen));
            return (
              <g key={c.time}>
                <line x1={xCenter} y1={yHigh} x2={xCenter} y2={yLow} stroke={color} strokeWidth="1.2" />
                <rect
                  x={xCenter - candleW / 2}
                  y={bodyTop}
                  width={candleW}
                  height={bodyH}
                  rx="1"
                  fill={color}
                />
              </g>
            );
          })
        )}

        {/* Open trade entry markers */}
        {pairTrades.map((trade) => {
          const y = toY(trade.entryPrice);
          const color = trade.direction === 'CALL' ? '#10B981' : '#EF4444';
          return (
            <g key={trade.id}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke={color}
                strokeWidth="1.2"
                strokeDasharray="4 3"
              />
              <rect x={padLeft + 4} y={y - 16} width="96" height="14" rx="3" fill="#0F172A" stroke={color} strokeWidth="0.8" />
              <text
                x={padLeft + 9}
                y={y - 6}
                fill={color}
                fontSize="9"
                fontFamily="JetBrains Mono, monospace"
              >
                {entryLabel} {trade.direction}
              </text>
            </g>
          );
        })}

        {/* Current price marker */}
        <line
          x1={padLeft}
          y1={currentY}
          x2={width - padRight}
          y2={currentY}
          stroke={isUp ? '#10B981' : '#EF4444'}
          strokeWidth="1"
          strokeDasharray="2 2"
        />
        <rect
          x={width - padRight + 2}
          y={currentY - 9}
          width={padRight - 4}
          height="18"
          rx="3"
          fill={isUp ? '#10B981' : '#EF4444'}
        />
        <text
          x={width - padRight + 7}
          y={currentY + 3.5}
          fill="#06120D"
          fontSize="10"
          fontWeight="600"
          fontFamily="JetBrains Mono, monospace"
        >
          {asset.price.toFixed(asset.decimals)}
        </text>

        {/* Hover targets */}
        {candles.map((c, idx) => {
          const x = padLeft + idx * stepX;
          return (
            <rect
              key={`hit_${c.time}`}
              x={x}
              y={padTop}
              width={stepX}
              height={plotH}
              fill="transparent"
              onMouseEnter={() => setHoverIdx(idx)}
            />
          );
        })}

        {/* Hover crosshair */}
        {hoverIdx !== null && candles[hoverIdx] && (
          <line
            x1={padLeft + hoverIdx * stepX + stepX / 2}
            y1={padTop}
            x2={padLeft + hoverIdx * stepX + stepX / 2}
            y2={padTop + plotH}
            stroke="#475569"
            strokeWidth="1"
            strokeDasharray="3 3"
            pointerEvents="none"
          />
        )}

        {/* Time labels */}
        {candles
          .filter((_, idx) => idx % 10 === 0 || idx === candles.length - 1)
          .map((c) => {
            const origIdx = candles.indexOf(c);
            const x = padLeft + origIdx * stepX + stepX / 2;
            const d = new Date(c.time);
            const hh = String(d.getHours()).padStart(2, '0');
            const mm = String(d.getMinutes()).padStart(2, '0');
            const ss = String(d.getSeconds()).padStart(2, '0');
            return (
              <text
                key={`t_${c.time}`}
                x={x}
                y={height - 6}
                textAnchor="middle"
                fill="#64748B"
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
              >
                {`${hh}:${mm}:${ss}`}
              </text>
            );
          })}
      </svg>
    </div>
  );
}
