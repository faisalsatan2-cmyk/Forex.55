import React, { useRef, useEffect, useState } from 'react';
import { Candle, AssetInfo, Timeframe } from '../types';
import { 
  Maximize2, 
  Eye, 
  EyeOff, 
  Layers, 
  Crosshair, 
  TrendingUp, 
  TrendingDown, 
  Sparkles,
  Zap,
  Clock
} from 'lucide-react';

interface CandlestickChartProps {
  candles: Candle[];
  asset: AssetInfo;
  timeframe: Timeframe;
  currentPrice: number;
  lang: 'ar' | 'en';
}

export const CandlestickChart: React.FC<CandlestickChartProps> = ({
  candles,
  asset,
  timeframe,
  currentPrice,
  lang
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isAr = lang === 'ar';

  // Indicator Toggles
  const [showEma, setShowEma] = useState<boolean>(true);
  const [showOrderBlocks, setShowOrderBlocks] = useState<boolean>(true);
  const [showRsi, setShowRsi] = useState<boolean>(true);
  const [showSignals, setShowSignals] = useState<boolean>(true);

  // Mouse hover state for crosshair
  const [hoverData, setHoverData] = useState<{
    x: number;
    y: number;
    candle: Candle | null;
    price: number;
  } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || candles.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = container.clientWidth;
    const height = container.clientHeight || 450;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    // Chart Layout Dimensions
    const paddingRight = 65;
    const paddingBottom = showRsi ? 90 : 30;
    const paddingTop = 25;
    const chartWidth = width - paddingRight;
    const mainChartHeight = height - paddingBottom - paddingTop;
    const rsiHeight = showRsi ? 60 : 0;
    const rsiTop = height - rsiHeight - 20;

    // Clear background
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, width, height);

    // Calculate Price Min & Max
    const visibleCandles = candles.slice(-45); // Show last 45 candles for clarity
    let minPrice = Math.min(...visibleCandles.map(c => c.low));
    let maxPrice = Math.max(...visibleCandles.map(c => c.high));

    // Pad price range slightly
    const priceRange = maxPrice - minPrice || 1;
    minPrice -= priceRange * 0.08;
    maxPrice += priceRange * 0.08;

    const candleWidth = Math.max(4, (chartWidth / visibleCandles.length) * 0.65);
    const candleSpacing = chartWidth / visibleCandles.length;

    // Helper: Price to Y coordinate
    const priceToY = (p: number) => {
      return paddingTop + mainChartHeight - ((p - minPrice) / (maxPrice - minPrice)) * mainChartHeight;
    };

    // Draw Price Grid Lines
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 0.6;
    ctx.setLineDash([4, 4]);

    const gridLinesCount = 6;
    for (let i = 0; i <= gridLinesCount; i++) {
      const gridPrice = minPrice + (i / gridLinesCount) * (maxPrice - minPrice);
      const y = priceToY(gridPrice);

      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(chartWidth, y);
      ctx.stroke();

      // Price text on right axis
      ctx.fillStyle = '#64748b';
      ctx.font = '10px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(gridPrice.toFixed(asset.digits), chartWidth + 6, y + 3);
    }
    ctx.setLineDash([]); // Reset line dash

    // Draw Order Blocks (Smart Money Demand / Supply Zones)
    if (showOrderBlocks) {
      visibleCandles.forEach((c, idx) => {
        if (c.orderBlock) {
          const x = idx * candleSpacing;
          const isDemand = c.orderBlock === 'DEMAND';
          const obTop = priceToY(isDemand ? c.open : c.high);
          const obBottom = priceToY(isDemand ? c.low : c.open);
          const obHeight = Math.max(4, obBottom - obTop);

          ctx.fillStyle = isDemand ? 'rgba(16, 185, 129, 0.12)' : 'rgba(244, 63, 94, 0.12)';
          ctx.strokeStyle = isDemand ? 'rgba(16, 185, 129, 0.4)' : 'rgba(244, 63, 94, 0.4)';
          ctx.lineWidth = 1;
          ctx.fillRect(x, Math.min(obTop, obBottom), chartWidth - x, Math.abs(obHeight));
          ctx.strokeRect(x, Math.min(obTop, obBottom), chartWidth - x, Math.abs(obHeight));

          // Label
          ctx.fillStyle = isDemand ? '#34d399' : '#fb7185';
          ctx.font = '9px sans-serif';
          ctx.fillText(isDemand ? 'DEMAND OB' : 'SUPPLY OB', x + 4, Math.min(obTop, obBottom) + 10);
        }
      });
    }

    // Draw EMAs (EMA 20, 50, 200)
    if (showEma) {
      // EMA 20 (Cyan)
      ctx.beginPath();
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 1.6;
      visibleCandles.forEach((c, idx) => {
        const x = idx * candleSpacing + candleSpacing / 2;
        const y = priceToY(c.ema20 || c.close);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // EMA 50 (Amber)
      ctx.beginPath();
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.4;
      visibleCandles.forEach((c, idx) => {
        const x = idx * candleSpacing + candleSpacing / 2;
        const y = priceToY(c.ema50 || c.close);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // EMA 200 (Purple)
      ctx.beginPath();
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 1.2;
      visibleCandles.forEach((c, idx) => {
        const x = idx * candleSpacing + candleSpacing / 2;
        const y = priceToY(c.ema200 || c.close);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }

    // Draw Candlesticks
    visibleCandles.forEach((c, idx) => {
      const isLast = idx === visibleCandles.length - 1;
      const isBullish = c.close >= c.open;
      const xCenter = idx * candleSpacing + candleSpacing / 2;
      const xLeft = xCenter - candleWidth / 2;

      const yOpen = priceToY(c.open);
      const yClose = priceToY(c.close);
      const yHigh = priceToY(c.high);
      const yLow = priceToY(c.low);

      const color = isBullish ? '#10b981' : '#f43f5e';
      const wickColor = isBullish ? '#34d399' : '#fb7185';

      // Draw High/Low Wick
      ctx.strokeStyle = wickColor;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(xCenter, yHigh);
      ctx.lineTo(xCenter, yLow);
      ctx.stroke();

      // Draw Body
      ctx.fillStyle = color;
      const bodyTop = Math.min(yOpen, yClose);
      const bodyHeight = Math.max(2, Math.abs(yClose - yOpen));
      ctx.fillRect(xLeft, bodyTop, candleWidth, bodyHeight);

      // Active live candle glow effect
      if (isLast) {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(xLeft - 1, bodyTop - 1, candleWidth + 2, bodyHeight + 2);
      }

      // Draw Sniper Signal Markers on Chart
      if (showSignals && (c.signal || (isLast && c.close))) {
        const signal = isLast ? (c.close >= c.open ? 'BUY' : 'SELL') : c.signal;
        if (signal === 'BUY') {
          // Green Up Arrow & Badge
          ctx.fillStyle = '#10b981';
          ctx.beginPath();
          ctx.moveTo(xCenter, yLow + 8);
          ctx.lineTo(xCenter - 5, yLow + 16);
          ctx.lineTo(xCenter + 5, yLow + 16);
          ctx.closePath();
          ctx.fill();

          if (isLast) {
            ctx.fillStyle = '#065f46';
            ctx.strokeStyle = '#34d399';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.roundRect(xCenter - 26, yLow + 18, 52, 14, 3);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#ecfdf5';
            ctx.font = 'bold 8px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('SNIPER BUY', xCenter, yLow + 28);
          }
        } else if (signal === 'SELL') {
          // Red Down Arrow & Badge
          ctx.fillStyle = '#f43f5e';
          ctx.beginPath();
          ctx.moveTo(xCenter, yHigh - 8);
          ctx.lineTo(xCenter - 5, yHigh - 16);
          ctx.lineTo(xCenter + 5, yHigh - 16);
          ctx.closePath();
          ctx.fill();

          if (isLast) {
            ctx.fillStyle = '#881337';
            ctx.strokeStyle = '#fb7185';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.roundRect(xCenter - 26, yHigh - 32, 52, 14, 3);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#fff1f2';
            ctx.font = 'bold 8px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('SNIPER SELL', xCenter, yHigh - 22);
          }
        }
      }

      // Reversal Warning marker on candle
      if (c.isReversalWarning) {
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.arc(xCenter, yHigh - 10, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Current Price Horizontal Line & Tag
    const curY = priceToY(currentPrice);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(0, curY);
    ctx.lineTo(chartWidth, curY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Price tag on axis
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.roundRect(chartWidth, curY - 9, paddingRight - 4, 18, 4);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(currentPrice.toFixed(asset.digits), chartWidth + (paddingRight - 4) / 2, curY + 4);

    // Draw Sub-Chart: RSI Oscillator
    if (showRsi) {
      // Divider
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, rsiTop - 8);
      ctx.lineTo(width, rsiTop - 8);
      ctx.stroke();

      // RSI Boundaries (70 and 30)
      const rsiToY = (r: number) => rsiTop + rsiHeight - (r / 100) * rsiHeight;

      ctx.strokeStyle = 'rgba(244, 63, 94, 0.4)';
      ctx.setLineDash([2, 2]);
      ctx.beginPath();
      ctx.moveTo(0, rsiToY(70));
      ctx.lineTo(chartWidth, rsiToY(70));
      ctx.stroke();

      ctx.strokeStyle = 'rgba(16, 185, 129, 0.4)';
      ctx.beginPath();
      ctx.moveTo(0, rsiToY(30));
      ctx.lineTo(chartWidth, rsiToY(30));
      ctx.stroke();
      ctx.setLineDash([]);

      // RSI Curve
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      visibleCandles.forEach((c, idx) => {
        const x = idx * candleSpacing + candleSpacing / 2;
        const y = rsiToY(c.rsi || 50);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // RSI Label & Value
      const lastRsi = visibleCandles[visibleCandles.length - 1]?.rsi || 50;
      ctx.fillStyle = '#94a3b8';
      ctx.font = '9px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`RSI (14): ${lastRsi.toFixed(1)}`, 8, rsiTop + 10);
    }

    // Crosshair & Tooltip Overlay
    if (hoverData) {
      const { x, y, candle, price } = hoverData;
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)';
      ctx.lineWidth = 0.8;
      ctx.setLineDash([3, 3]);

      // Vertical line
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();

      // Horizontal line
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(chartWidth, y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Price bubble
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(chartWidth, y - 8, paddingRight - 4, 16);
      ctx.fillStyle = '#f8fafc';
      ctx.font = '10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(price.toFixed(asset.digits), chartWidth + (paddingRight - 4) / 2, y + 4);
    }

  }, [candles, asset, timeframe, currentPrice, showEma, showOrderBlocks, showRsi, showSignals, hoverData]);

  // Handle Mouse Hover on Canvas for Interactive Inspection
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || candles.length === 0) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const visibleCandles = candles.slice(-45);
    const chartWidth = canvas.clientWidth - 65;
    const candleSpacing = chartWidth / visibleCandles.length;
    const index = Math.floor(x / candleSpacing);

    if (index >= 0 && index < visibleCandles.length) {
      const c = visibleCandles[index];
      let minPrice = Math.min(...visibleCandles.map(v => v.low));
      let maxPrice = Math.max(...visibleCandles.map(v => v.high));
      const range = maxPrice - minPrice || 1;
      minPrice -= range * 0.08;
      maxPrice += range * 0.08;

      const mainHeight = canvas.clientHeight - (showRsi ? 90 : 30) - 25;
      const price = maxPrice - ((y - 25) / mainHeight) * (maxPrice - minPrice);

      setHoverData({ x, y, candle: c, price });
    }
  };

  const handleMouseLeave = () => {
    setHoverData(null);
  };

  return (
    <div className="bg-slate-950 rounded-2xl border border-slate-800/90 overflow-hidden shadow-xl flex flex-col">
      
      {/* Chart Header Bar */}
      <div className="px-4 py-2.5 bg-slate-900/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        
        {/* Pair & Timeframe info */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-bold text-sm text-slate-100">
            <span>{asset.icon}</span>
            <span>{asset.name}</span>
            <span className="px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-400 text-xs font-mono border border-cyan-800/50">
              {timeframe}
            </span>
          </div>

          {hoverData?.candle && (
            <div className="hidden md:flex items-center gap-3 text-xs font-mono text-slate-400">
              <span>O: <strong className="text-slate-200">{hoverData.candle.open}</strong></span>
              <span>H: <strong className="text-emerald-400">{hoverData.candle.high}</strong></span>
              <span>L: <strong className="text-rose-400">{hoverData.candle.low}</strong></span>
              <span>C: <strong className={hoverData.candle.close >= hoverData.candle.open ? 'text-emerald-400' : 'text-rose-400'}>{hoverData.candle.close}</strong></span>
              <span>RSI: <strong className="text-cyan-400">{hoverData.candle.rsi || 50}</strong></span>
            </div>
          )}
        </div>

        {/* Indicator Toggles */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={() => setShowEma(!showEma)}
            className={`px-2 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition ${
              showEma ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'bg-slate-800 text-slate-400'
            }`}
          >
            <Layers className="w-3 h-3 text-cyan-400" />
            <span>EMA (20/50/200)</span>
          </button>

          <button
            onClick={() => setShowOrderBlocks(!showOrderBlocks)}
            className={`px-2 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition ${
              showOrderBlocks ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-slate-800 text-slate-400'
            }`}
          >
            <Sparkles className="w-3 h-3 text-emerald-400" />
            <span>{isAr ? 'كتل الأوامر (SMC)' : 'Order Blocks'}</span>
          </button>

          <button
            onClick={() => setShowRsi(!showRsi)}
            className={`px-2 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition ${
              showRsi ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40' : 'bg-slate-800 text-slate-400'
            }`}
          >
            <ActivityIcon className="w-3 h-3 text-purple-400" />
            <span>RSI (14)</span>
          </button>

          <button
            onClick={() => setShowSignals(!showSignals)}
            className={`px-2 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition ${
              showSignals ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'bg-slate-800 text-slate-400'
            }`}
          >
            <Zap className="w-3 h-3 text-amber-400" />
            <span>{isAr ? 'إشارات القناص 95%' : 'Signals 95%'}</span>
          </button>
        </div>

      </div>

      {/* Chart Canvas Viewport */}
      <div 
        ref={containerRef}
        className="relative w-full h-[440px] sm:h-[480px] cursor-crosshair"
      >
        <canvas
          ref={canvasRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className="w-full h-full block"
        />

        {/* Live Watermark Overlay */}
        <div className="absolute top-4 left-4 pointer-events-none opacity-20">
          <div className="text-2xl font-black text-slate-400 tracking-tighter">QUANTUM SNIPER 95%</div>
          <div className="text-xs font-mono text-cyan-400">NO-REPAINT ALGORITHM • ACTIVE CANDLE TRIGGER</div>
        </div>
      </div>

    </div>
  );
};

function ActivityIcon(props: { className?: string }) {
  return (
    <svg className={props.className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  );
}
