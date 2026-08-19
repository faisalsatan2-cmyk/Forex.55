import React from 'react';
import { OrderBookItem, AssetInfo } from '../types';
import { BarChart3, TrendingUp, TrendingDown, Layers, ShieldCheck } from 'lucide-react';

interface MarketDepthDOMProps {
  bids: OrderBookItem[];
  asks: OrderBookItem[];
  asset: AssetInfo;
  currentPrice: number;
  lang: 'ar' | 'en';
}

export const MarketDepthDOM: React.FC<MarketDepthDOMProps> = ({
  bids,
  asks,
  asset,
  currentPrice,
  lang
}) => {
  const isAr = lang === 'ar';
  const totalBidVol = bids.reduce((acc, b) => acc + b.amount, 0);
  const totalAskVol = asks.reduce((acc, a) => acc + a.amount, 0);
  const totalVol = totalBidVol + totalAskVol || 1;
  const buyRatio = Math.round((totalBidVol / totalVol) * 100);
  const sellRatio = 100 - buyRatio;

  return (
    <div className="bg-slate-950 rounded-2xl border border-slate-800 p-4 shadow-xl">
      
      {/* Title */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-cyan-400" />
          <h3 className="text-xs font-bold text-slate-100">
            {isAr ? 'دفتر الأوامر والسيولة المؤسسية (DOM)' : 'Order Book & Depth of Market'}
          </h3>
        </div>
        <span className="text-[10px] font-mono bg-cyan-950 text-cyan-300 px-2 py-0.5 rounded border border-cyan-800/60">
          {asset.id}
        </span>
      </div>

      {/* Buy vs Sell Pressure Ratio */}
      <div className="my-3">
        <div className="flex items-center justify-between text-xs font-mono font-bold mb-1">
          <span className="text-emerald-400 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            <span>{buyRatio}% {isAr ? 'شراء' : 'Buyers'}</span>
          </span>
          <span className="text-rose-400 flex items-center gap-1">
            <span>{sellRatio}% {isAr ? 'بيع' : 'Sellers'}</span>
            <TrendingDown className="w-3 h-3" />
          </span>
        </div>
        <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden flex">
          <div className="h-full bg-emerald-500 transition-all duration-300" style={{ width: `${buyRatio}%` }} />
          <div className="h-full bg-rose-500 transition-all duration-300" style={{ width: `${sellRatio}%` }} />
        </div>
      </div>

      {/* Order Book Table */}
      <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
        
        {/* Asks (Sell Limit Wall) */}
        <div>
          <div className="text-[10px] font-bold text-rose-400 mb-1 flex items-center justify-between">
            <span>{isAr ? 'عروض البيع (Asks)' : 'Asks (Sell)'}</span>
            <span>{isAr ? 'الكمية' : 'Vol'}</span>
          </div>
          <div className="space-y-1">
            {asks.slice(0, 5).map((ask, idx) => (
              <div key={idx} className="relative flex items-center justify-between px-1.5 py-0.5 rounded overflow-hidden">
                <div 
                  className="absolute inset-0 bg-rose-500/15 pointer-events-none" 
                  style={{ width: `${ask.percentage}%` }} 
                />
                <span className="text-rose-400 font-bold relative z-10">{ask.price}</span>
                <span className="text-slate-300 relative z-10">{ask.amount}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bids (Buy Limit Wall) */}
        <div>
          <div className="text-[10px] font-bold text-emerald-400 mb-1 flex items-center justify-between">
            <span>{isAr ? 'طلبات الشراء (Bids)' : 'Bids (Buy)'}</span>
            <span>{isAr ? 'الكمية' : 'Vol'}</span>
          </div>
          <div className="space-y-1">
            {bids.slice(0, 5).map((bid, idx) => (
              <div key={idx} className="relative flex items-center justify-between px-1.5 py-0.5 rounded overflow-hidden">
                <div 
                  className="absolute inset-0 bg-emerald-500/15 pointer-events-none" 
                  style={{ width: `${bid.percentage}%` }} 
                />
                <span className="text-emerald-400 font-bold relative z-10">{bid.price}</span>
                <span className="text-slate-300 relative z-10">{bid.amount}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Spread and Liquidity Status */}
      <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400 font-mono">
        <span>{isAr ? 'السبريد اللحظي:' : 'Live Spread:'} <strong className="text-slate-200">{asset.spread}</strong></span>
        <span className="text-emerald-400 flex items-center gap-1">
          <ShieldCheck className="w-3 h-3" />
          <span>{isAr ? 'سيولة بنكية نشطة' : 'Tier-1 Liquidity'}</span>
        </span>
      </div>

    </div>
  );
};
