'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { getMarketEngine } from '@/lib/market-engine';
import { useStore } from '@/store/useStore';
import { Candle } from '@/types';
import { formatKrw } from '@/lib/format';
import { COIN_MAP } from '@/data/coins';

type TimeFrame = '1h' | '4h' | '1d';

function calcMA(data: Candle[], period: number): (number | null)[] {
  return data.map((_, i) => {
    if (i < period - 1) return null;
    let sum = 0;
    for (let j = i - period + 1; j <= i; j++) sum += data[j].close;
    return sum / period;
  });
}

function calcBollingerBands(data: Candle[], period: number = 20, mult: number = 2) {
  const ma = calcMA(data, period);
  return data.map((_, i) => {
    if (ma[i] === null) return { upper: null, middle: null, lower: null };
    let sumSq = 0;
    for (let j = i - period + 1; j <= i; j++) {
      sumSq += Math.pow(data[j].close - ma[i]!, 2);
    }
    const std = Math.sqrt(sumSq / period);
    return {
      upper: ma[i]! + mult * std,
      middle: ma[i],
      lower: ma[i]! - mult * std,
    };
  });
}

export default function TradingChart() {
  const { selectedCoinId } = useStore();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [candles, setCandles] = useState<Candle[]>([]);
  const [hoveredCandle, setHoveredCandle] = useState<Candle | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number>(-1);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [timeFrame, setTimeFrame] = useState<TimeFrame>('1h');
  const [showMA, setShowMA] = useState(true);
  const [showBB, setShowBB] = useState(false);

  const coin = COIN_MAP.get(selectedCoinId);

  useEffect(() => {
    const engine = getMarketEngine();
    const update = () => setCandles([...engine.getCandles(selectedCoinId)]);
    update();
    const interval = setInterval(update, 2000);
    return () => clearInterval(interval);
  }, [selectedCoinId]);

  const drawChart = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || candles.length === 0) return;

    const rect = container.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    canvas.style.width = rect.width + 'px';
    canvas.style.height = rect.height + 'px';

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.scale(dpr, dpr);
    const w = rect.width;
    const h = rect.height;

    // 배경 그라데이션
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, '#181a20');
    bgGrad.addColorStop(1, '#0f1114');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    const padding = { top: 30, right: 80, bottom: 40, left: 12 };
    const chartW = w - padding.left - padding.right;
    const volAreaH = 60;
    const chartH = h - padding.top - padding.bottom - volAreaH;

    const displayCount = timeFrame === '1d' ? 60 : timeFrame === '4h' ? 50 : 80;
    const displayCandles = candles.slice(-displayCount);
    if (displayCandles.length === 0) return;

    // 볼린저 밴드 계산 (최소/최대에 포함)
    const bb = showBB ? calcBollingerBands(displayCandles) : [];
    let allPrices = displayCandles.flatMap((c) => [c.high, c.low]);
    if (showBB) {
      bb.forEach((b) => {
        if (b.upper !== null) allPrices.push(b.upper);
        if (b.lower !== null) allPrices.push(b.lower);
      });
    }

    const minPrice = Math.min(...allPrices) * 0.998;
    const maxPrice = Math.max(...allPrices) * 1.002;
    const priceRange = maxPrice - minPrice;

    const candleWidth = chartW / displayCandles.length;
    const bodyWidth = Math.max(Math.min(candleWidth * 0.65, 14), 2);

    const toY = (price: number) => padding.top + chartH - ((price - minPrice) / priceRange) * chartH;
    const toX = (i: number) => padding.left + i * candleWidth + candleWidth / 2;

    // ===== 그리드 라인 =====
    const gridLines = 6;
    for (let i = 0; i <= gridLines; i++) {
      const y = padding.top + (chartH / gridLines) * i;
      ctx.strokeStyle = 'rgba(43, 49, 57, 0.6)';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(w - padding.right, y);
      ctx.stroke();

      // 가격 라벨
      const price = maxPrice - (priceRange / gridLines) * i;
      ctx.fillStyle = '#5a6370';
      ctx.font = '10px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(formatKrw(price), w - padding.right + 8, y + 3);
    }

    // 시간 라벨
    const timeInterval = Math.max(Math.floor(displayCandles.length / 6), 1);
    displayCandles.forEach((candle, i) => {
      if (i % timeInterval === 0) {
        const x = toX(i);
        const d = new Date(candle.time * 1000);
        const label = `${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getDate().toString().padStart(2, '0')} ${d.getHours().toString().padStart(2, '0')}:00`;

        ctx.strokeStyle = 'rgba(43, 49, 57, 0.3)';
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(x, padding.top);
        ctx.lineTo(x, h - padding.bottom);
        ctx.stroke();

        ctx.fillStyle = '#5a6370';
        ctx.font = '9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(label, x, h - padding.bottom + 14);
      }
    });

    // ===== 볼린저 밴드 =====
    if (showBB && bb.length > 0) {
      // 밴드 영역 채우기
      ctx.beginPath();
      let started = false;
      for (let i = 0; i < bb.length; i++) {
        if (bb[i].upper !== null) {
          const x = toX(i);
          if (!started) { ctx.moveTo(x, toY(bb[i].upper!)); started = true; }
          else ctx.lineTo(x, toY(bb[i].upper!));
        }
      }
      for (let i = bb.length - 1; i >= 0; i--) {
        if (bb[i].lower !== null) ctx.lineTo(toX(i), toY(bb[i].lower!));
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(100, 130, 200, 0.06)';
      ctx.fill();

      // 상단선
      ctx.beginPath();
      started = false;
      bb.forEach((b, i) => {
        if (b.upper !== null) {
          const x = toX(i);
          if (!started) { ctx.moveTo(x, toY(b.upper!)); started = true; }
          else ctx.lineTo(x, toY(b.upper!));
        }
      });
      ctx.strokeStyle = 'rgba(100, 130, 200, 0.3)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // 하단선
      ctx.beginPath();
      started = false;
      bb.forEach((b, i) => {
        if (b.lower !== null) {
          const x = toX(i);
          if (!started) { ctx.moveTo(x, toY(b.lower!)); started = true; }
          else ctx.lineTo(x, toY(b.lower!));
        }
      });
      ctx.strokeStyle = 'rgba(100, 130, 200, 0.3)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // ===== 이동평균선 =====
    if (showMA) {
      const ma5 = calcMA(displayCandles, 5);
      const ma20 = calcMA(displayCandles, 20);

      // MA5 (노란색)
      ctx.beginPath();
      let started = false;
      ma5.forEach((v, i) => {
        if (v !== null) {
          const x = toX(i);
          if (!started) { ctx.moveTo(x, toY(v)); started = true; }
          else ctx.lineTo(x, toY(v));
        }
      });
      ctx.strokeStyle = '#f0b90b';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // MA20 (보라색)
      ctx.beginPath();
      started = false;
      ma20.forEach((v, i) => {
        if (v !== null) {
          const x = toX(i);
          if (!started) { ctx.moveTo(x, toY(v)); started = true; }
          else ctx.lineTo(x, toY(v));
        }
      });
      ctx.strokeStyle = '#9b59b6';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    // ===== 캔들스틱 =====
    displayCandles.forEach((candle, i) => {
      const x = toX(i);
      const isUp = candle.close >= candle.open;
      const upColor = '#0ecb81';
      const downColor = '#f6465d';
      const color = isUp ? upColor : downColor;

      const openY = toY(candle.open);
      const closeY = toY(candle.close);
      const highY = toY(candle.high);
      const lowY = toY(candle.low);

      // 심지
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, highY);
      ctx.lineTo(x, lowY);
      ctx.stroke();

      // 바디
      const bodyTop = Math.min(openY, closeY);
      const bodyHeight = Math.max(Math.abs(closeY - openY), 1);

      if (isUp) {
        // 양봉: 테두리만
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.strokeRect(x - bodyWidth / 2, bodyTop, bodyWidth, bodyHeight);
        ctx.fillStyle = '#181a20';
        ctx.fillRect(x - bodyWidth / 2 + 0.5, bodyTop + 0.5, bodyWidth - 1, bodyHeight - 1);
      } else {
        // 음봉: 채우기
        ctx.fillStyle = color;
        ctx.fillRect(x - bodyWidth / 2, bodyTop, bodyWidth, bodyHeight);
      }

      // hover 하이라이트
      if (i === hoveredIdx) {
        ctx.fillStyle = 'rgba(255,255,255,0.05)';
        ctx.fillRect(x - candleWidth / 2, padding.top, candleWidth, chartH);
      }
    });

    // ===== 현재가 라인 =====
    const lastCandle = displayCandles[displayCandles.length - 1];
    if (lastCandle) {
      const lastY = toY(lastCandle.close);
      const isUp = lastCandle.close >= lastCandle.open;
      const lineColor = isUp ? '#0ecb81' : '#f6465d';

      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = lineColor + '80';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padding.left, lastY);
      ctx.lineTo(w - padding.right, lastY);
      ctx.stroke();
      ctx.setLineDash([]);

      // 현재가 라벨 (둥근 모서리)
      const labelW = 74;
      const labelH = 20;
      const lx = w - padding.right + 2;
      const ly = lastY - labelH / 2;
      ctx.beginPath();
      ctx.roundRect(lx, ly, labelW, labelH, 3);
      ctx.fillStyle = lineColor;
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(formatKrw(lastCandle.close), lx + labelW / 2, lastY + 4);
    }

    // ===== 볼륨 바 =====
    const maxVol = Math.max(...displayCandles.map((c) => c.volume));
    const volBaseY = h - padding.bottom;
    displayCandles.forEach((candle, i) => {
      const x = toX(i);
      const isUp = candle.close >= candle.open;
      const barH = (candle.volume / maxVol) * volAreaH;

      const volGrad = ctx.createLinearGradient(0, volBaseY - barH, 0, volBaseY);
      if (isUp) {
        volGrad.addColorStop(0, 'rgba(14, 203, 129, 0.4)');
        volGrad.addColorStop(1, 'rgba(14, 203, 129, 0.1)');
      } else {
        volGrad.addColorStop(0, 'rgba(246, 70, 93, 0.4)');
        volGrad.addColorStop(1, 'rgba(246, 70, 93, 0.1)');
      }

      ctx.fillStyle = volGrad;
      ctx.fillRect(x - bodyWidth / 2, volBaseY - barH, bodyWidth, barH);
    });

    // "Vol" 라벨
    ctx.fillStyle = '#5a6370';
    ctx.font = '9px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('VOL', padding.left, volBaseY - volAreaH + 10);

    // ===== 크로스헤어 =====
    if (hoveredCandle && mousePos.x > padding.left && mousePos.x < w - padding.right) {
      ctx.setLineDash([2, 3]);
      ctx.strokeStyle = 'rgba(132, 142, 156, 0.4)';
      ctx.lineWidth = 0.5;

      // 세로선
      ctx.beginPath();
      ctx.moveTo(mousePos.x, padding.top);
      ctx.lineTo(mousePos.x, h - padding.bottom);
      ctx.stroke();

      // 가로선
      ctx.beginPath();
      ctx.moveTo(padding.left, mousePos.y);
      ctx.lineTo(w - padding.right, mousePos.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // 가로선 가격 라벨
      const hoverPrice = maxPrice - ((mousePos.y - padding.top) / chartH) * priceRange;
      if (hoverPrice > 0) {
        const hlW = 74;
        const hlH = 18;
        ctx.beginPath();
        ctx.roundRect(w - padding.right + 2, mousePos.y - hlH / 2, hlW, hlH, 3);
        ctx.fillStyle = '#2b3139';
        ctx.fill();
        ctx.fillStyle = '#eaecef';
        ctx.font = '9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(formatKrw(hoverPrice), w - padding.right + 2 + hlW / 2, mousePos.y + 3);
      }
    }

    // ===== MA 범례 =====
    if (showMA) {
      const legendY = padding.top + 12;
      ctx.font = '10px monospace';
      ctx.textAlign = 'left';

      ctx.fillStyle = '#f0b90b';
      ctx.fillText('MA5', padding.left + 4, legendY);

      const ma5Val = calcMA(displayCandles, 5);
      const lastMa5 = ma5Val[ma5Val.length - 1];
      if (lastMa5) {
        ctx.fillStyle = '#f0b90b90';
        ctx.fillText(formatKrw(lastMa5), padding.left + 30, legendY);
      }

      ctx.fillStyle = '#9b59b6';
      ctx.fillText('MA20', padding.left + 120, legendY);

      const ma20Val = calcMA(displayCandles, 20);
      const lastMa20 = ma20Val[ma20Val.length - 1];
      if (lastMa20) {
        ctx.fillStyle = '#9b59b690';
        ctx.fillText(formatKrw(lastMa20), padding.left + 155, legendY);
      }
    }
  }, [candles, hoveredCandle, hoveredIdx, mousePos, timeFrame, showMA, showBB, selectedCoinId]);

  useEffect(() => {
    drawChart();
    const handleResize = () => drawChart();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [drawChart]);

  const handleMouseMove = (e: React.MouseEvent) => {
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setMousePos({ x, y });

    const displayCount = timeFrame === '1d' ? 60 : timeFrame === '4h' ? 50 : 80;
    const displayCandles = candles.slice(-displayCount);
    const padding = { left: 12, right: 80 };
    const chartW = rect.width - padding.left - padding.right;
    const candleWidth = chartW / displayCandles.length;
    const idx = Math.floor((x - padding.left) / candleWidth);

    if (idx >= 0 && idx < displayCandles.length) {
      setHoveredCandle(displayCandles[idx]);
      setHoveredIdx(idx);
    } else {
      setHoveredCandle(null);
      setHoveredIdx(-1);
    }
  };

  const displayCandle = hoveredCandle || (candles.length > 0 ? candles[candles.length - 1] : null);
  const isDisplayUp = displayCandle ? displayCandle.close >= displayCandle.open : true;

  return (
    <div className="bg-[var(--color-card)] rounded-xl border border-[var(--color-border)] overflow-hidden">
      {/* 상단 정보 바 */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--color-border)]">
        {/* 코인 정보 + OHLCV */}
        <div className="flex items-center gap-4 flex-wrap">
          {coin && (
            <div className="flex items-center gap-2">
              <span
                className="text-lg font-bold"
                style={{ color: coin.color }}
              >
                {coin.icon}
              </span>
              <span className="font-bold text-sm">{coin.symbol}/KRW</span>
            </div>
          )}

          {displayCandle && (
            <div className="flex gap-3 text-[11px] font-mono">
              <span className="text-[var(--color-muted)]">
                O <span className="text-[var(--color-foreground)]">{formatKrw(displayCandle.open)}</span>
              </span>
              <span className="text-[var(--color-muted)]">
                H <span className="ticker-up">{formatKrw(displayCandle.high)}</span>
              </span>
              <span className="text-[var(--color-muted)]">
                L <span className="ticker-down">{formatKrw(displayCandle.low)}</span>
              </span>
              <span className="text-[var(--color-muted)]">
                C <span className={isDisplayUp ? 'ticker-up' : 'ticker-down'}>
                  {formatKrw(displayCandle.close)}
                </span>
              </span>
              <span className="text-[var(--color-muted)]">
                V <span className="text-[var(--color-foreground)]">{displayCandle.volume.toFixed(2)}</span>
              </span>
            </div>
          )}
        </div>

        {/* 컨트롤 */}
        <div className="flex items-center gap-2">
          {/* 타임프레임 */}
          <div className="flex gap-0.5 bg-[var(--color-background)] rounded-md p-0.5">
            {(['1h', '4h', '1d'] as TimeFrame[]).map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeFrame(tf)}
                className={`px-2.5 py-1 text-[10px] rounded font-medium transition-all ${
                  timeFrame === tf
                    ? 'bg-[var(--color-surface-hover)] text-[var(--color-foreground)]'
                    : 'text-[var(--color-muted)] hover:text-[var(--color-foreground)]'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>

          {/* 지표 토글 */}
          <div className="flex gap-1">
            <button
              onClick={() => setShowMA(!showMA)}
              className={`px-2 py-1 text-[10px] rounded font-medium transition-all ${
                showMA
                  ? 'bg-[#f0b90b20] text-[#f0b90b]'
                  : 'text-[var(--color-muted)] hover:text-[var(--color-foreground)]'
              }`}
            >
              MA
            </button>
            <button
              onClick={() => setShowBB(!showBB)}
              className={`px-2 py-1 text-[10px] rounded font-medium transition-all ${
                showBB
                  ? 'bg-[#627eea20] text-[#627eea]'
                  : 'text-[var(--color-muted)] hover:text-[var(--color-foreground)]'
              }`}
            >
              BB
            </button>
          </div>
        </div>
      </div>

      {/* 차트 캔버스 */}
      <div
        ref={containerRef}
        className="w-full h-[460px] cursor-crosshair"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => {
          setHoveredCandle(null);
          setHoveredIdx(-1);
        }}
      >
        <canvas ref={canvasRef} />
      </div>
    </div>
  );
}
