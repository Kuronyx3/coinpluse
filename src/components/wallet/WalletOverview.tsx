'use client';

import { useStore } from '@/store/useStore';
import { COIN_MAP, COINS } from '@/data/coins';
import { formatKrw, formatPrice } from '@/lib/format';

export default function WalletOverview() {
  const { balances, tickers, isLoggedIn } = useStore();

  if (!isLoggedIn) {
    return (
      <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] p-12 text-center">
        <div className="text-5xl mb-4">🔒</div>
        <h2 className="text-xl font-bold mb-2">로그인이 필요합니다</h2>
        <p className="text-[var(--color-muted)]">지갑을 확인하려면 먼저 로그인하세요.</p>
      </div>
    );
  }

  // 총 자산 계산
  let totalKrw = 0;
  const assetList = balances.map((b) => {
    if (b.coinId === 'krw') {
      totalKrw += b.available + b.locked;
      return {
        ...b,
        currentPrice: 1,
        valueKrw: b.available + b.locked,
        pnl: 0,
        pnlPercent: 0,
        coin: { id: 'krw', symbol: 'KRW', name: 'Korean Won', nameKo: '원화', icon: '₩', color: '#3B82F6' },
      };
    }

    const ticker = tickers.get(b.coinId);
    const coin = COIN_MAP.get(b.coinId);
    const currentPrice = ticker?.price || 0;
    const valueKrw = (b.available + b.locked) * currentPrice;
    const investedKrw = (b.available + b.locked) * b.avgBuyPrice;
    const pnl = valueKrw - investedKrw;
    const pnlPercent = investedKrw > 0 ? (pnl / investedKrw) * 100 : 0;

    totalKrw += valueKrw;

    return {
      ...b,
      currentPrice,
      valueKrw,
      pnl,
      pnlPercent,
      coin: coin || { id: b.coinId, symbol: b.coinId.toUpperCase(), name: '', nameKo: '', icon: '?', color: '#666' },
    };
  }).filter((a) => a.available + a.locked > 0);

  return (
    <div className="space-y-6">
      {/* 총 자산 */}
      <div className="bg-gradient-to-br from-[var(--color-surface)] to-[var(--color-card)] rounded-xl border border-[var(--color-border)] p-6">
        <div className="text-sm text-[var(--color-muted)] mb-1">총 보유자산</div>
        <div className="text-3xl font-bold font-mono mb-1">
          {formatPrice(totalKrw)}
        </div>
        <div className="text-sm text-[var(--color-muted)]">
          ≈ ${(totalKrw / 1350).toLocaleString('en-US', { maximumFractionDigits: 0 })} USD
        </div>
      </div>

      {/* 자산 목록 */}
      <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)]">
        <div className="px-4 py-3 border-b border-[var(--color-border)]">
          <h3 className="font-bold">보유 자산</h3>
        </div>

        <div className="divide-y divide-[var(--color-border)]">
          {assetList.map((asset) => (
            <div
              key={asset.coinId}
              className="flex items-center justify-between px-4 py-4 hover:bg-[var(--color-surface-hover)] transition-colors"
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center font-bold"
                  style={{ backgroundColor: asset.coin.color + '20', color: asset.coin.color }}
                >
                  {asset.coin.icon}
                </div>
                <div>
                  <div className="font-medium">{asset.coin.nameKo || asset.coin.symbol}</div>
                  <div className="text-xs text-[var(--color-muted)]">{asset.coin.symbol}</div>
                </div>
              </div>

              <div className="text-right">
                <div className="font-mono font-medium">
                  {asset.coinId === 'krw'
                    ? formatKrw(asset.available) + ' KRW'
                    : asset.available.toFixed(6) + ' ' + asset.coin.symbol}
                </div>
                <div className="text-xs text-[var(--color-muted)] font-mono">
                  ≈ {formatPrice(asset.valueKrw)}
                </div>
              </div>

              {asset.coinId !== 'krw' && (
                <div className="text-right min-w-[100px]">
                  <div className={`text-sm font-mono font-medium ${asset.pnl >= 0 ? 'ticker-up' : 'ticker-down'}`}>
                    {asset.pnl >= 0 ? '+' : ''}{formatKrw(asset.pnl)}
                  </div>
                  <div className={`text-xs font-mono ${asset.pnl >= 0 ? 'ticker-up' : 'ticker-down'}`}>
                    {asset.pnlPercent >= 0 ? '+' : ''}{asset.pnlPercent.toFixed(2)}%
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
