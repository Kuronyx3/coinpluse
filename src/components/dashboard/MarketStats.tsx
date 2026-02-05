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
      label: '24h 총 거래대금',
      value: formatVolume(totalVolume),
      sub: 'KRW',
      color: '#f0b90b',
      bgGradient: 'from-[#f0b90b10] to-transparent',
      icon: '📊',
    },
    {
      label: '최고 상승',
      value: topGainer ? `${COIN_MAP.get(topGainer.coinId)?.symbol || ''}` : '-',
      sub: topGainer ? `+${topGainer.changePercent24h.toFixed(2)}%` : '',
      subColor: 'var(--color-up)',
      color: '#0ecb81',
      bgGradient: 'from-[#0ecb8110] to-transparent',
      icon: '🚀',
    },
    {
      label: '최고 하락',
      value: topLoser ? `${COIN_MAP.get(topLoser.coinId)?.symbol || ''}` : '-',
      sub: topLoser ? `${topLoser.changePercent24h.toFixed(2)}%` : '',
      subColor: 'var(--color-down)',
      color: '#f6465d',
      bgGradient: 'from-[#f6465d10] to-transparent',
      icon: '📉',
    },
    {
      label: '거래량 1위',
      value: topVolume ? COIN_MAP.get(topVolume.coinId)?.symbol || '' : '-',
      sub: topVolume ? formatVolume(topVolume.volumeKrw24h) + '원' : '',
      color: '#627eea',
      bgGradient: 'from-[#627eea10] to-transparent',
      icon: '🏆',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, i) => (
        <div
          key={i}
          className={`relative overflow-hidden bg-gradient-to-br ${stat.bgGradient} bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] p-5 transition-all hover:border-[${stat.color}40] hover:shadow-lg group`}
        >
          {/* 배경 글로우 */}
          <div
            className="absolute -top-8 -right-8 w-24 h-24 rounded-full blur-2xl opacity-20 group-hover:opacity-40 transition-opacity"
            style={{ backgroundColor: stat.color }}
          />
          <div className="relative">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-lg">{stat.icon}</span>
              <span className="text-xs text-[var(--color-muted)] font-medium">{stat.label}</span>
            </div>
            <div className="text-xl font-bold font-mono" style={{ color: stat.color }}>
              {stat.value}
            </div>
            <div
              className="text-sm font-mono mt-1 font-medium"
              style={{ color: (stat as { subColor?: string }).subColor || 'var(--color-muted)' }}
            >
              {stat.sub}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
