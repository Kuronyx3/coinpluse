'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { COINS, COIN_MAP } from '@/data/coins';
import { getMarketEngine } from '@/lib/market-engine';
import { useStore } from '@/store/useStore';
import { formatKrw, formatPercent, formatVolume } from '@/lib/format';
import { Ticker } from '@/types';

export default function MarketOverview() {
  const { setTickers, setSelectedCoinId } = useStore();
  const [localTickers, setLocalTickers] = useState<Ticker[]>([]);
  const [sortBy, setSortBy] = useState<'volume' | 'change' | 'name'>('volume');

  useEffect(() => {
    const engine = getMarketEngine();

    const update = () => {
      const tickers = engine.getAllTickers();
      setLocalTickers([...tickers]);
      setTickers(tickers);
    };

    update();
    const interval = setInterval(() => {
      engine.tick();
      update();
    }, 1500);

    return () => clearInterval(interval);
  }, [setTickers]);

  const sorted = [...localTickers].sort((a, b) => {
    if (sortBy === 'volume') return b.volumeKrw24h - a.volumeKrw24h;
    if (sortBy === 'change') return Math.abs(b.changePercent24h) - Math.abs(a.changePercent24h);
    const coinA = COIN_MAP.get(a.coinId);
    const coinB = COIN_MAP.get(b.coinId);
    return (coinA?.nameKo || '').localeCompare(coinB?.nameKo || '');
  });

  return (
    <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)]">
      {/* 헤더 */}
      <div className="flex items-center justify-between p-4 border-b border-[var(--color-border)]">
        <h2 className="text-lg font-bold">실시간 시세</h2>
        <div className="flex gap-1">
          {[
            { key: 'volume' as const, label: '거래량' },
            { key: 'change' as const, label: '변동률' },
            { key: 'name' as const, label: '이름' },
          ].map((s) => (
            <button
              key={s.key}
              onClick={() => setSortBy(s.key)}
              className={`px-3 py-1 text-xs rounded-md transition-colors ${
                sortBy === s.key
                  ? 'bg-[var(--color-accent)] text-black'
                  : 'text-[var(--color-muted)] hover:bg-[var(--color-surface-hover)]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* 테이블 헤더 */}
      <div className="grid grid-cols-[2fr_1.5fr_1fr_1fr] md:grid-cols-[2fr_1.5fr_1fr_1fr_1fr] gap-2 px-4 py-2 text-xs text-[var(--color-muted)] border-b border-[var(--color-border)]">
        <span>코인</span>
        <span className="text-right">현재가</span>
        <span className="text-right">변동률</span>
        <span className="text-right hidden md:block">거래량(24h)</span>
        <span className="text-right">거래대금</span>
      </div>

      {/* 코인 목록 */}
      <div className="divide-y divide-[var(--color-border)]">
        {sorted.map((ticker) => {
          const coin = COIN_MAP.get(ticker.coinId);
          if (!coin) return null;
          const isUp = ticker.changePercent24h >= 0;

          return (
            <Link
              key={ticker.coinId}
              href="/trade"
              onClick={() => setSelectedCoinId(ticker.coinId)}
              className="grid grid-cols-[2fr_1.5fr_1fr_1fr] md:grid-cols-[2fr_1.5fr_1fr_1fr_1fr] gap-2 px-4 py-3 hover:bg-[var(--color-surface-hover)] transition-colors cursor-pointer"
            >
              {/* 코인 정보 */}
              <div className="flex items-center gap-3">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                  style={{ backgroundColor: coin.color + '20', color: coin.color }}
                >
                  {coin.icon}
                </div>
                <div>
                  <div className="font-medium text-sm">{coin.nameKo}</div>
                  <div className="text-xs text-[var(--color-muted)]">{coin.symbol}/KRW</div>
                </div>
              </div>

              {/* 현재가 */}
              <div className={`text-right font-mono text-sm font-medium ${isUp ? 'ticker-up' : 'ticker-down'}`}>
                {formatKrw(ticker.price)}
              </div>

              {/* 변동률 */}
              <div className={`text-right text-sm font-medium ${isUp ? 'ticker-up' : 'ticker-down'}`}>
                <span className={`inline-block px-1.5 py-0.5 rounded text-xs ${isUp ? 'bg-[var(--color-up-bg)]' : 'bg-[var(--color-down-bg)]'}`}>
                  {formatPercent(ticker.changePercent24h)}
                </span>
              </div>

              {/* 거래량 */}
              <div className="text-right text-sm text-[var(--color-muted)] hidden md:block font-mono">
                {ticker.volume24h.toFixed(2)}
              </div>

              {/* 거래대금 */}
              <div className="text-right text-sm text-[var(--color-muted)]">
                {formatVolume(ticker.volumeKrw24h)}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
