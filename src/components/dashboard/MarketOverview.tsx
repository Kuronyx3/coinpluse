'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { COINS, COIN_MAP } from '@/data/coins';
import { getMarketEngine } from '@/lib/market-engine';
import { useStore } from '@/store/useStore';
import { formatKrw, formatVolume } from '@/lib/format';
import { Ticker } from '@/types';
import SparkLine from './SparkLine';

export default function MarketOverview() {
  const { setTickers, setSelectedCoinId } = useStore();
  const [localTickers, setLocalTickers] = useState<Ticker[]>([]);
  const [sparkData, setSparkData] = useState<Map<string, number[]>>(new Map());
  const [sortBy, setSortBy] = useState<'volume' | 'change' | 'name'>('volume');
  const [flashMap, setFlashMap] = useState<Map<string, 'up' | 'down'>>(new Map());
  const [prevPrices, setPrevPrices] = useState<Map<string, number>>(new Map());

  useEffect(() => {
    const engine = getMarketEngine();
    let prevPricesLocal = new Map<string, number>();

    const update = () => {
      const tickers = engine.getAllTickers();

      // 가격 변동 플래시
      const newFlash = new Map<string, 'up' | 'down'>();
      tickers.forEach((t) => {
        const prev = prevPricesLocal.get(t.coinId);
        if (prev !== undefined && prev !== t.price) {
          newFlash.set(t.coinId, t.price > prev ? 'up' : 'down');
        }
      });
      if (newFlash.size > 0) {
        setFlashMap(newFlash);
        setTimeout(() => setFlashMap(new Map()), 600);
      }

      prevPricesLocal = new Map<string, number>();
      tickers.forEach((t) => prevPricesLocal.set(t.coinId, t.price));

      // 스파크라인 데이터
      const newSparkData = new Map<string, number[]>();
      COINS.forEach((coin) => {
        const candles = engine.getCandles(coin.id);
        newSparkData.set(coin.id, candles.slice(-30).map((c) => c.close));
      });
      setSparkData(newSparkData);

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
    <div className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] overflow-hidden">
      {/* 헤더 */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--color-border)]">
        <div>
          <h2 className="text-xl font-bold">실시간 시세</h2>
          <p className="text-xs text-[var(--color-muted)] mt-0.5">{COINS.length}개 코인 실시간 업데이트</p>
        </div>
        <div className="flex gap-1 bg-[var(--color-background)] rounded-lg p-1">
          {[
            { key: 'volume' as const, label: '거래량순' },
            { key: 'change' as const, label: '변동률순' },
            { key: 'name' as const, label: '이름순' },
          ].map((s) => (
            <button
              key={s.key}
              onClick={() => setSortBy(s.key)}
              className={`px-3 py-1.5 text-xs rounded-md transition-all font-medium ${
                sortBy === s.key
                  ? 'bg-[var(--color-accent)] text-black shadow-sm'
                  : 'text-[var(--color-muted)] hover:text-[var(--color-foreground)]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* 테이블 헤더 */}
      <div className="grid grid-cols-[2.2fr_1.3fr_0.8fr_120px_1fr_1fr] gap-3 px-6 py-2.5 text-[11px] text-[var(--color-muted)] border-b border-[var(--color-border)] uppercase tracking-wider font-medium">
        <span>코인</span>
        <span className="text-right">현재가</span>
        <span className="text-right">변동률</span>
        <span className="text-center">추세</span>
        <span className="text-right">거래량(24h)</span>
        <span className="text-right">거래대금</span>
      </div>

      {/* 코인 목록 */}
      <div>
        {sorted.map((ticker, idx) => {
          const coin = COIN_MAP.get(ticker.coinId);
          if (!coin) return null;
          const isUp = ticker.changePercent24h >= 0;
          const spark = sparkData.get(ticker.coinId) || [];
          const flash = flashMap.get(ticker.coinId);

          return (
            <Link
              key={ticker.coinId}
              href="/trade"
              onClick={() => setSelectedCoinId(ticker.coinId)}
              className={`grid grid-cols-[2.2fr_1.3fr_0.8fr_120px_1fr_1fr] gap-3 px-6 py-3.5 hover:bg-[var(--color-surface-hover)] transition-all cursor-pointer border-b border-[var(--color-border)]/50 group ${
                flash === 'up' ? 'ticker-flash-up' : flash === 'down' ? 'ticker-flash-down' : ''
              }`}
            >
              {/* 코인 정보 */}
              <div className="flex items-center gap-3">
                <span className="text-xs text-[var(--color-muted)] w-5 text-right font-mono">{idx + 1}</span>
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 transition-transform group-hover:scale-110"
                  style={{
                    backgroundColor: coin.color + '25',
                    color: coin.color,
                    boxShadow: `0 0 12px ${coin.color}20`,
                  }}
                >
                  {coin.icon}
                </div>
                <div>
                  <div className="font-semibold text-sm group-hover:text-[var(--color-accent)] transition-colors">
                    {coin.nameKo}
                  </div>
                  <div className="text-[11px] text-[var(--color-muted)] font-mono">{coin.symbol}/KRW</div>
                </div>
              </div>

              {/* 현재가 */}
              <div className="flex items-center justify-end">
                <div className={`font-mono text-sm font-bold tabular-nums ${isUp ? 'ticker-up' : 'ticker-down'}`}>
                  {formatKrw(ticker.price)}
                  <span className="text-[10px] font-normal ml-0.5 text-[var(--color-muted)]">원</span>
                </div>
              </div>

              {/* 변동률 */}
              <div className="flex items-center justify-end">
                <span
                  className={`inline-flex items-center gap-0.5 px-2 py-1 rounded-md text-xs font-bold ${
                    isUp
                      ? 'bg-[var(--color-up-bg)] text-[var(--color-up)]'
                      : 'bg-[var(--color-down-bg)] text-[var(--color-down)]'
                  }`}
                >
                  <span className="text-[10px]">{isUp ? '▲' : '▼'}</span>
                  {Math.abs(ticker.changePercent24h).toFixed(2)}%
                </span>
              </div>

              {/* 스파크라인 차트 */}
              <div className="flex items-center justify-center">
                {spark.length > 2 && (
                  <SparkLine
                    data={spark}
                    width={110}
                    height={36}
                    color={isUp ? '#0ecb81' : '#f6465d'}
                  />
                )}
              </div>

              {/* 거래량 */}
              <div className="flex items-center justify-end">
                <div className="text-right">
                  <div className="text-sm text-[var(--color-foreground)] font-mono tabular-nums">
                    {ticker.volume24h.toFixed(2)}
                  </div>
                  <div className="text-[10px] text-[var(--color-muted)]">{coin.symbol}</div>
                </div>
              </div>

              {/* 거래대금 */}
              <div className="flex items-center justify-end">
                <div className="text-sm text-[var(--color-foreground)] font-medium">
                  {formatVolume(ticker.volumeKrw24h)}
                  <span className="text-[10px] text-[var(--color-muted)] ml-0.5">원</span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
