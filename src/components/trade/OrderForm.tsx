'use client';

import { useState } from 'react';
import { useStore } from '@/store/useStore';
import { COIN_MAP } from '@/data/coins';
import { formatKrw } from '@/lib/format';
import { OrderSide, OrderType } from '@/types';

export default function OrderForm() {
  const { selectedCoinId, tickers, isLoggedIn, placeOrder, getBalance } = useStore();
  const [side, setSide] = useState<OrderSide>('buy');
  const [orderType, setOrderType] = useState<OrderType>('limit');
  const [price, setPrice] = useState('');
  const [amount, setAmount] = useState('');

  const coin = COIN_MAP.get(selectedCoinId);
  const ticker = tickers.get(selectedCoinId);
  const krwBalance = getBalance('krw');
  const coinBalance = getBalance(selectedCoinId);

  const numPrice = orderType === 'market' ? (ticker?.price || 0) : parseFloat(price) || 0;
  const numAmount = parseFloat(amount) || 0;
  const total = numPrice * numAmount;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn) {
      alert('로그인이 필요합니다.');
      return;
    }
    if (numAmount <= 0) return;
    if (orderType === 'limit' && numPrice <= 0) return;

    placeOrder(selectedCoinId, side, orderType, numPrice, numAmount);
    setAmount('');
    if (orderType === 'limit') setPrice('');
  };

  const setPercentage = (pct: number) => {
    if (side === 'buy') {
      if (numPrice <= 0 && orderType === 'limit') return;
      const availableKrw = krwBalance.available;
      const maxAmount = availableKrw * pct / numPrice;
      setAmount(maxAmount.toFixed(6));
    } else {
      const maxAmount = coinBalance.available * pct;
      setAmount(maxAmount.toFixed(6));
    }
  };

  const setCurrentPrice = () => {
    if (ticker) setPrice(ticker.price.toString());
  };

  return (
    <div className="bg-[var(--color-card)] rounded-lg border border-[var(--color-border)] overflow-hidden">
      {/* 매수/매도 탭 */}
      <div className="grid grid-cols-2">
        <button
          onClick={() => setSide('buy')}
          className={`py-3 text-sm font-bold transition-colors ${
            side === 'buy'
              ? 'bg-[var(--color-up)] text-white'
              : 'bg-[var(--color-surface)] text-[var(--color-muted)] hover:text-[var(--color-foreground)]'
          }`}
        >
          매수
        </button>
        <button
          onClick={() => setSide('sell')}
          className={`py-3 text-sm font-bold transition-colors ${
            side === 'sell'
              ? 'bg-[var(--color-down)] text-white'
              : 'bg-[var(--color-surface)] text-[var(--color-muted)] hover:text-[var(--color-foreground)]'
          }`}
        >
          매도
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-4 space-y-3">
        {/* 주문 유형 */}
        <div className="flex gap-2">
          {[
            { key: 'limit' as const, label: '지정가' },
            { key: 'market' as const, label: '시장가' },
          ].map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setOrderType(t.key)}
              className={`flex-1 py-1.5 text-xs rounded-md transition-colors ${
                orderType === t.key
                  ? 'bg-[var(--color-surface-hover)] text-[var(--color-foreground)]'
                  : 'text-[var(--color-muted)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* 잔고 */}
        <div className="flex justify-between text-xs text-[var(--color-muted)]">
          <span>
            {side === 'buy' ? '보유 KRW' : `보유 ${coin?.symbol || ''}`}
          </span>
          <span className="font-mono">
            {side === 'buy'
              ? formatKrw(krwBalance.available) + ' KRW'
              : coinBalance.available.toFixed(6) + ` ${coin?.symbol || ''}`
            }
          </span>
        </div>

        {/* 가격 */}
        {orderType === 'limit' && (
          <div>
            <label className="text-xs text-[var(--color-muted)] mb-1 block">주문가격 (KRW)</label>
            <div className="relative">
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="가격 입력"
                className="w-full px-3 py-2.5 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg text-sm font-mono text-[var(--color-foreground)] placeholder:text-[var(--color-muted)] outline-none focus:border-[var(--color-accent)]"
              />
              <button
                type="button"
                onClick={setCurrentPrice}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] px-2 py-1 bg-[var(--color-surface-hover)] rounded text-[var(--color-muted)] hover:text-[var(--color-foreground)]"
              >
                현재가
              </button>
            </div>
          </div>
        )}

        {/* 수량 */}
        <div>
          <label className="text-xs text-[var(--color-muted)] mb-1 block">
            주문수량 ({coin?.symbol || ''})
          </label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="수량 입력"
            step="0.000001"
            className="w-full px-3 py-2.5 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg text-sm font-mono text-[var(--color-foreground)] placeholder:text-[var(--color-muted)] outline-none focus:border-[var(--color-accent)]"
          />
        </div>

        {/* 퍼센트 버튼 */}
        <div className="grid grid-cols-4 gap-1">
          {[0.25, 0.5, 0.75, 1].map((pct) => (
            <button
              key={pct}
              type="button"
              onClick={() => setPercentage(pct)}
              className="py-1.5 text-xs rounded bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-muted)] hover:text-[var(--color-foreground)] hover:bg-[var(--color-surface-hover)] transition-colors"
            >
              {pct * 100}%
            </button>
          ))}
        </div>

        {/* 총 금액 */}
        <div className="flex justify-between text-xs py-2 border-t border-[var(--color-border)]">
          <span className="text-[var(--color-muted)]">주문총액</span>
          <span className="font-mono font-medium">{formatKrw(total)} KRW</span>
        </div>

        {/* 주문 버튼 */}
        <button
          type="submit"
          className={`w-full py-3 rounded-lg font-bold text-sm transition-opacity ${
            side === 'buy' ? 'btn-buy' : 'btn-sell'
          }`}
        >
          {side === 'buy' ? `${coin?.symbol || ''} 매수` : `${coin?.symbol || ''} 매도`}
        </button>
      </form>
    </div>
  );
}
