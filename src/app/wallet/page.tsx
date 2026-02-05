'use client';

import { useEffect } from 'react';
import { getMarketEngine } from '@/lib/market-engine';
import { useStore } from '@/store/useStore';
import WalletOverview from '@/components/wallet/WalletOverview';
import { COIN_MAP } from '@/data/coins';
import { formatKrw, formatTime, formatDate } from '@/lib/format';

export default function WalletPage() {
  const { setTickers, transactions, isLoggedIn } = useStore();

  useEffect(() => {
    const engine = getMarketEngine();
    const update = () => setTickers(engine.getAllTickers());
    update();
    const interval = setInterval(() => {
      engine.tick();
      update();
    }, 2000);
    return () => clearInterval(interval);
  }, [setTickers]);

  return (
    <div className="max-w-[1200px] mx-auto px-4 py-6 space-y-6">
      <h1 className="text-2xl font-bold">내 지갑</h1>

      <WalletOverview />

      {/* 거래 내역 */}
      {isLoggedIn && (
        <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)]">
          <div className="px-4 py-3 border-b border-[var(--color-border)]">
            <h3 className="font-bold">거래 내역</h3>
          </div>

          {transactions.length === 0 ? (
            <div className="p-8 text-center text-sm text-[var(--color-muted)]">
              거래 내역이 없습니다. 거래소에서 첫 거래를 시작해보세요.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[var(--color-border)] text-[var(--color-muted)] text-xs">
                    <th className="text-left px-4 py-2 font-medium">유형</th>
                    <th className="text-left px-4 py-2 font-medium">코인</th>
                    <th className="text-right px-4 py-2 font-medium">수량</th>
                    <th className="text-right px-4 py-2 font-medium">가격</th>
                    <th className="text-right px-4 py-2 font-medium">총액</th>
                    <th className="text-center px-4 py-2 font-medium">상태</th>
                    <th className="text-right px-4 py-2 font-medium">시간</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {transactions.map((tx) => {
                    const coin = COIN_MAP.get(tx.coinId);
                    const typeLabel = {
                      deposit: '입금',
                      withdraw: '출금',
                      trade_buy: '매수',
                      trade_sell: '매도',
                    }[tx.type];
                    const typeColor = tx.type === 'trade_buy' || tx.type === 'deposit'
                      ? 'ticker-up'
                      : 'ticker-down';

                    return (
                      <tr key={tx.id} className="hover:bg-[var(--color-surface-hover)]">
                        <td className={`px-4 py-3 font-medium ${typeColor}`}>{typeLabel}</td>
                        <td className="px-4 py-3">{coin?.symbol || tx.coinId.toUpperCase()}</td>
                        <td className="px-4 py-3 text-right font-mono">{tx.amount.toFixed(6)}</td>
                        <td className="px-4 py-3 text-right font-mono">
                          {tx.price ? formatKrw(tx.price) : '-'}
                        </td>
                        <td className="px-4 py-3 text-right font-mono">
                          {tx.price ? formatKrw(tx.price * tx.amount) : '-'}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className="inline-block px-2 py-0.5 rounded text-[10px] font-medium bg-[var(--color-up-bg)] text-[var(--color-up)]">
                            {tx.status === 'completed' ? '완료' : tx.status === 'pending' ? '대기' : '실패'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right text-[var(--color-muted)] text-xs">
                          {formatDate(tx.createdAt)} {formatTime(tx.createdAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
