import React from 'react';
import { TradePosition, BotSettings, PerformanceStats, AssetInfo } from '../types';
import { 
  Bot, 
  Play, 
  Square, 
  TrendingUp, 
  TrendingDown, 
  ShieldCheck, 
  DollarSign, 
  Percent, 
  Flame, 
  AlertTriangle,
  History,
  Trash2,
  CheckCircle,
  Clock,
  Sparkles
} from 'lucide-react';

interface AutoTradingBotPanelProps {
  positions: TradePosition[];
  closedPositions: TradePosition[];
  botSettings: BotSettings;
  onUpdateBotSettings: (settings: Partial<BotSettings>) => void;
  stats: PerformanceStats;
  onClosePosition: (id: string) => void;
  onCloseAllPositions: () => void;
  lang: 'ar' | 'en';
  botLogs: string[];
}

export const AutoTradingBotPanel: React.FC<AutoTradingBotPanelProps> = ({
  positions,
  closedPositions,
  botSettings,
  onUpdateBotSettings,
  stats,
  onClosePosition,
  onCloseAllPositions,
  lang,
  botLogs
}) => {
  const isAr = lang === 'ar';
  const openPositions = positions.filter(p => p.status === 'OPEN');
  const totalFloatingPnl = openPositions.reduce((acc, p) => acc + p.pnl, 0);

  return (
    <div className="bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
      
      {/* Bot Header & Stats */}
      <div className="p-4 sm:p-5 bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border-b border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl border ${
            botSettings.autoTradingEnabled 
              ? 'bg-emerald-500/20 border-emerald-400 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)]' 
              : 'bg-slate-800 border-slate-700 text-slate-400'
          }`}>
            <Bot className={`w-6 h-6 ${botSettings.autoTradingEnabled ? 'animate-bounce' : ''}`} />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-100">
                {isAr ? 'روبوت التداول الآلي الفوري (Auto-Sniper Bot)' : 'Quantum Auto-Execution Robot'}
              </h2>
              <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                botSettings.autoTradingEnabled
                  ? 'bg-emerald-500 text-slate-950 animate-pulse'
                  : 'bg-slate-800 text-slate-400'
              }`}>
                {botSettings.autoTradingEnabled ? (isAr ? 'نشط ويلتقط الإشارة لحظياً' : 'ONLINE & SYNCED') : (isAr ? 'متوقف' : 'PAUSED')}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {isAr ? 'يربط إشارات القناص اللحظية 95% مع أوامر الشراء والبيع وحماية الرادار الفورية' : 'Instant market execution on 95%+ intra-candle confluence with early reversal guard'}
            </p>
          </div>
        </div>

        {/* Master Bot Switch & Quick Close */}
        <div className="flex items-center gap-2.5 flex-wrap w-full md:w-auto justify-end">
          <button
            id="bot-master-toggle-btn"
            onClick={() => onUpdateBotSettings({ autoTradingEnabled: !botSettings.autoTradingEnabled })}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black transition-all shadow-md ${
              botSettings.autoTradingEnabled
                ? 'bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white shadow-rose-600/30'
                : 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 shadow-emerald-500/30'
            }`}
          >
            {botSettings.autoTradingEnabled ? (
              <>
                <Square className="w-4 h-4 fill-current" />
                <span>{isAr ? 'إيقاف الروبوت' : 'Stop Bot'}</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>{isAr ? 'تشغيل الروبوت الفوري' : 'Start Auto Bot'}</span>
              </>
            )}
          </button>

          {openPositions.length > 0 && (
            <button
              id="close-all-btn"
              onClick={onCloseAllPositions}
              className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-rose-500 text-rose-300 hover:text-rose-200 text-xs font-bold transition"
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-400" />
              <span>{isAr ? 'إغلاق كل الصفقات' : 'Close All'}</span>
            </button>
          )}
        </div>

      </div>

      {/* Performance Summary Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 p-3 sm:p-4 bg-slate-900/60 border-b border-slate-800 text-xs">
        
        <div className="bg-slate-950/70 p-2.5 rounded-xl border border-slate-800">
          <div className="text-[10px] text-slate-400">{isAr ? 'نسبة الفوز الحقيقية' : 'Win Rate'}</div>
          <div className="text-sm sm:text-base font-mono font-bold text-emerald-400 mt-0.5 flex items-center gap-1">
            <Percent className="w-3.5 h-3.5" />
            <span>{stats.winRate.toFixed(1)}%</span>
          </div>
        </div>

        <div className="bg-slate-950/70 p-2.5 rounded-xl border border-slate-800">
          <div className="text-[10px] text-slate-400">{isAr ? 'صافي الأرباح المحققة' : 'Net Profit'}</div>
          <div className={`text-sm sm:text-base font-mono font-bold mt-0.5 ${stats.totalProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            ${stats.totalProfit.toFixed(2)}
          </div>
        </div>

        <div className="bg-slate-950/70 p-2.5 rounded-xl border border-slate-800">
          <div className="text-[10px] text-slate-400">{isAr ? 'الأرباح العائمة الحالية' : 'Floating PnL'}</div>
          <div className={`text-sm sm:text-base font-mono font-bold mt-0.5 ${totalFloatingPnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {totalFloatingPnl >= 0 ? '+' : ''}${totalFloatingPnl.toFixed(2)}
          </div>
        </div>

        <div className="bg-slate-950/70 p-2.5 rounded-xl border border-slate-800">
          <div className="text-[10px] text-slate-400">{isAr ? 'إجمالي الصفقات' : 'Total Executed'}</div>
          <div className="text-sm sm:text-base font-mono font-bold text-slate-200 mt-0.5">
            {stats.totalTrades} ({stats.winningTrades}W / {stats.losingTrades}L)
          </div>
        </div>

        <div className="bg-slate-950/70 p-2.5 rounded-xl border border-slate-800 col-span-2 sm:col-span-1">
          <div className="text-[10px] text-amber-400 flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-amber-400" />
            <span>{isAr ? 'انعكاسات تم تفاديها' : 'Saved by Radar'}</span>
          </div>
          <div className="text-sm sm:text-base font-mono font-bold text-amber-300 mt-0.5">
            {stats.reversalsAvoided} {isAr ? 'صفقة محمية' : 'Trades'}
          </div>
        </div>

      </div>

      {/* Bot Configuration Settings Bar */}
      <div className="p-3 bg-slate-950 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
        
        {/* Lot size */}
        <div className="flex items-center gap-2">
          <span className="text-slate-400 font-medium">{isAr ? 'حجم العقد (Lot Size):' : 'Lot Size:'}</span>
          <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800">
            {[0.10, 0.50, 1.00, 2.00].map(lot => (
              <button
                key={lot}
                onClick={() => onUpdateBotSettings({ lotSize: lot })}
                className={`px-2 py-0.5 rounded text-xs font-mono font-bold transition ${
                  botSettings.lotSize === lot
                    ? 'bg-cyan-500 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {lot.toFixed(2)}
              </button>
            ))}
          </div>
        </div>

        {/* Auto-Reversal Protection */}
        <label className="flex items-center gap-2 cursor-pointer bg-slate-900/90 px-3 py-1.5 rounded-xl border border-slate-800 hover:border-amber-500/50 transition">
          <input
            type="checkbox"
            checked={botSettings.autoReversalProtection}
            onChange={(e) => onUpdateBotSettings({ autoReversalProtection: e.target.checked })}
            className="w-4 h-4 text-amber-500 rounded border-slate-700 focus:ring-0"
          />
          <span className="text-amber-300 font-semibold flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            <span>{isAr ? 'حماية الإغلاق التلقائي عند تحذير الرادار' : 'Auto-Exit on Reversal Radar'}</span>
          </span>
        </label>

        {/* Trailing Stop */}
        <label className="flex items-center gap-2 cursor-pointer bg-slate-900/90 px-3 py-1.5 rounded-xl border border-slate-800 hover:border-cyan-500/50 transition">
          <input
            type="checkbox"
            checked={botSettings.trailingStopEnabled}
            onChange={(e) => onUpdateBotSettings({ trailingStopEnabled: e.target.checked })}
            className="w-4 h-4 text-cyan-500 rounded border-slate-700 focus:ring-0"
          />
          <span className="text-cyan-300 font-semibold">
            {isAr ? 'تفعيل الوقف المتحرك (Trailing SL)' : 'Trailing Stop Loss'}
          </span>
        </label>

      </div>

      {/* Active Positions Table */}
      <div className="p-3 sm:p-4">
        <h3 className="text-xs font-bold text-slate-300 mb-2 flex items-center gap-1.5">
          <Flame className="w-3.5 h-3.5 text-cyan-400" />
          <span>{isAr ? `الصفقات المفتوحة حالياً (${openPositions.length})` : `Active Positions (${openPositions.length})`}</span>
        </h3>

        {openPositions.length === 0 ? (
          <div className="py-8 text-center bg-slate-900/30 rounded-xl border border-slate-800/60 text-xs text-slate-500">
            <Bot className="w-8 h-8 mx-auto text-slate-600 mb-2" />
            <p>{isAr ? 'لا توجد صفقات مفتوحة حالياً. الروبوت يراقب إشارات الشمعة القادمة للدخول الفوري.' : 'No open positions. Waiting for high-confidence sniper signal.'}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-mono">
                  <th className="pb-2 px-2 text-right">{isAr ? 'الأصل' : 'Asset'}</th>
                  <th className="pb-2 px-2 text-center">{isAr ? 'النوع' : 'Type'}</th>
                  <th className="pb-2 px-2 text-center">{isAr ? 'العقد' : 'Lot'}</th>
                  <th className="pb-2 px-2 text-center">{isAr ? 'سعر الدخول' : 'Entry'}</th>
                  <th className="pb-2 px-2 text-center">{isAr ? 'السعر اللحظي' : 'Current'}</th>
                  <th className="pb-2 px-2 text-center">{isAr ? 'الهدف / الوقف' : 'TP / SL'}</th>
                  <th className="pb-2 px-2 text-center">{isAr ? 'الربح / الخسارة' : 'Floating P&L'}</th>
                  <th className="pb-2 px-2 text-center">{isAr ? 'إجراء' : 'Action'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850">
                {openPositions.map((pos) => {
                  const isBuy = pos.type === 'BUY';
                  const isProfit = pos.pnl >= 0;
                  return (
                    <tr key={pos.id} className="hover:bg-slate-900/60 transition">
                      <td className="py-2.5 px-2 font-bold text-slate-200 text-right">
                        {pos.asset}
                      </td>
                      <td className="py-2.5 px-2 text-center">
                        <span className={`px-2 py-0.5 rounded font-extrabold text-[10px] ${
                          isBuy ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                        }`}>
                          {pos.type}
                        </span>
                      </td>
                      <td className="py-2.5 px-2 text-center font-mono text-slate-300">{pos.lotSize.toFixed(2)}</td>
                      <td className="py-2.5 px-2 text-center font-mono text-slate-300">{pos.entryPrice}</td>
                      <td className="py-2.5 px-2 text-center font-mono font-bold text-cyan-300">{pos.currentPrice}</td>
                      <td className="py-2.5 px-2 text-center font-mono text-[11px] text-slate-400">
                        <span className="text-emerald-400">{pos.takeProfit}</span> / <span className="text-rose-400">{pos.stopLoss}</span>
                      </td>
                      <td className="py-2.5 px-2 text-center font-mono font-bold">
                        <span className={`px-2 py-1 rounded ${isProfit ? 'bg-emerald-950/80 text-emerald-400' : 'bg-rose-950/80 text-rose-400'}`}>
                          {isProfit ? '+' : ''}${pos.pnl.toFixed(2)} ({pos.pnlPips > 0 ? '+' : ''}{pos.pnlPips.toFixed(1)}p)
                        </span>
                      </td>
                      <td className="py-2.5 px-2 text-center">
                        <button
                          onClick={() => onClosePosition(pos.id)}
                          className="px-2.5 py-1 rounded-lg bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/40 transition text-xs font-semibold"
                        >
                          {isAr ? 'إغلاق' : 'Close'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Live Robot Execution Stream Logs */}
      <div className="p-3 bg-slate-900/40 border-t border-slate-800 text-[11px] font-mono text-slate-400">
        <div className="flex items-center gap-2 text-slate-300 font-bold mb-1.5">
          <History className="w-3.5 h-3.5 text-cyan-400" />
          <span>{isAr ? 'سجل العمليات اللحظية للروبوت' : 'Live Execution Stream Logs'}</span>
        </div>
        <div className="space-y-1 max-h-24 overflow-y-auto pr-1">
          {botLogs.slice(-4).map((log, idx) => (
            <div key={idx} className="flex items-center gap-1.5 text-slate-300">
              <span className="text-emerald-400">›</span>
              <span>{log}</span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
