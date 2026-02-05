// 코인 기본 정보
export interface Coin {
  id: string;
  symbol: string;
  name: string;
  nameKo: string;
  icon: string;
  color: string;
}

// 시세 데이터
export interface Ticker {
  coinId: string;
  price: number;
  prevPrice: number;
  change24h: number;
  changePercent24h: number;
  high24h: number;
  low24h: number;
  volume24h: number;
  volumeKrw24h: number;
  timestamp: number;
}

// 캔들스틱 데이터
export interface Candle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

// 주문 타입
export type OrderSide = 'buy' | 'sell';
export type OrderType = 'limit' | 'market';
export type OrderStatus = 'pending' | 'filled' | 'partial' | 'cancelled';

// 주문
export interface Order {
  id: string;
  userId: string;
  coinId: string;
  side: OrderSide;
  type: OrderType;
  price: number;
  amount: number;
  filled: number;
  status: OrderStatus;
  createdAt: number;
}

// 체결 내역
export interface Trade {
  id: string;
  coinId: string;
  price: number;
  amount: number;
  side: OrderSide;
  timestamp: number;
}

// 호가
export interface OrderBookEntry {
  price: number;
  amount: number;
  total: number;
}

export interface OrderBook {
  asks: OrderBookEntry[]; // 매도
  bids: OrderBookEntry[]; // 매수
}

// 지갑
export interface WalletBalance {
  coinId: string;
  available: number;
  locked: number;
  avgBuyPrice: number;
}

// 사용자
export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: number;
}

// 거래 내역
export interface Transaction {
  id: string;
  userId: string;
  coinId: string;
  type: 'deposit' | 'withdraw' | 'trade_buy' | 'trade_sell';
  amount: number;
  price?: number;
  status: 'pending' | 'completed' | 'failed';
  createdAt: number;
}
