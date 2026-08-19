import React, { useState } from 'react';
import { RefreshCw, Check, X, Sliders, Radio, Globe, ShieldCheck, Zap, ArrowRight } from 'lucide-react';
import { AssetId } from '../types';
import { ASSETS } from '../utils/marketGenerator';

interface PriceCalibrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentAsset: AssetId;
  currentPrice: number;
  liveRates: Record<string, { price: number; change24h: number; high24h: number; low24h: number; source: string }>;
  onSyncPrice: (assetId: AssetId, newPrice: number) => void;
  onFetchLiveRates: () => Promise<void>;
  isLoadingRates: boolean;
  lang: 'ar' | 'en';
}

export const PriceCalibrationModal: React.FC<PriceCalibrationModalProps> = ({
  isOpen,
  onClose,
  currentAsset,
  currentPrice,
  liveRates,
  onSyncPrice,
  onFetchLiveRates,
  isLoadingRates,
  lang
}) => {
  const isAr = lang === 'ar';
  const asset = ASSETS[currentAsset];
  const activeLiveRate = liveRates[currentAsset];

  const [customPriceInput, setCustomPriceInput] = useState<string>(
    activeLiveRate ? activeLiveRate.price.toString() : currentPrice.toString()
  );
  const [successMsg, setSuccessMsg] = useState<string>('');

  if (!isOpen) return null;

  const handleApplyLivePrice = (targetPrice: number) => {
    onSyncPrice(currentAsset, targetPrice);
    setSuccessMsg(isAr ? `تمت المزامنة بنجاح مع سعر ترند فيو (${targetPrice})!` : `Synced to TradingView price (${targetPrice})!`);
    setTimeout(() => {
      setSuccessMsg('');
      onClose();
    }, 1200);
  };

  const handleApplyCustom = () => {
    const val = parseFloat(customPriceInput);
    if (!isNaN(val) && val > 0) {
      handleApplyLivePrice(val);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/40">
              <Radio className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <span>{isAr ? 'مزامنة الأسعار مع ترند فيو الحقيقي (TradingView Live Sync)' : 'TradingView Live Price Calibration'}</span>
                <span className="px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 text-[10px] border border-emerald-500/40">
                  LIVE SPOT
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                {isAr ? 'ضبط وتوحيد أسعار الذهب والفوركس لتطابق شارت TradingView لحظة بلحظة' : 'Sync live prices with global spot & TradingView feeds'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          
          {/* Live Market Feeds Grid */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-cyan-400" />
                <span>{isAr ? 'الأسعار الحقيقية المباشرة من السوق العالمي:' : 'Global Live Market Feeds:'}</span>
              </span>

              <button
                onClick={onFetchLiveRates}
                disabled={isLoadingRates}
                className="flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300 transition"
              >
                <RefreshCw className={`w-3 h-3 ${isLoadingRates ? 'animate-spin' : ''}`} />
                <span>{isAr ? 'تحديث الأسعار الآن' : 'Refresh'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {(['XAUUSD', 'EURUSD', 'GBPUSD', 'USDJPY', 'BTCUSD'] as AssetId[]).map((id) => {
                const info = ASSETS[id];
                const rate = liveRates[id];
                const isSelected = currentAsset === id;

                return (
                  <div
                    key={id}
                    className={`p-2.5 rounded-xl border transition ${
                      isSelected
                        ? 'bg-cyan-950/40 border-cyan-500/60 shadow-[0_0_12px_rgba(6,182,212,0.15)]'
                        : 'bg-slate-950/70 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-200 flex items-center gap-1">
                        <span>{info.icon}</span>
                        <span>{id === 'XAUUSD' ? (isAr ? 'الذهب XAU' : 'Gold') : id === 'EURUSD' ? (isAr ? 'اليورو EUR' : 'EUR/USD') : id}</span>
                      </span>
                      {rate && (
                        <span className={`font-mono font-bold text-xs ${rate.change24h >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {rate.change24h >= 0 ? '+' : ''}{rate.change24h}%
                        </span>
                      )}
                    </div>

                    <div className="mt-1 flex items-center justify-between">
                      <span className="font-mono text-sm font-black text-cyan-300">
                        {rate ? rate.price.toFixed(info.digits) : info.basePrice}
                      </span>
                      <button
                        onClick={() => handleApplyLivePrice(rate ? rate.price : info.basePrice)}
                        className="px-2 py-1 rounded bg-slate-800 hover:bg-cyan-500 hover:text-slate-950 text-slate-300 text-[10px] font-bold transition flex items-center gap-1"
                      >
                        <Zap className="w-2.5 h-2.5" />
                        <span>{isAr ? 'مزامنة' : 'Apply'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Current Asset Exact Sync Section */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
            <div className="text-xs text-slate-300 font-bold flex items-center justify-between">
              <span>{isAr ? `تعديل سعر (${asset.nameAr}) يدوياً:` : `Manual Price Override (${asset.name}):`}</span>
              <span className="text-[11px] font-mono text-slate-400">
                {isAr ? 'السعر الحالي بالمنصة:' : 'Current Terminal:'} <strong className="text-cyan-400">{currentPrice}</strong>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="number"
                step={asset.id === 'EURUSD' || asset.id === 'GBPUSD' ? '0.00001' : '0.01'}
                value={customPriceInput}
                onChange={(e) => setCustomPriceInput(e.target.value)}
                placeholder={isAr ? 'أدخل السعر من شارت ترند فيو' : 'Enter exact price from TradingView'}
                className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm font-mono text-slate-100 focus:outline-none focus:border-cyan-400"
              />
              <button
                onClick={handleApplyCustom}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs transition shadow-md shadow-emerald-500/20"
              >
                {isAr ? 'تطبيق السعر' : 'Set Price'}
              </button>
            </div>

            {activeLiveRate && (
              <div className="text-[11px] text-slate-400 flex items-center justify-between font-mono pt-1">
                <span>{isAr ? 'مصدر السعر المباشر:' : 'Feed Source:'} <strong className="text-slate-300">{activeLiveRate.source}</strong></span>
                <span>24H H/L: <strong className="text-emerald-400">{activeLiveRate.high24h}</strong> / <strong className="text-rose-400">{activeLiveRate.low24h}</strong></span>
              </div>
            )}
          </div>

          {successMsg && (
            <div className="p-2.5 rounded-xl bg-emerald-950/80 border border-emerald-500/60 text-emerald-300 text-xs font-bold flex items-center gap-2 animate-bounce">
              <Check className="w-4 h-4 text-emerald-400" />
              <span>{successMsg}</span>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/90 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>{isAr ? 'الشموع والإشارات تتشكل بدقة حول السعر المختار' : 'Candles & indicators recalibrate instantly'}</span>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition"
          >
            {isAr ? 'إغلاق' : 'Close'}
          </button>
        </div>

      </div>
    </div>
  );
};
