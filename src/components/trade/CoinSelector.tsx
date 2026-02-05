'use client';

import { useState } from 'react';
import { COINS, COIN_MAP } from '@/data/coins';
import { useStore } from '@/store/useStore';
import { formatKrw, formatPercent } from '@/lib/format';

export default function CoinSelector() {
  const { selectedCoinId, setSelectedCoinId, tickers } = useStore();
  const [search, setSearch] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const selectedCoin = COIN_MAP.get(selectedCoinId);
  const ticker = tickers.get(selectedCoinId);

  const filtered = COINS.filter(
    (c) =>
      c.nameKo.includes(search) ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.symbol.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="relative">
      {/* 선택된 코인 */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 px-4 py-3 bg-[var(--color-surface)] rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] transition-colors w-full"
      >
        {selectedCoin && (
          <>
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
              style={{ backgroundColor: selectedCoin.color + '20', color: selectedCoin.color }}
            >
              {selectedCoin.icon}
            </div>
            <div className="text-left flex-1">
              <div className="font-bold">
                {selectedCoin.symbol}<span className="text-[var(--color-muted)] font-normal">/KRW</span>
              </div>
              <div className="text-xs text-[var(--color-muted)]">{selectedCoin.nameKo}</div>
            </div>
            {ticker && (
              <div className="text-right">
                <div className={`font-mono font-bold ${ticker.changePercent24h >= 0 ? 'ticker-up' : 'ticker-down'}`}>
                  {formatKrw(ticker.price)}
                </div>
                <div className={`text-xs ${ticker.changePercent24h >= 0 ? 'ticker-up' : 'ticker-down'}`}>
                  {formatPercent(ticker.changePercent24h)}
                </div>
              </div>
            )}
            <svg className={`w-4 h-4 text-[var(--color-muted)] transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </>
        )}
      </button>

      {/* 드롭다운 */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg shadow-xl z-50 max-h-80 overflow-hidden">
          <div className="p-2 border-b border-[var(--color-border)]">
            <input
              type="text"
              placeholder="코인 검색..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full px-3 py-2 bg-[var(--color-background)] border border-[var(--color-border)] rounded-lg text-sm text-[var(--color-foreground)] placeholder:text-[var(--color-muted)] outline-none focus:border-[var(--color-accent)]"
              autoFocus
            />
          </div>
          <div className="overflow-y-auto max-h-60">
            {filtered.map((coin) => {
              const t = tickers.get(coin.id);
              const isSelected = coin.id === selectedCoinId;
              return (
                <button
                  key={coin.id}
                  onClick={() => {
                    setSelectedCoinId(coin.id);
                    setIsOpen(false);
                    setSearch('');
                  }}
                  className={`flex items-center gap-3 w-full px-3 py-2.5 text-left hover:bg-[var(--color-surface-hover)] transition-colors ${
                    isSelected ? 'bg-[var(--color-surface-hover)]' : ''
                  }`}
                >
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                    style={{ backgroundColor: coin.color + '20', color: coin.color }}
                  >
                    {coin.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="font-medium text-sm">{coin.symbol}</span>
                    <span className="text-xs text-[var(--color-muted)] ml-2">{coin.nameKo}</span>
                  </div>
                  {t && (
                    <div className={`text-right text-xs font-mono ${t.changePercent24h >= 0 ? 'ticker-up' : 'ticker-down'}`}>
                      {formatPercent(t.changePercent24h)}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
