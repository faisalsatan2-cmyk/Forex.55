import React from 'react';
import { AssetId, Timeframe } from '../types';
import { ASSETS } from '../utils/marketGenerator';
import { 
  Zap, 
  Volume2, 
  VolumeX, 
  Bot, 
  Code, 
  Sparkles, 
  ShieldCheck, 
  Clock, 
  Activity,
  Globe,
  Radio
} from 'lucide-react';

interface HeaderProps {
  currentAsset: AssetId;
  onSelectAsset: (asset: AssetId) => void;
  currentTimeframe: Timeframe;
  onSelectTimeframe: (tf: Timeframe) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  botEnabled: boolean;
  onToggleBot: () => void;
  onOpenCodeModal: () => void;
  onOpenAiScan: () => void;
  onOpenPriceCalibration: () => void;
  isLiveSyncActive: boolean;
  lang: 'ar' | 'en';
  onToggleLang: () => void;
  tickSpeed: number;
  onChangeTickSpeed: (speed: number) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentAsset,
  onSelectAsset,
  currentTimeframe,
  onSelectTimeframe,
  soundEnabled,
  onToggleSound,
  botEnabled,
  onToggleBot,
  onOpenCodeModal,
  onOpenAiScan,
  onOpenPriceCalibration,
  isLiveSyncActive,
  lang,
  onToggleLang,
  tickSpeed,
  onChangeTickSpeed
}) => {
  const isAr = lang === 'ar';

  return (
    <header className="bg-slate-950/95 border-b border-slate-800/80 backdrop-blur-md sticky top-0 z-40 px-3 sm:px-6 py-2.5">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        
        {/* Logo & Status */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500/20 via-cyan-500/20 to-blue-600/20 border border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.25)]">
            <Zap className="w-5 h-5 text-emerald-400 animate-pulse" />
            <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold bg-gradient-to-r from-emerald-400 via-cyan-300 to-amber-300 bg-clip-text text-transparent tracking-tight">
                {isAr ? 'مؤشر القناص المهكر 95% VIP' : 'QUANTUM SNIPER 95% VIP'}
              </h1>
              <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded-md bg-emerald-950/80 text-emerald-300 border border-emerald-500/40">
                {isAr ? 'بدون إعادة رسم' : 'NO-REPAINT'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 flex items-center gap-1.5 font-mono">
              <Radio className="w-3 h-3 text-emerald-400 animate-pulse" />
              <span>{isAr ? 'إشارات لحظية داخل الشمعة + رادار كشف الانعكاس' : 'Intra-Candle Signals + Pre-Reversal Radar'}</span>
            </p>
          </div>
        </div>

        {/* Live TradingView Price Calibration & Sync Badge */}
        <button
          id="tv-sync-btn"
          onClick={onOpenPriceCalibration}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-cyan-500/30 hover:border-cyan-400 text-xs font-semibold text-cyan-300 transition group shadow-sm hover:shadow-cyan-500/10"
          title={isAr ? 'مزامنة الأسعار وتطابقها مع ترند فيو' : 'Calibrate prices to match TradingView'}
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
          </span>
          <span className="font-mono">{isAr ? 'أسعار TradingView الحية' : 'TradingView Live Rates'}</span>
          <span className="px-1.5 py-0.5 rounded bg-cyan-950 text-[10px] text-cyan-400 border border-cyan-800/60 font-mono">
            {isAr ? 'مزامنة' : 'SYNC'}
          </span>
        </button>

        {/* Asset Switcher */}
        <div className="flex items-center gap-1.5 bg-slate-900/90 p-1 rounded-xl border border-slate-800">
          {(['XAUUSD', 'EURUSD', 'GBPUSD', 'USDJPY', 'BTCUSD'] as AssetId[]).map((assetId) => {
            const info = ASSETS[assetId];
            const isSelected = currentAsset === assetId;
            return (
              <button
                key={assetId}
                id={`asset-btn-${assetId}`}
                onClick={() => onSelectAsset(assetId)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  isSelected
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-[0_0_12px_rgba(16,185,129,0.35)] border border-emerald-400/50'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <span>{info.icon}</span>
                <span>{assetId === 'XAUUSD' ? (isAr ? 'الذهب' : 'XAU/USD') : assetId === 'EURUSD' ? (isAr ? 'اليورو دولار' : 'EUR/USD') : assetId}</span>
              </button>
            );
          })}
        </div>

        {/* Timeframe Switcher (Highlights 1H & 4H as requested) */}
        <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800">
          {(['5M', '15M', '1H', '4H', '1D'] as Timeframe[]).map((tf) => {
            const isSelected = currentTimeframe === tf;
            const isTarget = tf === '1H' || tf === '4H';
            return (
              <button
                key={tf}
                id={`tf-btn-${tf}`}
                onClick={() => onSelectTimeframe(tf)}
                className={`relative px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                  isSelected
                    ? 'bg-cyan-500 text-slate-950 shadow-[0_0_10px_rgba(6,182,212,0.4)]'
                    : isTarget
                    ? 'text-amber-400 hover:bg-slate-800/80 border border-amber-500/20'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                {tf}
                {isTarget && !isSelected && (
                  <span className="absolute -top-1 -right-1 w-1.5 h-1.5 bg-amber-400 rounded-full animate-ping"></span>
                )}
              </button>
            );
          })}
        </div>

        {/* Controls & Modals */}
        <div className="flex items-center gap-2">
          
          {/* AI Scan Button */}
          <button
            id="ai-scan-btn"
            onClick={onOpenAiScan}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-purple-600/30 to-indigo-600/30 border border-purple-500/40 text-purple-200 hover:bg-purple-600/40 transition shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5 text-purple-400 animate-spin" style={{ animationDuration: '4s' }} />
            <span className="hidden sm:inline">{isAr ? 'فحص الذكاء الاصطناعي' : 'AI Deep Scan'}</span>
          </button>

          {/* Export Code Modal Button */}
          <button
            id="export-code-btn"
            onClick={onOpenCodeModal}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition"
            title={isAr ? 'كود PineScript و MT5' : 'PineScript & MT5 Source Code'}
          >
            <Code className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden md:inline">{isAr ? 'كود المؤشر' : 'Script'}</span>
          </button>

          {/* Auto Bot Toggle */}
          <button
            id="header-bot-toggle"
            onClick={onToggleBot}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition border ${
              botEnabled
                ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.3)]'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-300'
            }`}
          >
            <Bot className={`w-3.5 h-3.5 ${botEnabled ? 'text-emerald-400 animate-bounce' : 'text-slate-500'}`} />
            <span>{isAr ? (botEnabled ? 'الروبوت شغال' : 'تشغيل الروبوت') : (botEnabled ? 'Bot Active' : 'Auto Bot')}</span>
          </button>

          {/* Sound Toggle */}
          <button
            id="sound-toggle-btn"
            onClick={onToggleSound}
            className={`p-2 rounded-xl border text-xs transition ${
              soundEnabled
                ? 'bg-slate-900 border-slate-700 text-emerald-400 hover:bg-slate-800'
                : 'bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-400'
            }`}
            title={soundEnabled ? (isAr ? 'كتم الصوت' : 'Mute Sounds') : (isAr ? 'تفعيل الصوت' : 'Enable Sounds')}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Language Switch */}
          <button
            id="lang-toggle-btn"
            onClick={onToggleLang}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono text-slate-300 hover:text-white transition"
          >
            <Globe className="w-3.5 h-3.5 text-cyan-400" />
            <span>{isAr ? 'EN' : 'عربي'}</span>
          </button>

        </div>

      </div>
    </header>
  );
};
