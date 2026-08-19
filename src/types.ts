export type AssetId = 'XAUUSD' | 'EURUSD' | 'GBPUSD' | 'USDJPY' | 'BTCUSD';

export interface AssetInfo {
  id: AssetId;
  name: string;
  nameAr: string;
  category: 'Gold' | 'Forex' | 'Crypto';
  basePrice: number;
  digits: number;
  pipSize: number;
  spread: number;
  icon: string;
}

export type Timeframe = '5M' | '15M' | '1H' | '4H' | '1D';

export interface Candle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  ema20?: number;
  ema50?: number;
  ema200?: number;
  rsi?: number;
  signal?: 'BUY' | 'SELL' | null;
  signalConfidence?: number;
  isReversalWarning?: boolean;
  reversalReason?: string;
  orderBlock?: 'DEMAND' | 'SUPPLY' | null;
}

export interface TradingSignal {
  id: string;
  asset: AssetId;
  timeframe: Timeframe;
  type: 'BUY' | 'SELL' | 'NEUTRAL';
  entryPrice: number;
  stopLoss: number;
  takeProfit1: number;
  takeProfit2: number;
  takeProfit3: number;
  riskReward: string;
  confidence: number; // e.g. 96.5%
  timestamp: number;
  candleStatus: 'ACTIVE_CANDLE' | 'CONFIRMED';
  reasons: string[];
  reasonsAr: string[];
  isNoRepaint: boolean;
  accuracyRate: number; // e.g. 95
}

export interface ReversalAlert {
  active: boolean;
  dangerLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  probability: number; // percentage 0 - 100%
  candleIndex: number;
  price: number;
  message: string;
  messageAr: string;
  timeRemainingSeconds: number;
  actionRequiredAr: string;
  wickRejectionRatio: number; // e.g. 72%
  volumeSpikeRatio: number; // e.g. 85%
  rsiExhaustion: number; // e.g. 76.2
  orderFlowPressure: 'BUY_ABSORPTION' | 'SELL_ABSORPTION' | 'BALANCED';
  distanceToOpposingWallPips: number;
  reversalPhase: 'SCANNING' | 'BUILDUP' | 'IMMINENT' | 'REVERSING';
}

export interface TradePosition {
  id: string;
  asset: AssetId;
  type: 'BUY' | 'SELL';
  lotSize: number;
  entryPrice: number;
  currentPrice: number;
  stopLoss: number;
  takeProfit: number;
  pnl: number;
  pnlPips: number;
  openTime: number;
  status: 'OPEN' | 'CLOSED';
  closeReason?: 'TP_HIT' | 'SL_HIT' | 'EARLY_REVERSAL_CLOSE' | 'MANUAL_CLOSE';
  closePrice?: number;
  closeTime?: number;
  executedBy: 'ROBOT_AUTO' | 'MANUAL_SNIPER';
}

export interface BotSettings {
  autoTradingEnabled: boolean;
  autoReversalProtection: boolean; // Close immediately when reversal radar alarms
  lotSize: number;
  maxOpenTrades: number;
  trailingStopEnabled: boolean;
  trailingStopPips: number;
  minConfidence: number; // e.g. 90%
  soundAlerts: boolean;
  voiceAlerts: boolean;
  riskPerTradePercent: number;
}

export interface PerformanceStats {
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  winRate: number;
  totalProfit: number;
  profitFactor: number;
  maxDrawdown: number;
  reversalsAvoided: number;
}

export interface OrderBookItem {
  price: number;
  amount: number;
  total: number;
  percentage: number;
}
