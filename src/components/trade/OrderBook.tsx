'use client';

import { useEffect, useState } from 'react';
import { getMarketEngine } from '@/lib/market-engine';
import { useStore } from '@/store/useStore';
import { OrderBook as OrderBookType } from '@/types';
import { formatKrw, formatAmount } from '@/lib/format';

export default function OrderBook() {
  const { selectedCoinId } = useStore();
  const [orderBook, setOrderBook] = useState<OrderBookType>({ asks: [], bids: [] });

  useEffect(() => {
    const engine = getMarketEngine();
    const update = () => setOrderBook(engine.getOrderBook(selectedCoinId));
    update();
    const interval = setInterval(update, 1500);
    return () => clearInterval(interval);
  }, [selectedCoinId]);

  const maxAmount = Math.max(
    ...orderBook.asks.map((a) => a.amount),
    ...orderBook.bids.map((b) => b.amount),
    1
  );

  return (
    <div className="bg-[var(--color-card)] rounded-lg border border-[var(--color-border)] overflow-hidden h-full">
      <div className="px-3 py-2 border-b border-[var(--color-border)]">
        <h3 className="text-sm font-bold">호가</h3>
      </div>

      {/* 헤더 */}
      <div className="grid grid-cols-3 px-3 py-1.5 text-[10px] text-[var(--color-muted)] border-b border-[var(--color-border)]">
        <span>가격(KRW)</span>
        <span className="text-right">수량</span>
        <span className="text-right">합계</span>
      </div>

      <div className="overflow-y-auto" style={{ maxHeight: 'calc(100% - 65px)' }}>
        {/* 매도 호가 (역순) */}
        <div className="flex flex-col-reverse">
          {orderBook.asks.slice(0, 10).map((ask, i) => (
            <div
              key={`ask-${i}`}
              className="grid grid-cols-3 px-3 py-1 text-xs relative hover:bg-[var(--color-surface-hover)] cursor-pointer"
            >
              <div
                className="absolute inset-0 orderbook-ask-bg"
                style={{ width: `${(ask.amount / maxAmount) * 100}%`, right: 0, left: 'auto' }}
              />
              <span className="ticker-down font-mono relative z-10">{formatKrw(ask.price)}</span>
              <span className="text-right font-mono relative z-10">{formatAmount(ask.amount)}</span>
              <span className="text-right text-[var(--color-muted)] font-mono relative z-10">
                {formatKrw(ask.total)}
              </span>
            </div>
          ))}
        </div>

        {/* 현재가 구분선 */}
        <div className="px-3 py-2 border-y border-[var(--color-border)] bg-[var(--color-surface)]">
          {(() => {
            const ticker = useStore.getState().tickers.get(selectedCoinId);
            if (!ticker) return null;
            const isUp = ticker.changePercent24h >= 0;
            return (
              <div className={`text-center font-mono font-bold text-lg ${isUp ? 'ticker-up' : 'ticker-down'}`}>
                {formatKrw(ticker.price)}
                <span className="text-xs ml-2">
                  {isUp ? '▲' : '▼'} {Math.abs(ticker.changePercent24h).toFixed(2)}%
                </span>
              </div>
            );
          })()}
        </div>

        {/* 매수 호가 */}
        {orderBook.bids.slice(0, 10).map((bid, i) => (
          <div
            key={`bid-${i}`}
            className="grid grid-cols-3 px-3 py-1 text-xs relative hover:bg-[var(--color-surface-hover)] cursor-pointer"
          >
            <div
              className="absolute inset-0 orderbook-bid-bg"
              style={{ width: `${(bid.amount / maxAmount) * 100}%`, right: 0, left: 'auto' }}
            />
            <span className="ticker-up font-mono relative z-10">{formatKrw(bid.price)}</span>
            <span className="text-right font-mono relative z-10">{formatAmount(bid.amount)}</span>
            <span className="text-right text-[var(--color-muted)] font-mono relative z-10">
              {formatKrw(bid.total)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
