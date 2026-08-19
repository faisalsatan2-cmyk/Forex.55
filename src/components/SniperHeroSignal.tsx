import React from 'react';
import { TradingSignal, AssetInfo } from '../types';
import { 
  TrendingUp, 
  TrendingDown, 
  Target, 
  ShieldAlert, 
  CheckCircle2, 
  Flame, 
  Clock, 
  Bot, 
  Zap, 
  Percent,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles
} from 'lucide-react';

interface SniperHeroSignalProps {
  signal: TradingSignal;
  asset: AssetInfo;
  currentPrice: number;
  candleCountdown: string;
  onExecuteTrade: (type: 'BUY' | 'SELL') => void;
  botEnabled: boolean;
  isExecuting: boolean;
  lang: 'ar' | 'en';
}

export const SniperHeroSignal: React.FC<SniperHeroSignalProps> = ({
  signal,
  asset,
  currentPrice,
  candleCountdown,
  onExecuteTrade,
  botEnabled,
  isExecuting,
  lang
}) => {
  const isAr = lang === 'ar';
  const isBuy = signal.type === 'BUY';
  const isSell = signal.type === 'SELL';

  const priceFormatted = currentPrice.toFixed(asset.digits);
  const entryFormatted = signal.entryPrice.toFixed(asset.digits);
  const slFormatted = signal.stopLoss.toFixed(asset.digits);
  const tp1Formatted = signal.takeProfit1.toFixed(asset.digits);
  const tp2Formatted = signal.takeProfit2.toFixed(asset.digits);
  const tp3Formatted = signal.takeProfit3.toFixed(asset.digits);

  return (
    <div 
      id="sniper-hero-card"
      className={`relative overflow-hidden rounded-2xl border p-4 sm:p-5 transition-all shadow-xl ${
        isBuy
          ? 'bg-gradient-to-b from-emerald-950/40 via-slate-900/90 to-slate-950/95 border-emerald-500/40 shadow-[0_0_30px_rgba(16,185,129,0.15)]'
          : 'bg-gradient-to-b from-rose-950/40 via-slate-900/90 to-slate-950/95 border-rose-500/40 shadow-[0_0_30px_rgba(244,63,94,0.15)]'
      }`}
    >
      {/* Background glow orb */}
      <div 
        className={`absolute -top-16 -right-16 w-48 h-48 rounded-full blur-3xl pointer-events-none opacity-20 ${
          isBuy ? 'bg-emerald-400' : 'bg-rose-500'
        }`} 
      />

      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        
        {/* Signal Status & Badge */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div 
            className={`flex items-center justify-center w-14 h-14 rounded-2xl border shadow-inner ${
              isBuy 
                ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-400' 
                : 'bg-rose-500/20 border-rose-400/60 text-rose-400'
            }`}
          >
            {isBuy ? (
              <TrendingUp className="w-8 h-8 animate-bounce" style={{ animationDuration: '2s' }} />
            ) : (
              <TrendingDown className="w-8 h-8 animate-bounce" style={{ animationDuration: '2s' }} />
            )}
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span 
                className={`px-3 py-1 rounded-xl text-xs sm:text-sm font-extrabold tracking-wide uppercase flex items-center gap-1.5 border shadow-sm ${
                  isBuy
                    ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                    : 'bg-rose-500 text-white border-rose-300'
                }`}
              >
                <Zap className="w-3.5 h-3.5 fill-current" />
                {isAr ? (isBuy ? 'إشارة شراء قناص 95%+' : 'إشارة بيع قناص 95%+') : (isBuy ? 'SNIPER STRONG BUY' : 'SNIPER STRONG SELL')}
              </span>

              <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-800/90 text-cyan-300 border border-cyan-500/30 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-cyan-400" />
                <span>{isAr ? 'داخل الشمعة الحالية' : 'Active Candle Trigger'}</span>
              </span>

              <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                <Percent className="w-3 h-3 text-amber-400" />
                <span>{isAr ? `دقة ${signal.confidence}%` : `${signal.confidence}% Accuracy`}</span>
              </span>
            </div>

            <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-400">
              <span className="font-semibold text-slate-200">{asset.nameAr}</span>
              <span>•</span>
              <span className="text-cyan-400 font-mono font-bold">فريم {signal.timeframe}</span>
              <span>•</span>
              <span className="flex items-center gap-1 font-mono text-slate-300">
                <Clock className="w-3 h-3 text-amber-400" />
                {isAr ? 'إغلاق الشمعة بعد:' : 'Candle Close:'} <strong className="text-amber-300">{candleCountdown}</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Live Price & Execution Buttons */}
        <div className="flex items-center gap-3 w-full lg:w-auto justify-between lg:justify-end">
          <div className="text-right lg:text-left">
            <div className="text-[11px] text-slate-400 font-medium">{isAr ? 'السعر اللحظي المباشر' : 'Live Market Price'}</div>
            <div className={`text-xl sm:text-2xl font-mono font-black tracking-tight ${isBuy ? 'text-emerald-400' : 'text-rose-400'}`}>
              {priceFormatted}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="manual-execute-btn"
              onClick={() => onExecuteTrade(signal.type as 'BUY' | 'SELL')}
              disabled={isExecuting}
              className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all transform active:scale-95 shadow-lg ${
                isBuy
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 shadow-emerald-500/25 border border-emerald-300'
                  : 'bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white shadow-rose-500/25 border border-rose-400'
              }`}
            >
              {isBuy ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
              <span>
                {isAr 
                  ? (isBuy ? 'دخول شراء فوري' : 'دخول بيع فوري') 
                  : (isBuy ? 'Instant Buy' : 'Instant Sell')}
              </span>
            </button>

            {botEnabled && (
              <div className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-xs font-semibold">
                <Bot className="w-4 h-4 text-emerald-400 animate-spin" style={{ animationDuration: '6s' }} />
                <span>{isAr ? 'الروبوت مربوط تلقائياً' : 'Bot Synced'}</span>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Target Levels Grid (SL, TP1, TP2, TP3) */}
      <div className="mt-4 pt-4 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
        
        {/* Entry Price */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-2.5">
          <div className="text-[10px] text-slate-400 flex items-center gap-1">
            <Target className="w-3 h-3 text-cyan-400" />
            <span>{isAr ? 'نقطة الدخول (Entry)' : 'Entry Price'}</span>
          </div>
          <div className="text-xs sm:text-sm font-mono font-bold text-cyan-300 mt-1">
            {entryFormatted}
          </div>
        </div>

        {/* Stop Loss */}
        <div className="bg-rose-950/20 border border-rose-500/30 rounded-xl p-2.5">
          <div className="text-[10px] text-rose-300 flex items-center gap-1">
            <ShieldAlert className="w-3 h-3 text-rose-400" />
            <span>{isAr ? 'وقف الخسارة (SL)' : 'Stop Loss (SL)'}</span>
          </div>
          <div className="text-xs sm:text-sm font-mono font-bold text-rose-400 mt-1">
            {slFormatted}
          </div>
        </div>

        {/* TP 1 */}
        <div className="bg-emerald-950/20 border border-emerald-500/30 rounded-xl p-2.5">
          <div className="text-[10px] text-emerald-300 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
            <span>{isAr ? 'الهدف 1 (TP1)' : 'Target 1 (TP1)'}</span>
          </div>
          <div className="text-xs sm:text-sm font-mono font-bold text-emerald-300 mt-1">
            {tp1Formatted}
          </div>
        </div>

        {/* TP 2 & TP 3 */}
        <div className="bg-emerald-950/30 border border-emerald-500/40 rounded-xl p-2.5">
          <div className="text-[10px] text-emerald-300 flex items-center justify-between">
            <span className="flex items-center gap-1">
              <Flame className="w-3 h-3 text-amber-400" />
              <span>{isAr ? 'الهدف 2 / 3' : 'TP2 / TP3'}</span>
            </span>
            <span className="text-[9px] font-mono bg-emerald-900/60 text-emerald-200 px-1.5 py-0.2 rounded">R:R 1:3.2</span>
          </div>
          <div className="text-xs sm:text-sm font-mono font-bold text-emerald-400 mt-1 flex items-center justify-between">
            <span>{tp2Formatted}</span>
            <span className="text-[11px] text-emerald-200 font-normal">({tp3Formatted})</span>
          </div>
        </div>

      </div>

      {/* Signal Confluence Reasons */}
      <div className="mt-3 flex items-center gap-2 flex-wrap text-[11px] text-slate-400">
        <span className="font-semibold text-slate-300">{isAr ? 'شروط القناص المحققة:' : 'Trigger Confluence:'}</span>
        {signal.reasonsAr.map((r, i) => (
          <span key={i} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-800/70 border border-slate-700/60 text-slate-300">
            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
            {r}
          </span>
        ))}
      </div>

    </div>
  );
};
