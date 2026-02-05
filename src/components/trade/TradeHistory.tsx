'use client';

import { useEffect, useState } from 'react';
import { getMarketEngine } from '@/lib/market-engine';
import { useStore } from '@/store/useStore';
import { Trade } from '@/types';
import { formatKrw, formatAmount, formatTime } from '@/lib/format';

export default function TradeHistory() {
  const { selectedCoinId } = useStore();
  const [trades, setTrades] = useState<Trade[]>([]);

  useEffect(() => {
    const engine = getMarketEngine();
    const update = () => setTrades([...engine.getTrades(selectedCoinId)]);
    update();
    const interval = setInterval(update, 1500);
    return () => clearInterval(interval);
  }, [selectedCoinId]);

  return (
    <div className="bg-[var(--color-card)] rounded-lg border border-[var(--color-border)] overflow-hidden h-full">
      <div className="px-3 py-2 border-b border-[var(--color-border)]">
        <h3 className="text-sm font-bold">체결 내역</h3>
      </div>

      <div className="grid grid-cols-3 px-3 py-1.5 text-[10px] text-[var(--color-muted)] border-b border-[var(--color-border)]">
        <span>가격(KRW)</span>
        <span className="text-right">수량</span>
        <span className="text-right">시간</span>
      </div>

      <div className="overflow-y-auto" style={{ maxHeight: '340px' }}>
        {trades.map((trade) => (
          <div
            key={trade.id}
            className="grid grid-cols-3 px-3 py-1 text-xs hover:bg-[var(--color-surface-hover)]"
          >
            <span className={`font-mono ${trade.side === 'buy' ? 'ticker-up' : 'ticker-down'}`}>
              {formatKrw(trade.price)}
            </span>
            <span className="text-right font-mono">{formatAmount(trade.amount)}</span>
            <span className="text-right text-[var(--color-muted)] font-mono">
              {formatTime(trade.timestamp)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
