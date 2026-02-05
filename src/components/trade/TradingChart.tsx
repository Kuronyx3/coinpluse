'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { getMarketEngine } from '@/lib/market-engine';
import { useStore } from '@/store/useStore';
import { Candle } from '@/types';
import { formatKrw } from '@/lib/format';

export default function TradingChart() {
  const { selectedCoinId } = useStore();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [candles, setCandles] = useState<Candle[]>([]);
  const [hoveredCandle, setHoveredCandle] = useState<Candle | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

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

    // 배경
    ctx.fillStyle = '#181a20';
    ctx.fillRect(0, 0, w, h);

    const padding = { top: 20, right: 70, bottom: 30, left: 10 };
    const chartW = w - padding.left - padding.right;
    const chartH = h - padding.top - padding.bottom;

    const displayCandles = candles.slice(-80);
    if (displayCandles.length === 0) return;

    const minPrice = Math.min(...displayCandles.map((c) => c.low)) * 0.999;
    const maxPrice = Math.max(...displayCandles.map((c) => c.high)) * 1.001;
    const priceRange = maxPrice - minPrice;

    const candleWidth = chartW / displayCandles.length;
    const bodyWidth = Math.max(candleWidth * 0.6, 2);

    const toY = (price: number) => padding.top + chartH - ((price - minPrice) / priceRange) * chartH;

    // 그리드 라인
    ctx.strokeStyle = '#1e232920';
    ctx.lineWidth = 1;
    const gridLines = 5;
    for (let i = 0; i <= gridLines; i++) {
      const y = padding.top + (chartH / gridLines) * i;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(w - padding.right, y);
      ctx.stroke();

      // 가격 라벨
      const price = maxPrice - (priceRange / gridLines) * i;
      ctx.fillStyle = '#848e9c';
      ctx.font = '10px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(formatKrw(price), w - padding.right + 5, y + 3);
    }

    // 캔들스틱
    displayCandles.forEach((candle, i) => {
      const x = padding.left + i * candleWidth + candleWidth / 2;
      const isUp = candle.close >= candle.open;
      const color = isUp ? '#0ecb81' : '#f6465d';

      const openY = toY(candle.open);
      const closeY = toY(candle.close);
      const highY = toY(candle.high);
      const lowY = toY(candle.low);

      // 위크 (심지)
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, highY);
      ctx.lineTo(x, lowY);
      ctx.stroke();

      // 바디
      ctx.fillStyle = color;
      const bodyTop = Math.min(openY, closeY);
      const bodyHeight = Math.max(Math.abs(closeY - openY), 1);
      ctx.fillRect(x - bodyWidth / 2, bodyTop, bodyWidth, bodyHeight);
    });

    // 현재가 라인
    const lastCandle = displayCandles[displayCandles.length - 1];
    if (lastCandle) {
      const lastY = toY(lastCandle.close);
      const isUp = lastCandle.close >= lastCandle.open;

      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = isUp ? '#0ecb81' : '#f6465d';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padding.left, lastY);
      ctx.lineTo(w - padding.right, lastY);
      ctx.stroke();
      ctx.setLineDash([]);

      // 현재가 라벨
      ctx.fillStyle = isUp ? '#0ecb81' : '#f6465d';
      ctx.fillRect(w - padding.right, lastY - 10, padding.right, 20);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(formatKrw(lastCandle.close), w - padding.right + 4, lastY + 4);
    }

    // 볼륨 바
    const maxVol = Math.max(...displayCandles.map((c) => c.volume));
    const volH = chartH * 0.15;
    displayCandles.forEach((candle, i) => {
      const x = padding.left + i * candleWidth + candleWidth / 2;
      const isUp = candle.close >= candle.open;
      const barH = (candle.volume / maxVol) * volH;

      ctx.fillStyle = isUp ? 'rgba(14, 203, 129, 0.3)' : 'rgba(246, 70, 93, 0.3)';
      ctx.fillRect(
        x - bodyWidth / 2,
        padding.top + chartH - barH,
        bodyWidth,
        barH
      );
    });

    // 크로스헤어
    if (hoveredCandle) {
      ctx.setLineDash([2, 2]);
      ctx.strokeStyle = 'rgba(132, 142, 156, 0.5)';
      ctx.lineWidth = 1;

      ctx.beginPath();
      ctx.moveTo(mousePos.x, padding.top);
      ctx.lineTo(mousePos.x, h - padding.bottom);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(padding.left, mousePos.y);
      ctx.lineTo(w - padding.right, mousePos.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }, [candles, hoveredCandle, mousePos]);

  useEffect(() => {
    drawChart();
    const handleResize = () => drawChart();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [drawChart]);

  const handleMouseMove = (e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setMousePos({ x, y });

    const displayCandles = candles.slice(-80);
    const padding = { left: 10, right: 70 };
    const chartW = rect.width - padding.left - padding.right;
    const candleWidth = chartW / displayCandles.length;
    const idx = Math.floor((x - padding.left) / candleWidth);

    if (idx >= 0 && idx < displayCandles.length) {
      setHoveredCandle(displayCandles[idx]);
    } else {
      setHoveredCandle(null);
    }
  };

  return (
    <div className="bg-[var(--color-card)] rounded-lg border border-[var(--color-border)] overflow-hidden">
      {/* OHLCV 정보 */}
      {hoveredCandle && (
        <div className="flex gap-4 px-3 py-1.5 text-xs font-mono border-b border-[var(--color-border)]">
          <span className="text-[var(--color-muted)]">
            O <span className="text-[var(--color-foreground)]">{formatKrw(hoveredCandle.open)}</span>
          </span>
          <span className="text-[var(--color-muted)]">
            H <span className="ticker-up">{formatKrw(hoveredCandle.high)}</span>
          </span>
          <span className="text-[var(--color-muted)]">
            L <span className="ticker-down">{formatKrw(hoveredCandle.low)}</span>
          </span>
          <span className="text-[var(--color-muted)]">
            C <span className={hoveredCandle.close >= hoveredCandle.open ? 'ticker-up' : 'ticker-down'}>
              {formatKrw(hoveredCandle.close)}
            </span>
          </span>
        </div>
      )}
      <div
        ref={containerRef}
        className="w-full h-[400px] cursor-crosshair"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHoveredCandle(null)}
      >
        <canvas ref={canvasRef} />
      </div>
    </div>
  );
}
