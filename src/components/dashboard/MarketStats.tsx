'use client';

import { useEffect, useState } from 'react';
import { getMarketEngine } from '@/lib/market-engine';
import { formatKrw, formatVolume } from '@/lib/format';
import { Ticker } from '@/types';
import { COIN_MAP } from '@/data/coins';

export default function MarketStats() {
  const [tickers, setTickers] = useState<Ticker[]>([]);

  useEffect(() => {
    const engine = getMarketEngine();
    const update = () => setTickers([...engine.getAllTickers()]);
    update();
    const interval = setInterval(() => {
      engine.tick();
      update();
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const totalVolume = tickers.reduce((acc, t) => acc + t.volumeKrw24h, 0);
  const topGainer = [...tickers].sort((a, b) => b.changePercent24h - a.changePercent24h)[0];
  const topLoser = [...tickers].sort((a, b) => a.changePercent24h - b.changePercent24h)[0];
  const topVolume = [...tickers].sort((a, b) => b.volumeKrw24h - a.volumeKrw24h)[0];

  const stats = [
    {
      label: '총 거래대금 (24h)',
      value: formatVolume(totalVolume),
      sub: 'KRW',
      color: 'var(--color-accent)',
    },
    {
      label: '최고 상승',
      value: topGainer ? `${COIN_MAP.get(topGainer.coinId)?.symbol || ''} +${topGainer.changePercent24h.toFixed(2)}%` : '-',
      sub: topGainer ? formatKrw(topGainer.price) + '원' : '',
      color: 'var(--color-up)',
    },
    {
      label: '최고 하락',
      value: topLoser ? `${COIN_MAP.get(topLoser.coinId)?.symbol || ''} ${topLoser.changePercent24h.toFixed(2)}%` : '-',
      sub: topLoser ? formatKrw(topLoser.price) + '원' : '',
      color: 'var(--color-down)',
    },
    {
      label: '최고 거래량',
      value: topVolume ? COIN_MAP.get(topVolume.coinId)?.symbol || '' : '-',
      sub: topVolume ? formatVolume(topVolume.volumeKrw24h) : '',
      color: 'var(--color-accent)',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, i) => (
        <div
          key={i}
          className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-4"
        >
          <div className="text-xs text-[var(--color-muted)] mb-2">{stat.label}</div>
          <div className="text-lg font-bold font-mono" style={{ color: stat.color }}>
            {stat.value}
          </div>
          <div className="text-xs text-[var(--color-muted)] mt-1">{stat.sub}</div>
        </div>
      ))}
    </div>
  );
}
