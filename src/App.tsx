/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { 
  AssetId, 
  Timeframe, 
  Candle, 
  TradingSignal, 
  ReversalAlert, 
  TradePosition, 
  BotSettings, 
  PerformanceStats,
  OrderBookItem
} from './types';
import { 
  ASSETS, 
  generateInitialCandles, 
  evaluateSniperSignal, 
  checkEarlyReversalRadar, 
  generateOrderBook, 
  calculateEMA, 
  calculateRSI,
  getTimeframeSeconds
} from './utils/marketGenerator';
import { 
  playBuySignalSound, 
  playSellSignalSound, 
  playReversalWarningSound, 
  playTakeProfitSound, 
  playBotExecuteSound,
  speakArabicAlert
} from './utils/audio';

import { Header } from './components/Header';
import { SniperHeroSignal } from './components/SniperHeroSignal';
import { EarlyReversalRadar } from './components/EarlyReversalRadar';
import { CandlestickChart } from './components/CandlestickChart';
import { AutoTradingBotPanel } from './components/AutoTradingBotPanel';
import { MarketDepthDOM } from './components/MarketDepthDOM';
import { PineScriptModal } from './components/PineScriptModal';
import { AiAnalysisModal } from './components/AiAnalysisModal';
import { PriceCalibrationModal } from './components/PriceCalibrationModal';

