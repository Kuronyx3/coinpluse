'use client';

import { useStore } from '@/store/useStore';
import { COIN_MAP } from '@/data/coins';
import { formatKrw, formatAmount, formatTime } from '@/lib/format';

export default function MyOrders() {
  const { orders, cancelOrder, isLoggedIn } = useStore();

  if (!isLoggedIn) {
    return (
      <div className="bg-[var(--color-card)] rounded-lg border border-[var(--color-border)] p-6 text-center">
        <p className="text-[var(--color-muted)] text-sm">로그인 후 주문내역을 확인할 수 있습니다.</p>
      </div>
    );
  }

  return (
    <div className="bg-[var(--color-card)] rounded-lg border border-[var(--color-border)] overflow-hidden">
      <div className="px-4 py-3 border-b border-[var(--color-border)]">
        <h3 className="text-sm font-bold">내 주문내역</h3>
      </div>

      {orders.length === 0 ? (
        <div className="p-6 text-center text-sm text-[var(--color-muted)]">
          주문 내역이 없습니다.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[var(--color-border)] text-[var(--color-muted)]">
                <th className="text-left px-3 py-2 font-medium">코인</th>
                <th className="text-left px-3 py-2 font-medium">유형</th>
                <th className="text-right px-3 py-2 font-medium">가격</th>
                <th className="text-right px-3 py-2 font-medium">수량</th>
                <th className="text-right px-3 py-2 font-medium">총액</th>
                <th className="text-center px-3 py-2 font-medium">상태</th>
                <th className="text-right px-3 py-2 font-medium">시간</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {orders.slice(0, 20).map((order) => {
                const coin = COIN_MAP.get(order.coinId);
                return (
                  <tr key={order.id} className="hover:bg-[var(--color-surface-hover)]">
                    <td className="px-3 py-2 font-medium">{coin?.symbol || order.coinId}</td>
                    <td className={`px-3 py-2 ${order.side === 'buy' ? 'ticker-up' : 'ticker-down'}`}>
                      {order.side === 'buy' ? '매수' : '매도'} · {order.type === 'limit' ? '지정가' : '시장가'}
                    </td>
                    <td className="px-3 py-2 text-right font-mono">{formatKrw(order.price)}</td>
                    <td className="px-3 py-2 text-right font-mono">{formatAmount(order.amount)}</td>
                    <td className="px-3 py-2 text-right font-mono">{formatKrw(order.price * order.amount)}</td>
                    <td className="px-3 py-2 text-center">
                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-medium ${
                        order.status === 'filled' ? 'bg-[var(--color-up-bg)] text-[var(--color-up)]' :
                        order.status === 'cancelled' ? 'bg-[var(--color-down-bg)] text-[var(--color-down)]' :
                        'bg-yellow-500/10 text-yellow-500'
                      }`}>
                        {order.status === 'filled' ? '체결' : order.status === 'cancelled' ? '취소' : '대기'}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-right text-[var(--color-muted)]">
                      {formatTime(order.createdAt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
