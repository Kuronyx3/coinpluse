'use client';

import MarketOverview from '@/components/dashboard/MarketOverview';
import MarketStats from '@/components/dashboard/MarketStats';

export default function Home() {
  return (
    <div className="max-w-[1400px] mx-auto px-4 py-6 space-y-6">
      {/* 히어로 */}
      <div className="bg-gradient-to-r from-[#f0b90b15] via-[var(--color-surface)] to-[#627eea15] rounded-2xl border border-[var(--color-border)] p-8 md:p-12">
        <h1 className="text-3xl md:text-4xl font-bold mb-3">
          <span className="text-[var(--color-accent)]">CoinPluse</span> 거래소
        </h1>
        <p className="text-[var(--color-muted)] text-lg max-w-2xl">
          실시간 암호화폐 거래 플랫폼. 빠르고 안전한 거래를 경험하세요.
        </p>
        <div className="flex gap-3 mt-6">
          <a
            href="/trade"
            className="px-6 py-2.5 bg-[var(--color-accent)] text-black rounded-lg font-bold text-sm hover:bg-[var(--color-accent-hover)] transition-colors"
          >
            거래 시작하기
          </a>
          <a
            href="/wallet"
            className="px-6 py-2.5 bg-[var(--color-surface-hover)] text-[var(--color-foreground)] rounded-lg font-medium text-sm hover:bg-[var(--color-border)] transition-colors"
          >
            내 지갑
          </a>
        </div>
      </div>

      {/* 마켓 통계 */}
      <MarketStats />

      {/* 시세 테이블 */}
      <MarketOverview />
    </div>
  );
}
