import { Candle, OrderBook, OrderBookEntry, Ticker, Trade } from '@/types';
import { COINS } from '@/data/coins';

// 시뮬레이션용 초기 가격
const BASE_PRICES: Record<string, number> = {
  btc: 143250000,
  eth: 5320000,
  xrp: 3250,
  sol: 312000,
  ada: 1520,
  doge: 520,
  dot: 18500,
  avax: 72500,
  matic: 1680,
  link: 38200,
};

class MarketEngine {
  private tickers: Map<string, Ticker> = new Map();
  private trades: Map<string, Trade[]> = new Map();
  private orderBooks: Map<string, OrderBook> = new Map();
  private candles: Map<string, Candle[]> = new Map();
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.initializeMarket();
  }

  private initializeMarket() {
    for (const coin of COINS) {
      const basePrice = BASE_PRICES[coin.id] || 10000;
      const change = (Math.random() - 0.5) * 0.06;

      this.tickers.set(coin.id, {
        coinId: coin.id,
        price: basePrice,
        prevPrice: basePrice * (1 - change),
        change24h: basePrice * change,
        changePercent24h: change * 100,
        high24h: basePrice * (1 + Math.abs(change) + 0.02),
        low24h: basePrice * (1 - Math.abs(change) - 0.02),
        volume24h: Math.random() * 50000 + 1000,
        volumeKrw24h: Math.random() * 5000000000000 + 100000000000,
        timestamp: Date.now(),
      });

      this.trades.set(coin.id, this.generateInitialTrades(coin.id, basePrice));
      this.orderBooks.set(coin.id, this.generateOrderBook(basePrice));
      this.candles.set(coin.id, this.generateCandles(basePrice));
    }
  }

  private generateInitialTrades(coinId: string, price: number): Trade[] {
    const trades: Trade[] = [];
    const now = Date.now();
    for (let i = 0; i < 30; i++) {
      const tradePrice = price * (1 + (Math.random() - 0.5) * 0.002);
      trades.push({
        id: `${coinId}-trade-${i}`,
        coinId,
        price: Math.round(tradePrice),
        amount: parseFloat((Math.random() * 2 + 0.001).toFixed(6)),
        side: Math.random() > 0.5 ? 'buy' : 'sell',
        timestamp: now - i * 3000,
      });
    }
    return trades;
  }

  private generateOrderBook(basePrice: number): OrderBook {
    const asks: OrderBookEntry[] = [];
    const bids: OrderBookEntry[] = [];
    const unit = basePrice > 1000000 ? 1000 : basePrice > 10000 ? 100 : 1;

    for (let i = 0; i < 15; i++) {
      const askPrice = basePrice + unit * (i + 1);
      const bidPrice = basePrice - unit * (i + 1);
      const askAmount = parseFloat((Math.random() * 5 + 0.1).toFixed(4));
      const bidAmount = parseFloat((Math.random() * 5 + 0.1).toFixed(4));

      asks.push({
        price: askPrice,
        amount: askAmount,
        total: askPrice * askAmount,
      });
      bids.push({
        price: bidPrice,
        amount: bidAmount,
        total: bidPrice * bidAmount,
      });
    }

    asks.sort((a, b) => a.price - b.price);
    bids.sort((a, b) => b.price - a.price);
    return { asks, bids };
  }

  private generateCandles(basePrice: number): Candle[] {
    const candles: Candle[] = [];
    const now = Date.now();
    let price = basePrice * 0.85;

    for (let i = 200; i >= 0; i--) {
      const open = price;
      const change = (Math.random() - 0.48) * 0.03;
      const close = open * (1 + change);
      const high = Math.max(open, close) * (1 + Math.random() * 0.01);
      const low = Math.min(open, close) * (1 - Math.random() * 0.01);

      candles.push({
        time: Math.floor((now - i * 3600000) / 1000),
        open: Math.round(open),
        high: Math.round(high),
        low: Math.round(low),
        close: Math.round(close),
        volume: Math.random() * 100 + 1,
      });

      price = close;
    }
    return candles;
  }

  // 시세 업데이트 시뮬레이션
  tick() {
    for (const coin of COINS) {
      const ticker = this.tickers.get(coin.id);
      if (!ticker) continue;

      const volatility = 0.001;
      const change = (Math.random() - 0.5) * 2 * volatility;
      const newPrice = Math.round(ticker.price * (1 + change));

      const prevTicker = { ...ticker };
      ticker.prevPrice = prevTicker.price;
      ticker.price = newPrice;
      ticker.change24h = newPrice - (prevTicker.price / (1 + prevTicker.changePercent24h / 100));
      ticker.changePercent24h = prevTicker.changePercent24h + change * 100 * 0.1;
      ticker.high24h = Math.max(ticker.high24h, newPrice);
      ticker.low24h = Math.min(ticker.low24h, newPrice);
      ticker.timestamp = Date.now();

      // 새 체결 추가
      const trades = this.trades.get(coin.id) || [];
      const newTrade: Trade = {
        id: `${coin.id}-${Date.now()}`,
        coinId: coin.id,
        price: newPrice,
        amount: parseFloat((Math.random() * 2 + 0.001).toFixed(6)),
        side: change > 0 ? 'buy' : 'sell',
        timestamp: Date.now(),
      };
      trades.unshift(newTrade);
      if (trades.length > 50) trades.pop();
      this.trades.set(coin.id, trades);

      // 호가 업데이트
      this.orderBooks.set(coin.id, this.generateOrderBook(newPrice));

      // 캔들 업데이트
      const candles = this.candles.get(coin.id) || [];
      if (candles.length > 0) {
        const lastCandle = candles[candles.length - 1];
        const currentTime = Math.floor(Date.now() / 1000);
        if (currentTime - lastCandle.time > 3600) {
          candles.push({
            time: currentTime,
            open: newPrice,
            high: newPrice,
            low: newPrice,
            close: newPrice,
            volume: Math.random() * 10,
          });
          if (candles.length > 300) candles.shift();
        } else {
          lastCandle.close = newPrice;
          lastCandle.high = Math.max(lastCandle.high, newPrice);
          lastCandle.low = Math.min(lastCandle.low, newPrice);
          lastCandle.volume += Math.random() * 0.5;
        }
      }
    }

    this.notifyListeners();
  }

  subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notifyListeners() {
    this.listeners.forEach((fn) => fn());
  }

  getTicker(coinId: string): Ticker | undefined {
    return this.tickers.get(coinId);
  }

  getAllTickers(): Ticker[] {
    return Array.from(this.tickers.values());
  }

  getTrades(coinId: string): Trade[] {
    return this.trades.get(coinId) || [];
  }

  getOrderBook(coinId: string): OrderBook {
    return this.orderBooks.get(coinId) || { asks: [], bids: [] };
  }

  getCandles(coinId: string): Candle[] {
    return this.candles.get(coinId) || [];
  }
}

// 싱글톤
let engine: MarketEngine | null = null;

export function getMarketEngine(): MarketEngine {
  if (!engine) {
    engine = new MarketEngine();
  }
  return engine;
}
