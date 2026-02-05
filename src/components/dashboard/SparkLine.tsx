'use client';

import { useEffect, useRef } from 'react';

interface SparkLineProps {
  data: number[];
  width?: number;
  height?: number;
  color: string;
  fillColor?: string;
}

export default function SparkLine({ data, width = 120, height = 40, color, fillColor }: SparkLineProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || data.length < 2) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.scale(dpr, dpr);

    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;
    const pad = 2;

    const points: [number, number][] = data.map((v, i) => [
      pad + (i / (data.length - 1)) * (width - pad * 2),
      pad + (1 - (v - min) / range) * (height - pad * 2),
    ]);

    // 그라데이션 채우기
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    const fill = fillColor || color;
    gradient.addColorStop(0, fill + '30');
    gradient.addColorStop(1, fill + '05');

    ctx.beginPath();
    ctx.moveTo(points[0][0], height);
    points.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.lineTo(points[points.length - 1][0], height);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();

    // 라인
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) {
      const cpx = (points[i - 1][0] + points[i][0]) / 2;
      ctx.quadraticCurveTo(points[i - 1][0], points[i - 1][1], cpx, (points[i - 1][1] + points[i][1]) / 2);
    }
    ctx.lineTo(points[points.length - 1][0], points[points.length - 1][1]);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 끝점 도트
    const lastP = points[points.length - 1];
    ctx.beginPath();
    ctx.arc(lastP[0], lastP[1], 2.5, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();

    // 글로우
    ctx.beginPath();
    ctx.arc(lastP[0], lastP[1], 5, 0, Math.PI * 2);
    ctx.fillStyle = color + '40';
    ctx.fill();
  }, [data, width, height, color, fillColor]);

  return <canvas ref={canvasRef} className="block" />;
}