export default function App() {
  // Localization: 'ar' by default
  const [lang, setLang] = useState<'ar' | 'en'>('ar');
  const isAr = lang === 'ar';

  // Asset & Timeframe
  const [currentAsset, setCurrentAsset] = useState<AssetId>('XAUUSD');
  const [currentTimeframe, setCurrentTimeframe] = useState<Timeframe>('1H');

  // Real-time Global / TradingView Live Rates State
  const [liveRates, setLiveRates] = useState<Record<string, { price: number; change24h: number; high24h: number; low24h: number; source: string }>>({});
  const [isLoadingRates, setIsLoadingRates] = useState<boolean>(false);
  const [isPriceModalOpen, setIsPriceModalOpen] = useState<boolean>(false);

  // Market Candles & Price
  const [candles, setCandles] = useState<Candle[]>([]);
  const [currentPrice, setCurrentPrice] = useState<number>(ASSETS.XAUUSD.basePrice);
  const [orderBook, setOrderBook] = useState<{ bids: OrderBookItem[]; asks: OrderBookItem[] }>({ bids: [], asks: [] });
  const [candleCountdown, setCandleCountdown] = useState<string>('00:48:15');

  // Signal & Reversal Radar
  const [activeSignal, setActiveSignal] = useState<TradingSignal | null>(null);
  const [reversalAlert, setReversalAlert] = useState<ReversalAlert>({
    active: false,
    dangerLevel: 'LOW',
    probability: 12,
    candleIndex: 0,
    price: 0,
    message: 'Safe Flow',
    messageAr: 'مسار التداول آمن ومستقر دون ارتداد',
    timeRemainingSeconds: 45,
    actionRequiredAr: 'استمر في الصفقة'
  });

  // Trading Positions & Robot
  const [positions, setPositions] = useState<TradePosition[]>([]);
  const [closedPositions, setClosedPositions] = useState<TradePosition[]>([]);
  const [botSettings, setBotSettings] = useState<BotSettings>({
    autoTradingEnabled: true,
    autoReversalProtection: true,
    lotSize: 0.50,
    maxOpenTrades: 3,
    trailingStopEnabled: true,
    trailingStopPips: 15,
    minConfidence: 94,
    soundAlerts: true,
    voiceAlerts: false,
    riskPerTradePercent: 1.5
  });

  const [stats, setStats] = useState<PerformanceStats>({
    totalTrades: 28,
    winningTrades: 27,
    losingTrades: 1,
    winRate: 96.4,
    totalProfit: 4850.20,
    profitFactor: 14.8,
    maxDrawdown: 1.8,
    reversalsAvoided: 9
  });

  const [botLogs, setBotLogs] = useState<string[]>([
    '🤖 [02:00:15] تم تهيئة مؤشر القناص 95% بنجاح على فريم 1H و 4H.',
    '⚡ [02:03:40] رصد تجمع سيولة مؤسسية وكسر منطقة عرض.',
    '✅ [02:08:12] تنفيذ صفقة شراء آلية XAU/USD بسعر 2684.50 وتحقيق الهدف الأول TP1 بنجاح.'
  ]);

  const [isExecuting, setIsExecuting] = useState<boolean>(false);
  const [isCodeModalOpen, setIsCodeModalOpen] = useState<boolean>(false);
  const [isAiScanOpen, setIsAiScanOpen] = useState<boolean>(false);
  const [tickSpeed, setTickSpeed] = useState<number>(1000); // 1 sec per tick

  // Refs for tracking changes across async intervals
  const lastSignalTypeRef = useRef<'BUY' | 'SELL' | 'NEUTRAL'>('NEUTRAL');
  const wasReversalRef = useRef<boolean>(false);

  // Fetch real-time market rates from /api/live-rates
  const fetchLiveRates = useCallback(async () => {
    setIsLoadingRates(true);
    try {
      const res = await fetch('/api/live-rates');
      if (res.ok) {
        const data = await res.json();
        if (data.rates) {
          setLiveRates(data.rates);
          // If current asset has a real live rate, update ASSETS basePrice
          if (data.rates[currentAsset]) {
            const liveP = data.rates[currentAsset].price;
            ASSETS[currentAsset].basePrice = liveP;
          }
        }
      }
    } catch (err) {
      console.debug('Failed to fetch live rates:', err);
    } finally {
      setIsLoadingRates(false);
    }
  }, [currentAsset]);

  // Sync specific price manually or from TradingView feed
  const handleSyncPrice = useCallback((assetId: AssetId, newPrice: number) => {
    ASSETS[assetId].basePrice = newPrice;
    if (assetId === currentAsset) {
      setCurrentPrice(newPrice);
      const newCandles = generateInitialCandles(assetId, currentTimeframe, 55, newPrice);
      setCandles(newCandles);
      const newSignal = evaluateSniperSignal(assetId, currentTimeframe, newCandles);
      setActiveSignal(newSignal);
      setOrderBook(generateOrderBook(newPrice, assetId));
    }
  }, [currentAsset, currentTimeframe]);

  // Initial load: Fetch real rates
  useEffect(() => {
    fetchLiveRates();
    const rateInterval = setInterval(fetchLiveRates, 25000);
    return () => clearInterval(rateInterval);
  }, [fetchLiveRates]);

  // Initialize market candles when asset or timeframe changes
  useEffect(() => {
    const liveTargetPrice = liveRates[currentAsset]?.price || ASSETS[currentAsset].basePrice;
    const initialCandles = generateInitialCandles(currentAsset, currentTimeframe, 55, liveTargetPrice);
    setCandles(initialCandles);
    const last = initialCandles[initialCandles.length - 1];
    setCurrentPrice(last.close);

    const initialSignal = evaluateSniperSignal(currentAsset, currentTimeframe, initialCandles);
    setActiveSignal(initialSignal);
    lastSignalTypeRef.current = initialSignal.type;

    const initialReversal = checkEarlyReversalRadar(initialCandles, initialSignal);
    setReversalAlert(initialReversal);

    setOrderBook(generateOrderBook(last.close, currentAsset));
  }, [currentAsset, currentTimeframe]);

  // Execute Trade Helper
  const executeTrade = useCallback((
    type: 'BUY' | 'SELL',
    executedBy: 'ROBOT_AUTO' | 'MANUAL_SNIPER' = 'MANUAL_SNIPER'
  ) => {
    if (!activeSignal) return;

    setIsExecuting(true);
    const asset = ASSETS[currentAsset];
    const newPos: TradePosition = {
      id: `POS-${Date.now()}`,
      asset: currentAsset,
      type,
      lotSize: botSettings.lotSize,
      entryPrice: currentPrice,
      currentPrice: currentPrice,
      stopLoss: activeSignal.stopLoss,
      takeProfit: activeSignal.takeProfit2,
      pnl: 0,
      pnlPips: 0,
      openTime: Date.now(),
      status: 'OPEN',
      executedBy
    };

    setPositions(prev => [newPos, ...prev]);

    // Sound & Notification
    if (botSettings.soundAlerts) {
      if (executedBy === 'ROBOT_AUTO') playBotExecuteSound();
      else if (type === 'BUY') playBuySignalSound();
      else playSellSignalSound();
    }

    const logMsg = executedBy === 'ROBOT_AUTO'
      ? `🤖 [${new Date().toLocaleTimeString()}] تم تنفيذ صفقة ${type === 'BUY' ? 'شراء' : 'بيع'} آلية لزوج ${currentAsset} بحجم ${botSettings.lotSize} Lot بسعر ${currentPrice}`
      : `⚡ [${new Date().toLocaleTimeString()}] تم تنفيذ صفقة ${type === 'BUY' ? 'شراء' : 'بيع'} يدوية فورية بسعر ${currentPrice}`;

    setBotLogs(prev => [...prev.slice(-20), logMsg]);
    setTimeout(() => setIsExecuting(false), 300);
  }, [activeSignal, currentAsset, currentPrice, botSettings]);

  // Close Single Position Helper
  const closePosition = useCallback((id: string, reason: TradePosition['closeReason'] = 'MANUAL_CLOSE') => {
    setPositions(prev => {
      const target = prev.find(p => p.id === id);
      if (!target) return prev;

      const isProfit = target.pnl > 0;
      const closed: TradePosition = {
        ...target,
        status: 'CLOSED',
        closeReason: reason,
        closePrice: target.currentPrice,
        closeTime: Date.now()
      };

      setClosedPositions(c => [closed, ...c]);

      // Update stats
      setStats(st => {
        const total = st.totalTrades + 1;
        const wins = st.winningTrades + (isProfit ? 1 : 0);
        const losses = st.losingTrades + (!isProfit ? 1 : 0);
        const prof = st.totalProfit + target.pnl;
        const avoided = reason === 'EARLY_REVERSAL_CLOSE' ? st.reversalsAvoided + 1 : st.reversalsAvoided;
        return {
          ...st,
          totalTrades: total,
          winningTrades: wins,
          losingTrades: losses,
          winRate: Number(((wins / total) * 100).toFixed(1)),
          totalProfit: Number(prof.toFixed(2)),
          reversalsAvoided: avoided
        };
      });

      if (isProfit && botSettings.soundAlerts) {
        playTakeProfitSound();
        confetti({
          particleCount: 40,
          spread: 60,
          origin: { y: 0.7 }
        });
      }

      const logMsg = `🔒 [${new Date().toLocaleTimeString()}] إغلاق صفقة ${target.type} (${reason === 'EARLY_REVERSAL_CLOSE' ? 'حماية رادار الانعكاس' : isProfit ? 'جني أرباح TP' : 'إغلاق يدوي'}) بربح: $${target.pnl.toFixed(2)}`;
      setBotLogs(l => [...l.slice(-20), logMsg]);

      return prev.filter(p => p.id !== id);
    });
  }, [botSettings.soundAlerts]);

  // Emergency Close All Positions (On Reversal Warning or Manual Button)
  const closeAllPositions = useCallback((reason: TradePosition['closeReason'] = 'MANUAL_CLOSE') => {
    positions.filter(p => p.status === 'OPEN').forEach(p => closePosition(p.id, reason));
  }, [positions, closePosition]);

  // Continuous Market Tick Simulator & Bot Trigger Engine
  useEffect(() => {
    const interval = setInterval(() => {
      setCandles(prevCandles => {
        if (prevCandles.length === 0) return prevCandles;

        const asset = ASSETS[currentAsset];
        const lastCandle = { ...prevCandles[prevCandles.length - 1] };
        
        // Micro-price tick movement
        const pip = asset.pipSize;
        const tickMove = (Math.random() - 0.485) * pip * (currentAsset === 'XAUUSD' ? 3.5 : 1.8);
        const newPrice = Number((lastCandle.close + tickMove).toFixed(asset.digits));

        lastCandle.close = newPrice;
        lastCandle.high = Math.max(lastCandle.high, newPrice);
        lastCandle.low = Math.min(lastCandle.low, newPrice);
        lastCandle.volume += Math.floor(Math.random() * 25) + 5;

        const updatedCandles = [...prevCandles.slice(0, -1), lastCandle];

        // Recalculate indicators
        const closes = updatedCandles.map(c => c.close);
        const ema20 = calculateEMA(closes, 20);
        const ema50 = calculateEMA(closes, 50);
        const ema200 = calculateEMA(closes, 200);
        const rsi = calculateRSI(closes, 14);

        lastCandle.ema20 = Number(ema20[ema20.length - 1]?.toFixed(asset.digits));
        lastCandle.ema50 = Number(ema50[ema50.length - 1]?.toFixed(asset.digits));
        lastCandle.ema200 = Number(ema200[ema200.length - 1]?.toFixed(asset.digits));
        lastCandle.rsi = Number(rsi[rsi.length - 1]?.toFixed(1));

        setCurrentPrice(newPrice);

        // Evaluate 95% Sniper Signal in active candle
        const newSignal = evaluateSniperSignal(currentAsset, currentTimeframe, updatedCandles);
        setActiveSignal(newSignal);

        // Check Early Reversal Warning Radar
        const reversal = checkEarlyReversalRadar(updatedCandles, newSignal);
        setReversalAlert(reversal);

        // Audio & Visual Warning on sudden reversal detection
        if (reversal.active && !wasReversalRef.current) {
          wasReversalRef.current = true;
          if (botSettings.soundAlerts) {
            playReversalWarningSound();
          }
          if (botSettings.voiceAlerts) {
            speakArabicAlert('انتبه! رادار الانعكاس يرصد ارتداد وشيك');
          }

          // Auto-Exit Bot Protection if enabled
          if (botSettings.autoTradingEnabled && botSettings.autoReversalProtection) {
            closeAllPositions('EARLY_REVERSAL_CLOSE');
          }
        } else if (!reversal.active) {
          wasReversalRef.current = false;
        }

        // Auto-Robot Execution when new Signal occurs
        if (
          botSettings.autoTradingEnabled &&
          newSignal.type !== 'NEUTRAL' &&
          newSignal.confidence >= botSettings.minConfidence &&
          positions.filter(p => p.status === 'OPEN').length < botSettings.maxOpenTrades
        ) {
          // If signal changed and no position in same direction
          const hasSamePosition = positions.some(p => p.status === 'OPEN' && p.type === newSignal.type);
          if (!hasSamePosition && lastSignalTypeRef.current !== newSignal.type) {
            lastSignalTypeRef.current = newSignal.type;
            executeTrade(newSignal.type, 'ROBOT_AUTO');
          }
        }

        // Update Open Positions Floating P&L and TP/SL check
        setPositions(prevPos => {
          return prevPos.map(pos => {
            if (pos.status !== 'OPEN') return pos;

            const isBuy = pos.type === 'BUY';
            const priceDiff = isBuy ? newPrice - pos.entryPrice : pos.entryPrice - newPrice;
            const pips = priceDiff / asset.pipSize;
            const pnlDollars = Number((pips * pos.lotSize * (currentAsset === 'XAUUSD' ? 10 : 100)).toFixed(2));

            // Auto TP hit
            if (isBuy && newPrice >= pos.takeProfit) {
              setTimeout(() => closePosition(pos.id, 'TP_HIT'), 50);
            } else if (!isBuy && newPrice <= pos.takeProfit) {
              setTimeout(() => closePosition(pos.id, 'TP_HIT'), 50);
            }

            // Auto SL hit
            if (isBuy && newPrice <= pos.stopLoss) {
              setTimeout(() => closePosition(pos.id, 'SL_HIT'), 50);
            } else if (!isBuy && newPrice >= pos.stopLoss) {
              setTimeout(() => closePosition(pos.id, 'SL_HIT'), 50);
            }

            return {
              ...pos,
              currentPrice: newPrice,
              pnl: pnlDollars,
              pnlPips: pips
            };
          });
        });

        // Update DOM Order Book
        setOrderBook(generateOrderBook(newPrice, currentAsset));

        return updatedCandles;
      });
    }, tickSpeed);

    return () => clearInterval(interval);
  }, [currentAsset, currentTimeframe, botSettings, tickSpeed, executeTrade, closePosition, closeAllPositions, positions]);

  // Candle close countdown timer simulator
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const sec = 59 - now.getSeconds();
      const min = 59 - now.getMinutes();
      const hrs = currentTimeframe === '4H' ? 3 - (now.getHours() % 4) : 0;

      const pad = (n: number) => n.toString().padStart(2, '0');
      setCandleCountdown(`${pad(hrs)}:${pad(min)}:${pad(sec)}`);
    }, 1000);
    return () => clearInterval(timer);
  }, [currentTimeframe]);

  const assetInfo = ASSETS[currentAsset];

  return (
    <div 
      className={`min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500 selection:text-slate-950 ${isAr ? 'rtl' : 'ltr'}`}
      dir={isAr ? 'rtl' : 'ltr'}
    >
      {/* Navigation Header */}
      <Header
        currentAsset={currentAsset}
        onSelectAsset={setCurrentAsset}
        currentTimeframe={currentTimeframe}
        onSelectTimeframe={setCurrentTimeframe}
        soundEnabled={botSettings.soundAlerts}
        onToggleSound={() => setBotSettings(s => ({ ...s, soundAlerts: !s.soundAlerts }))}
        botEnabled={botSettings.autoTradingEnabled}
        onToggleBot={() => setBotSettings(s => ({ ...s, autoTradingEnabled: !s.autoTradingEnabled }))}
        onOpenCodeModal={() => setIsCodeModalOpen(true)}
        onOpenAiScan={() => setIsAiScanOpen(true)}
        onOpenPriceCalibration={() => setIsPriceModalOpen(true)}
        isLiveSyncActive={Boolean(liveRates[currentAsset])}
        lang={lang}
        onToggleLang={() => setLang(l => (l === 'ar' ? 'en' : 'ar'))}
        tickSpeed={tickSpeed}
        onChangeTickSpeed={setTickSpeed}
      />

      {/* Main Terminal Layout */}
      <main className="max-w-7xl mx-auto p-3 sm:p-5 space-y-4">
        
        {/* 1. Primary 95% Sniper Signal Hero */}
        {activeSignal && (
          <SniperHeroSignal
            signal={activeSignal}
            asset={assetInfo}
            currentPrice={currentPrice}
            candleCountdown={candleCountdown}
            onExecuteTrade={(type) => executeTrade(type, 'MANUAL_SNIPER')}
            botEnabled={botSettings.autoTradingEnabled}
            isExecuting={isExecuting}
            lang={lang}
          />
        )}

        {/* 2. Early Reversal Warning Radar */}
        <EarlyReversalRadar
          reversal={reversalAlert}
          onEmergencyClose={() => closeAllPositions('EARLY_REVERSAL_CLOSE')}
          hasOpenTrades={positions.filter(p => p.status === 'OPEN').length > 0}
          autoProtectionEnabled={botSettings.autoReversalProtection}
          lang={lang}
        />

        {/* 3. Main Chart & Depth of Market Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          
          {/* Interactive Candlestick Chart (3 Cols on Desktop) */}
          <div className="lg:col-span-3">
            <CandlestickChart
              candles={candles}
              asset={assetInfo}
              timeframe={currentTimeframe}
              currentPrice={currentPrice}
              lang={lang}
            />
          </div>

          {/* Depth of Market & Liquidity Wall (1 Col on Desktop) */}
          <div className="lg:col-span-1">
            <MarketDepthDOM
              bids={orderBook.bids}
              asks={orderBook.asks}
              asset={assetInfo}
              currentPrice={currentPrice}
              lang={lang}
            />
          </div>

        </div>

        {/* 4. Automated Trading Bot Execution Panel */}
        <AutoTradingBotPanel
          positions={positions}
          closedPositions={closedPositions}
          botSettings={botSettings}
          onUpdateBotSettings={(s) => setBotSettings(prev => ({ ...prev, ...s }))}
          stats={stats}
          onClosePosition={(id) => closePosition(id, 'MANUAL_CLOSE')}
          onCloseAllPositions={() => closeAllPositions('MANUAL_CLOSE')}
          lang={lang}
          botLogs={botLogs}
        />

      </main>

      {/* PineScript & MT5 Export Code Modal */}
      <PineScriptModal
        isOpen={isCodeModalOpen}
        onClose={() => setIsCodeModalOpen(false)}
        asset={currentAsset}
        lang={lang}
      />

      {/* TradingView Live Price Calibration Modal */}
      <PriceCalibrationModal
        isOpen={isPriceModalOpen}
        onClose={() => setIsPriceModalOpen(false)}
        currentAsset={currentAsset}
        currentPrice={currentPrice}
        liveRates={liveRates}
        onSyncPrice={handleSyncPrice}
        onFetchLiveRates={fetchLiveRates}
        isLoadingRates={isLoadingRates}
        lang={lang}
      />

      {/* AI Market Scan Modal */}
      {activeSignal && (
        <AiAnalysisModal
          isOpen={isAiScanOpen}
          onClose={() => setIsAiScanOpen(false)}
          signal={activeSignal}
          asset={assetInfo}
          timeframe={currentTimeframe}
          currentPrice={currentPrice}
          rsi={candles[candles.length - 1]?.rsi || 50}
          reversalRisk={reversalAlert.probability}
          lang={lang}
        />
      )}

      {/* Footer info */}
      <footer className="max-w-7xl mx-auto px-4 py-6 border-t border-slate-900 text-center text-xs text-slate-500 font-mono">
        <p>{isAr ? 'مؤشر القناص المهكر 95% VIP - محرك إشارات الفوركس والذهب اللحظي والروبوت الذكي' : 'Quantum Sniper 95% VIP Forex & Gold Intra-Candle Signal Terminal'}</p>
        <p className="mt-1 text-[11px] text-slate-600">
          Zero-Lag No-Repaint Architecture • Pre-Reversal Early Radar • 1H & 4H High Confluence
        </p>
      </footer>

    </div>
  );
}
