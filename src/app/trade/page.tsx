'use client';

import { useEffect } from 'react';
import { getMarketEngine } from '@/lib/market-engine';
import { useStore } from '@/store/useStore';
import CoinSelector from '@/components/trade/CoinSelector';
import TradingChart from '@/components/trade/TradingChart';
import OrderBook from '@/components/trade/OrderBook';
import TradeHistory from '@/components/trade/TradeHistory';
import OrderForm from '@/components/trade/OrderForm';
import MyOrders from '@/components/trade/MyOrders';

export default function TradePage() {
  const { setTickers } = useStore();

  useEffect(() => {
    const engine = getMarketEngine();
    const update = () => setTickers(engine.getAllTickers());
    update();
    const interval = setInterval(() => {
      engine.tick();
      update();
    }, 1500);
    return () => clearInterval(interval);
  }, [setTickers]);

  return (
    <div className="max-w-[1920px] mx-auto px-2 md:px-4 py-4 space-y-4">
      {/* 코인 선택 */}
      <div className="max-w-md">
        <CoinSelector />
      </div>

      {/* 메인 트레이딩 레이아웃 */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px_320px] gap-4">
        {/* 차트 영역 */}
        <div className="space-y-4">
          <TradingChart />
          <MyOrders />
        </div>

        {/* 호가/체결 */}
        <div className="space-y-4">
          <div className="h-[420px]">
            <OrderBook />
          </div>
          <TradeHistory />
        </div>

        {/* 주문 */}
        <div>
          <OrderForm />
        </div>
      </div>
    </div>
  );
}
