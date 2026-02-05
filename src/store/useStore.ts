'use client';

import { create } from 'zustand';
import { Order, OrderSide, OrderType, Ticker, Trade, WalletBalance, User, Transaction } from '@/types';
import { COINS } from '@/data/coins';

interface ExchangeStore {
  // 사용자
  user: User | null;
  isLoggedIn: boolean;
  login: (email: string, password: string) => boolean;
  signup: (email: string, name: string, password: string) => boolean;
  logout: () => void;

  // 시세
  tickers: Map<string, Ticker>;
  setTickers: (tickers: Ticker[]) => void;

  // 선택된 코인
  selectedCoinId: string;
  setSelectedCoinId: (id: string) => void;

  // 주문
  orders: Order[];
  placeOrder: (coinId: string, side: OrderSide, type: OrderType, price: number, amount: number) => void;
  cancelOrder: (orderId: string) => void;

  // 지갑
  balances: WalletBalance[];
  getBalance: (coinId: string) => WalletBalance;

  // 거래 내역
  transactions: Transaction[];
}

// 로컬 유저 데이터 (데모)
const DEMO_USERS = new Map<string, { password: string; user: User }>();

export const useStore = create<ExchangeStore>((set, get) => ({
  // 사용자 상태
  user: null,
  isLoggedIn: false,

  login: (email: string, password: string) => {
    const userData = DEMO_USERS.get(email);
    if (userData && userData.password === password) {
      set({ user: userData.user, isLoggedIn: true });
      return true;
    }
    // 데모 모드: 아무 이메일/비밀번호로 로그인 가능
    const newUser: User = {
      id: `user-${Date.now()}`,
      email,
      name: email.split('@')[0],
      createdAt: Date.now(),
    };
    DEMO_USERS.set(email, { password, user: newUser });
    set({
      user: newUser,
      isLoggedIn: true,
      balances: [
        { coinId: 'krw', available: 100000000, locked: 0, avgBuyPrice: 1 },
        { coinId: 'btc', available: 0.5, locked: 0, avgBuyPrice: 140000000 },
        { coinId: 'eth', available: 5.0, locked: 0, avgBuyPrice: 5000000 },
        { coinId: 'xrp', available: 10000, locked: 0, avgBuyPrice: 3100 },
        { coinId: 'sol', available: 20, locked: 0, avgBuyPrice: 300000 },
      ],
    });
    return true;
  },

  signup: (email: string, name: string, password: string) => {
    if (DEMO_USERS.has(email)) return false;
    const newUser: User = {
      id: `user-${Date.now()}`,
      email,
      name,
      createdAt: Date.now(),
    };
    DEMO_USERS.set(email, { password, user: newUser });
    set({
      user: newUser,
      isLoggedIn: true,
      balances: [
        { coinId: 'krw', available: 100000000, locked: 0, avgBuyPrice: 1 },
      ],
    });
    return true;
  },

  logout: () => {
    set({ user: null, isLoggedIn: false });
  },

  // 시세
  tickers: new Map(),
  setTickers: (tickers: Ticker[]) => {
    const map = new Map<string, Ticker>();
    tickers.forEach((t) => map.set(t.coinId, t));
    set({ tickers: map });
  },

  // 선택 코인
  selectedCoinId: 'btc',
  setSelectedCoinId: (id: string) => set({ selectedCoinId: id }),

  // 주문
  orders: [],
  placeOrder: (coinId, side, type, price, amount) => {
    const { balances, orders, tickers } = get();
    const ticker = tickers.get(coinId);
    const actualPrice = type === 'market' && ticker ? ticker.price : price;

    if (side === 'buy') {
      const krwBalance = balances.find((b) => b.coinId === 'krw');
      const totalCost = actualPrice * amount;
      if (!krwBalance || krwBalance.available < totalCost) return;

      // KRW 차감
      const newBalances = balances.map((b) =>
        b.coinId === 'krw'
          ? { ...b, available: b.available - totalCost }
          : b
      );

      // 코인 추가
      const existingCoin = newBalances.find((b) => b.coinId === coinId);
      if (existingCoin) {
        const totalAmount = existingCoin.available + amount;
        const totalCostNew = existingCoin.avgBuyPrice * existingCoin.available + actualPrice * amount;
        existingCoin.available = totalAmount;
        existingCoin.avgBuyPrice = totalCostNew / totalAmount;
      } else {
        newBalances.push({
          coinId,
          available: amount,
          locked: 0,
          avgBuyPrice: actualPrice,
        });
      }

      const newOrder: Order = {
        id: `order-${Date.now()}`,
        userId: get().user?.id || 'demo',
        coinId,
        side,
        type,
        price: actualPrice,
        amount,
        filled: amount,
        status: 'filled',
        createdAt: Date.now(),
      };

      set({
        balances: newBalances,
        orders: [newOrder, ...orders],
        transactions: [
          {
            id: `tx-${Date.now()}`,
            userId: get().user?.id || 'demo',
            coinId,
            type: 'trade_buy',
            amount,
            price: actualPrice,
            status: 'completed',
            createdAt: Date.now(),
          },
          ...get().transactions,
        ],
      });
    } else {
      // 매도
      const coinBalance = balances.find((b) => b.coinId === coinId);
      if (!coinBalance || coinBalance.available < amount) return;

      const totalRevenue = actualPrice * amount;
      const newBalances = balances.map((b) => {
        if (b.coinId === coinId) return { ...b, available: b.available - amount };
        if (b.coinId === 'krw') return { ...b, available: b.available + totalRevenue };
        return b;
      });

      const newOrder: Order = {
        id: `order-${Date.now()}`,
        userId: get().user?.id || 'demo',
        coinId,
        side,
        type,
        price: actualPrice,
        amount,
        filled: amount,
        status: 'filled',
        createdAt: Date.now(),
      };

      set({
        balances: newBalances,
        orders: [newOrder, ...orders],
        transactions: [
          {
            id: `tx-${Date.now()}`,
            userId: get().user?.id || 'demo',
            coinId,
            type: 'trade_sell',
            amount,
            price: actualPrice,
            status: 'completed',
            createdAt: Date.now(),
          },
          ...get().transactions,
        ],
      });
    }
  },

  cancelOrder: (orderId) => {
    set({
      orders: get().orders.map((o) =>
        o.id === orderId ? { ...o, status: 'cancelled' as const } : o
      ),
    });
  },

  // 지갑
  balances: [
    { coinId: 'krw', available: 100000000, locked: 0, avgBuyPrice: 1 },
  ],

  getBalance: (coinId: string) => {
    const balance = get().balances.find((b) => b.coinId === coinId);
    return balance || { coinId, available: 0, locked: 0, avgBuyPrice: 0 };
  },

  // 거래 내역
  transactions: [],
}));
