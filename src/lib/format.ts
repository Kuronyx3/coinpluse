// 숫자 포맷팅 유틸리티

export function formatKrw(value: number): string {
  if (value >= 1000000) {
    return value.toLocaleString('ko-KR');
  }
  if (value >= 100) {
    return value.toLocaleString('ko-KR', { maximumFractionDigits: 0 });
  }
  return value.toLocaleString('ko-KR', { maximumFractionDigits: 2 });
}

export function formatPrice(value: number): string {
  return '₩' + formatKrw(value);
}

export function formatPercent(value: number): string {
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}

export function formatVolume(value: number): string {
  if (value >= 1000000000000) {
    return (value / 1000000000000).toFixed(1) + '조';
  }
  if (value >= 100000000) {
    return (value / 100000000).toFixed(0) + '억';
  }
  if (value >= 10000) {
    return (value / 10000).toFixed(0) + '만';
  }
  return value.toLocaleString('ko-KR');
}

export function formatAmount(value: number): string {
  if (value >= 1) return value.toFixed(4);
  if (value >= 0.01) return value.toFixed(6);
  return value.toFixed(8);
}

export function formatTime(timestamp: number): string {
  const d = new Date(timestamp);
  return d.toLocaleTimeString('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

export function formatDate(timestamp: number): string {
  const d = new Date(timestamp);
  return d.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}
