'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useStore } from '@/store/useStore';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('이메일과 비밀번호를 입력하세요.');
      return;
    }

    const success = login(email, password);
    if (success) {
      router.push('/');
    } else {
      setError('로그인에 실패했습니다.');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] p-8">
          {/* 헤더 */}
          <div className="text-center mb-8">
            <div className="w-12 h-12 bg-[var(--color-accent)] rounded-xl flex items-center justify-center font-bold text-black text-lg mx-auto mb-4">
              C+
            </div>
            <h1 className="text-2xl font-bold mb-2">로그인</h1>
            <p className="text-sm text-[var(--color-muted)]">CoinPluse 거래소에 오신 것을 환영합니다</p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-[var(--color-down-bg)] border border-[var(--color-down)] rounded-lg text-sm text-[var(--color-down)]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm text-[var(--color-muted)] mb-1.5 block">이메일</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com"
                className="w-full px-4 py-3 bg-[var(--color-background)] border border-[var(--color-border)] rounded-lg text-sm text-[var(--color-foreground)] placeholder:text-[var(--color-muted)] outline-none focus:border-[var(--color-accent)] transition-colors"
              />
            </div>

            <div>
              <label className="text-sm text-[var(--color-muted)] mb-1.5 block">비밀번호</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="비밀번호 입력"
                className="w-full px-4 py-3 bg-[var(--color-background)] border border-[var(--color-border)] rounded-lg text-sm text-[var(--color-foreground)] placeholder:text-[var(--color-muted)] outline-none focus:border-[var(--color-accent)] transition-colors"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-[var(--color-accent)] text-black rounded-lg font-bold text-sm hover:bg-[var(--color-accent-hover)] transition-colors"
            >
              로그인
            </button>
          </form>

          <div className="mt-4 text-center text-sm text-[var(--color-muted)]">
            <p className="mb-2 text-xs bg-[var(--color-surface-hover)] rounded-lg p-2">
              데모 모드: 아무 이메일/비밀번호로 로그인 가능합니다
            </p>
          </div>

          <div className="mt-6 text-center text-sm">
            <span className="text-[var(--color-muted)]">계정이 없으신가요? </span>
            <Link href="/auth/signup" className="text-[var(--color-accent)] hover:underline font-medium">
              회원가입
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
