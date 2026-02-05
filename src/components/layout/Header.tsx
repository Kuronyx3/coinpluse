'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useStore } from '@/store/useStore';

export default function Header() {
  const pathname = usePathname();
  const { isLoggedIn, user, logout } = useStore();

  const navItems = [
    { href: '/', label: '대시보드' },
    { href: '/trade', label: '거래소' },
    { href: '/wallet', label: '지갑' },
  ];

  return (
    <header className="bg-[var(--color-surface)] border-b border-[var(--color-border)] sticky top-0 z-50">
      <div className="max-w-[1920px] mx-auto px-4 h-14 flex items-center justify-between">
        {/* 로고 */}
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[var(--color-accent)] rounded-lg flex items-center justify-center font-bold text-black text-sm">
              C+
            </div>
            <span className="font-bold text-lg text-[var(--color-foreground)]">
              CoinPluse
            </span>
          </Link>

          {/* 네비게이션 */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  pathname === item.href
                    ? 'bg-[var(--color-accent)] text-black'
                    : 'text-[var(--color-muted)] hover:text-[var(--color-foreground)] hover:bg-[var(--color-surface-hover)]'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* 우측 */}
        <div className="flex items-center gap-3">
          {isLoggedIn ? (
            <>
              <span className="text-sm text-[var(--color-muted)]">
                {user?.name}
              </span>
              <button
                onClick={logout}
                className="px-3 py-1.5 text-sm text-[var(--color-muted)] hover:text-[var(--color-foreground)] transition-colors"
              >
                로그아웃
              </button>
            </>
          ) : (
            <>
              <Link
                href="/auth/login"
                className="px-4 py-1.5 text-sm text-[var(--color-foreground)] hover:text-[var(--color-accent)] transition-colors"
              >
                로그인
              </Link>
              <Link
                href="/auth/signup"
                className="px-4 py-1.5 text-sm bg-[var(--color-accent)] text-black rounded-lg font-medium hover:bg-[var(--color-accent-hover)] transition-colors"
              >
                회원가입
              </Link>
            </>
          )}
        </div>
      </div>

      {/* 모바일 네비게이션 */}
      <nav className="md:hidden flex border-t border-[var(--color-border)]">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex-1 text-center py-2.5 text-xs font-medium transition-colors ${
              pathname === item.href
                ? 'text-[var(--color-accent)] border-b-2 border-[var(--color-accent)]'
                : 'text-[var(--color-muted)]'
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
