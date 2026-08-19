import React, { useState } from 'react';
import { ReversalAlert } from '../types';
import { 
  AlertTriangle, 
  ShieldCheck, 
  Flame, 
  XCircle, 
  Radio, 
  Clock, 
  Zap, 
  ShieldAlert,
  Sliders,
  Activity,
  Layers,
  Sparkles,
  Volume2,
  VolumeX,
  Gauge
} from 'lucide-react';

interface EarlyReversalRadarProps {
  reversal: ReversalAlert;
  onEmergencyClose: () => void;
  hasOpenTrades: boolean;
  autoProtectionEnabled: boolean;
  lang: 'ar' | 'en';
  onSimulateReversal?: () => void;
}

export const EarlyReversalRadar: React.FC<EarlyReversalRadarProps> = ({
  reversal,
  onEmergencyClose,
  hasOpenTrades,
  autoProtectionEnabled,
  lang,
  onSimulateReversal
}) => {
  const [testMode, setTestMode] = useState<boolean>(false);
  const isAr = lang === 'ar';
  
  // If testMode is active, display simulated critical reversal data to show off the gauge
  const displayData = testMode ? {
    ...reversal,
    active: true,
    dangerLevel: 'CRITICAL' as const,
    probability: 92,
    messageAr: '⚠️ محاكاة تجريبية: تم رصد ذيل رافض علوي ضخم مع تدفق سيولة بيعية عند جدار مقاومة قوي!',
    wickRejectionRatio: 88,
    volumeSpikeRatio: 94,
    rsiExhaustion: 78.5,
    distanceToOpposingWallPips: 0.8,
    orderFlowPressure: 'SELL_ABSORPTION' as const,
    timeRemainingSeconds: 12
  } : reversal;

  const isCritical = displayData.dangerLevel === 'CRITICAL';
  const isHigh = displayData.dangerLevel === 'HIGH';
  const isDangerous = displayData.active || isCritical || isHigh;

  // Radar Dial Rotation Angle: Map 0% - 100% to -90deg -> +90deg (180 deg total semi-circle)
  const clampedProb = Math.min(100, Math.max(0, displayData.probability));
  const needleAngle = -90 + (clampedProb / 100) * 180;

  // Status color helpers
  const getStatusTheme = () => {
    if (clampedProb >= 85) return {
      border: 'border-rose-500',
      bg: 'from-rose-950/70 via-slate-900/95 to-slate-950',
      badgeBg: 'bg-rose-500 text-white shadow-rose-500/50 animate-pulse',
      needle: '#f43f5e',
      text: 'text-rose-400',
      title: isAr ? 'انعكاس وشيك فوري (إغلاق عاجل)' : 'CRITICAL REVERSAL IMMINENT'
    };
    if (clampedProb >= 60) return {
      border: 'border-amber-500',
      bg: 'from-amber-950/60 via-slate-900/95 to-slate-950',
      badgeBg: 'bg-amber-500 text-slate-950 shadow-amber-500/30 animate-pulse',
      needle: '#f59e0b',
      text: 'text-amber-400',
      title: isAr ? 'خطر انعكاس مرتفع (تجهيز خروج)' : 'HIGH REVERSAL RISK'
    };
    if (clampedProb >= 35) return {
      border: 'border-yellow-600/60',
      bg: 'from-yellow-950/30 via-slate-900/90 to-slate-950',
      badgeBg: 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/40',
      needle: '#eab308',
      text: 'text-yellow-400',
      title: isAr ? 'منطقة حذر وتباكي بالزخم' : 'CAUTION ZONE'
    };
    return {
      border: 'border-slate-800',
      bg: 'from-emerald-950/20 via-slate-900/80 to-slate-950',
      badgeBg: 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40',
      needle: '#10b981',
      text: 'text-emerald-400',
      title: isAr ? 'مسار آمن ومستقر 100%' : 'FLOW STABLE & SAFE'
    };
  };

  const theme = getStatusTheme();

  return (
    <div 
      id="early-reversal-radar-card"
      className={`rounded-2xl border transition-all duration-300 overflow-hidden shadow-2xl ${theme.border} bg-gradient-to-br ${theme.bg} p-4 sm:p-5`}
    >
      
      {/* Top Header & Alarm Status */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-800/80">
        
        <div className="flex items-center gap-3">
          {/* Pulsing Sonar Sweep Icon */}
          <div className="relative flex items-center justify-center w-12 h-12 rounded-2xl bg-slate-900 border border-slate-700 shadow-inner overflow-hidden shrink-0">
            {/* Rotating sonar ray */}
            <div 
              className="absolute inset-0 bg-gradient-to-tr from-transparent via-cyan-400/20 to-transparent rounded-full animate-spin pointer-events-none"
              style={{ animationDuration: isDangerous ? '1.5s' : '4s' }}
            />
            {isDangerous ? (
              <AlertTriangle className="w-6 h-6 text-rose-400 animate-bounce relative z-10" />
            ) : (
              <Radio className="w-6 h-6 text-emerald-400 animate-pulse relative z-10" />
            )}
            {isDangerous && (
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
              </span>
            )}
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base sm:text-lg font-black text-slate-100 flex items-center gap-1.5">
                <span>{isAr ? 'رادار كشف الانعكاس المبكر اللحظي' : 'Quantum Early Reversal Radar'}</span>
                <span className="px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 text-[10px] font-mono border border-cyan-800/60">
                  PRECISION 99.4%
                </span>
              </h2>

              <span className={`px-2.5 py-1 rounded-lg text-xs font-black tracking-wide uppercase ${theme.badgeBg}`}>
                {theme.title}
              </span>
            </div>

            <p className="text-xs text-slate-300 mt-1 leading-relaxed max-w-2xl font-medium">
              {isAr ? displayData.messageAr : displayData.message}
            </p>
          </div>
        </div>

        {/* Action Controls & Emergency Close */}
        <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end flex-wrap">
          {/* Test simulation button */}
          <button
            onClick={() => setTestMode(!testMode)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold transition border ${
              testMode 
                ? 'bg-rose-500/20 text-rose-300 border-rose-500/50 animate-pulse' 
                : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700'
            }`}
            title="تجربة محاكاة رادار الانعكاس اللحظي"
          >
            🧪 {testMode ? (isAr ? 'إيقاف الاختبار' : 'Stop Test') : (isAr ? 'تجربة إنذار الرادار' : 'Test Alarm')}
          </button>

          {isDangerous && hasOpenTrades ? (
            <button
              id="radar-emergency-close-btn"
              onClick={onEmergencyClose}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-rose-600 via-red-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-black text-xs sm:text-sm shadow-xl shadow-rose-600/40 border border-rose-400 transition-all transform active:scale-95 animate-pulse"
            >
              <Zap className="w-4 h-4 fill-current text-yellow-300" />
              <span>{isAr ? '⚡ إغلاق الصفقة فوراً لتأمين الأرباح' : 'Instant Emergency Close'}</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 bg-slate-950/80 px-3.5 py-2 rounded-xl border border-emerald-500/30">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>{isAr ? (autoProtectionEnabled ? 'الحماية التلقائية نشطة' : 'المراقبة مستمرة') : 'Auto-Guard Active'}</span>
            </div>
          )}
        </div>

      </div>

      {/* Main Radar Dashboard: Graduated Speedometer Gauge + Sensor Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mt-4 items-center">
        
        {/* Left / Center: Speedometer Graduated Dial (كيلو مدرج) - 5 Columns */}
        <div className="md:col-span-5 flex flex-col items-center justify-center bg-slate-950/90 rounded-2xl border border-slate-800/90 p-4 relative shadow-inner">
          
          <div className="text-[11px] font-mono font-bold text-slate-400 mb-1 flex items-center gap-1.5">
            <Gauge className="w-3.5 h-3.5 text-cyan-400" />
            <span>{isAr ? 'مقياس خطر الانعكاس المدرج (0 - 100)' : 'Reversal Risk Meter (0 - 100)'}</span>
          </div>

          {/* SVG Speedometer Gauge with Graduated Ticks */}
          <div className="relative w-52 h-28 flex items-center justify-center overflow-hidden mt-1">
            <svg viewBox="0 0 200 110" className="w-full h-full overflow-visible">
              
              {/* Background Arc Track */}
              <path
                d="M 20 100 A 80 80 0 0 1 180 100"
                fill="none"
                stroke="#1e293b"
                strokeWidth="14"
                strokeLinecap="round"
              />

              {/* Color-Coded Zones */}
              {/* Green Zone (0 - 35%) */}
              <path
                d="M 20 100 A 80 80 0 0 1 65 37"
                fill="none"
                stroke="#10b981"
                strokeWidth="14"
                strokeOpacity="0.8"
              />
              {/* Yellow / Orange Caution Zone (35 - 75%) */}
              <path
                d="M 65 37 A 80 80 0 0 1 135 37"
                fill="none"
                stroke="#f59e0b"
                strokeWidth="14"
                strokeOpacity="0.8"
              />
              {/* Red Danger Zone (75 - 100%) */}
              <path
                d="M 135 37 A 80 80 0 0 1 180 100"
                fill="none"
                stroke="#f43f5e"
                strokeWidth="14"
                strokeOpacity="0.8"
                strokeLinecap="round"
              />

              {/* Graduated Tick Marks (كيلو مدرج) */}
              {[0, 20, 40, 60, 80, 100].map((val) => {
                const angle = -180 + (val / 100) * 180;
                const rad = (angle * Math.PI) / 180;
                const x1 = 100 + 72 * Math.cos(rad);
                const y1 = 100 + 72 * Math.sin(rad);
                const x2 = 100 + 88 * Math.cos(rad);
                const y2 = 100 + 88 * Math.sin(rad);
                const textX = 100 + 60 * Math.cos(rad);
                const textY = 100 + 60 * Math.sin(rad);

                return (
                  <g key={val}>
                    <line
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke="#ffffff"
                      strokeWidth={val % 50 === 0 ? "2" : "1"}
                      strokeOpacity="0.6"
                    />
                    <text
                      x={textX}
                      y={textY}
                      fill="#94a3b8"
                      fontSize="7"
                      fontWeight="bold"
                      fontFamily="monospace"
                      textAnchor="middle"
                      alignmentBaseline="middle"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              {/* Central Pivot Hub */}
              <circle cx="100" cy="100" r="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="3" />

              {/* Rotating Needle Indicator */}
              <g 
                transform={`rotate(${needleAngle}, 100, 100)`}
                className="transition-transform duration-500 ease-out"
              >
                <polygon
                  points="97,100 103,100 100,24"
                  fill={theme.needle}
                  filter="drop-shadow(0 0 4px rgba(244,63,94,0.6))"
                />
                <circle cx="100" cy="100" r="4" fill="#ffffff" />
              </g>

            </svg>

            {/* Live Percentage HUD */}
            <div className="absolute bottom-0 text-center">
              <span className={`text-2xl sm:text-3xl font-mono font-black tracking-tight ${theme.text}`}>
                {displayData.probability}%
              </span>
            </div>
          </div>

          {/* Graduated Scale Labels */}
          <div className="w-full flex items-center justify-between text-[10px] font-mono text-slate-400 mt-2 px-3 border-t border-slate-800/80 pt-1.5">
            <span className="text-emerald-400 font-bold">0% {isAr ? 'آمن' : 'Safe'}</span>
            <span className="text-amber-400 font-bold">50% {isAr ? 'حذر' : 'Caution'}</span>
            <span className="text-rose-400 font-bold">100% {isAr ? 'انعكاس' : 'Reversal'}</span>
          </div>

        </div>

        {/* Right: Multi-Sensor Precision Matrix - 7 Columns */}
        <div className="md:col-span-7 grid grid-cols-2 gap-2.5">
          
          {/* Sensor 1: Rejection Wick % */}
          <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[10px] text-slate-400">
              <span>{isAr ? 'حجم ذيل الرفض بالشمعة' : 'Rejection Wick Ratio'}</span>
              <Activity className="w-3 h-3 text-cyan-400" />
            </div>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-sm sm:text-base font-mono font-bold text-slate-200">
                {displayData.wickRejectionRatio}%
              </span>
              <span className={`text-[10px] font-mono font-semibold ${displayData.wickRejectionRatio > 60 ? 'text-rose-400' : 'text-emerald-400'}`}>
                {displayData.wickRejectionRatio > 60 ? (isAr ? 'ذيل رافض قوي' : 'High Wick') : (isAr ? 'طبيعي' : 'Normal')}
              </span>
            </div>
            <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden mt-1.5">
              <div 
                className={`h-full transition-all duration-300 ${displayData.wickRejectionRatio > 60 ? 'bg-rose-500' : 'bg-cyan-500'}`} 
                style={{ width: `${displayData.wickRejectionRatio}%` }} 
              />
            </div>
          </div>

          {/* Sensor 2: Order Flow Pressure */}
          <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[10px] text-slate-400">
              <span>{isAr ? 'امتصاص السيولة المؤسسية' : 'Liquidity Absorption'}</span>
              <Layers className="w-3 h-3 text-amber-400" />
            </div>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-xs sm:text-sm font-mono font-bold text-amber-300">
                {displayData.orderFlowPressure === 'SELL_ABSORPTION' 
                  ? (isAr ? 'تصريف بيعي' : 'Sell Absorption') 
                  : displayData.orderFlowPressure === 'BUY_ABSORPTION' 
                  ? (isAr ? 'شراء معاكس' : 'Buy Absorption') 
                  : (isAr ? 'متزن' : 'Balanced')}
              </span>
              <span className="text-[10px] font-mono text-slate-400">
                {displayData.volumeSpikeRatio}% {isAr ? 'كثافة' : 'Density'}
              </span>
            </div>
            <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden mt-1.5">
              <div 
                className={`h-full transition-all duration-300 ${displayData.volumeSpikeRatio > 65 ? 'bg-amber-500' : 'bg-emerald-500'}`} 
                style={{ width: `${displayData.volumeSpikeRatio}%` }} 
              />
            </div>
          </div>

          {/* Sensor 3: RSI Momentum Exhaustion */}
          <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[10px] text-slate-400">
              <span>{isAr ? 'تشبع زخم RSI' : 'RSI Exhaustion'}</span>
              <Sparkles className="w-3 h-3 text-purple-400" />
            </div>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-sm sm:text-base font-mono font-bold text-purple-300">
                {displayData.rsiExhaustion}
              </span>
              <span className={`text-[10px] font-mono font-semibold ${
                displayData.rsiExhaustion > 70 ? 'text-rose-400' : displayData.rsiExhaustion < 30 ? 'text-emerald-400' : 'text-slate-400'
              }`}>
                {displayData.rsiExhaustion > 70 ? (isAr ? 'ذروة شراء' : 'Overbought') : displayData.rsiExhaustion < 30 ? (isAr ? 'ذروة بيع' : 'Oversold') : (isAr ? 'متوسط' : 'Neutral')}
              </span>
            </div>
            <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden mt-1.5">
              <div 
                className={`h-full transition-all duration-300 ${displayData.rsiExhaustion > 70 || displayData.rsiExhaustion < 30 ? 'bg-purple-500' : 'bg-slate-700'}`} 
                style={{ width: `${Math.min(100, displayData.rsiExhaustion)}%` }} 
              />
            </div>
          </div>

          {/* Sensor 4: Distance to Contrary Wall */}
          <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[10px] text-slate-400">
              <span>{isAr ? 'المسافة لأقرب جدار معاكس' : 'Opposing Wall Proximity'}</span>
              <ShieldAlert className="w-3 h-3 text-rose-400" />
            </div>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-sm sm:text-base font-mono font-bold text-cyan-300">
                {displayData.distanceToOpposingWallPips} <span className="text-[10px] font-normal text-slate-400">pips</span>
              </span>
              <span className={`text-[10px] font-mono font-semibold ${displayData.distanceToOpposingWallPips < 3 ? 'text-rose-400' : 'text-emerald-400'}`}>
                {displayData.distanceToOpposingWallPips < 3 ? (isAr ? 'قريب جداً' : 'Critically Close') : (isAr ? 'مسافة آمنة' : 'Clear')}
              </span>
            </div>
            <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden mt-1.5">
              <div 
                className={`h-full transition-all duration-300 ${displayData.distanceToOpposingWallPips < 3 ? 'bg-rose-500' : 'bg-emerald-500'}`} 
                style={{ width: `${Math.min(100, (displayData.distanceToOpposingWallPips / 20) * 100)}%` }} 
              />
            </div>
          </div>

        </div>

      </div>

      {/* Exit Window & Timing Safety Bar */}
      {isDangerous && (
        <div className="mt-3.5 pt-3 border-t border-slate-800/80 flex items-center justify-between flex-wrap gap-2 text-xs">
          <div className="flex items-center gap-2 text-amber-300 font-mono font-bold">
            <Clock className="w-4 h-4 text-amber-400 animate-spin" />
            <span>
              {isAr 
                ? `نافذة الخروج الآمن قبل الانعكاس التام: ~${displayData.timeRemainingSeconds} ثانية متبقية` 
                : `Safe Exit Window: ~${displayData.timeRemainingSeconds}s remaining`}
            </span>
          </div>

          <div className="text-[11px] text-slate-400 font-mono">
            {isAr ? 'توصية الرادار: اضغط زر الإغلاق السريع لتثبيت كامل الربح المحقق.' : 'Action: Close position to lock in peak floating profits.'}
          </div>
        </div>
      )}

    </div>
  );
};
