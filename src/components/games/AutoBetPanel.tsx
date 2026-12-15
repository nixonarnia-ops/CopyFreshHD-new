import { useEffect, useRef, useState } from 'react';
import { Bot, Square } from 'lucide-react';

type BetStrategy =
  | 'fixed'
  | 'increase_on_loss'
  | 'decrease_on_loss'
  | 'increase_on_win'
  | 'decrease_on_win';

interface AutoBetPanelProps {
  balance: number;
  userSignedIn: boolean;
  onRequireAuth: () => void;
  unsupported?: boolean;
}

interface AutoBetSettings {
  baseBet: number;
  numberOfBets: number;
  delayMs: number;
  strategy: BetStrategy;
  multiplier: number;
  stopProfit: number;
  stopLoss: number;
}

const STORAGE_KEY = 'copyfreshhd:auto-bet-settings';
const DEFAULT_SETTINGS: AutoBetSettings = {
  baseBet: 1,
  numberOfBets: 100,
  delayMs: 900,
  strategy: 'fixed',
  multiplier: 2,
  stopProfit: 0,
  stopLoss: 0,
};

function loadSettings(): AutoBetSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}') };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

const sleep = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

export function AutoBetPanel({
  balance,
  userSignedIn,
  onRequireAuth,
  unsupported = false,
}: AutoBetPanelProps) {
  const [settings, setSettings] = useState<AutoBetSettings>(loadSettings);
  const [running, setRunning] = useState(false);
  const [betsPlaced, setBetsPlaced] = useState(0);
  const [currentBet, setCurrentBet] = useState(settings.baseBet);
  const runningRef = useRef(false);
  const balanceRef = useRef(balance);

  useEffect(() => {
    balanceRef.current = balance;
  }, [balance]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => () => {
    runningRef.current = false;
  }, []);

  const setInputValue = (input: HTMLInputElement | null, value: number) => {
    if (!input) return;
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
    setter?.call(input, value.toFixed(4).replace(/\.?0+$/, '') || '0');
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  };

  const stop = () => {
    runningRef.current = false;
    setRunning(false);
  };

  const start = async () => {
    if (!userSignedIn) {
      onRequireAuth();
      return;
    }
    if (unsupported) return;

    runningRef.current = true;
    setRunning(true);
    setBetsPlaced(0);

    let wager = Math.max(0.0001, Number(settings.baseBet) || 0.0001);
    let placed = 0;
    const initialBalance = balanceRef.current;
    setCurrentBet(wager);

    while (runningRef.current) {
      if (placed >= settings.numberOfBets && settings.numberOfBets > 0) break;

      const profit = balanceRef.current - initialBalance;
      if (settings.stopProfit > 0 && profit >= settings.stopProfit) break;
      if (settings.stopLoss > 0 && profit <= -settings.stopLoss) break;

      const playButton = document.querySelector<HTMLButtonElement>(
        '[data-auto-bet-play="true"]'
      );
      const betInput = document.querySelector<HTMLInputElement>(
        '[data-auto-bet-amount="true"]'
      );
      if (!playButton || !betInput) {
        await sleep(250);
        continue;
      }
      if (playButton.disabled) {
        await sleep(250);
        continue;
      }

      setInputValue(betInput, wager);
      await sleep(80);
      const beforeBalance = balanceRef.current;
      playButton.click();
      placed += 1;
      setBetsPlaced(placed);

      await sleep(350);
      const roundStartedAt = Date.now();
      let outcomeSeen = false;
      while (runningRef.current && Date.now() - roundStartedAt < 30000) {
        const balanceChanged =
          Math.abs(balanceRef.current - beforeBalance) > 0.0000001;
        const button = document.querySelector<HTMLButtonElement>(
          '[data-auto-bet-play="true"]'
        );
        if (balanceChanged && (!button || !button.disabled)) {
          outcomeSeen = true;
          break;
        }
        await sleep(180);
      }

      if (!outcomeSeen) await sleep(350);

      const delta = balanceRef.current - beforeBalance;
      const won = delta > 0.0000001;
      const lost = delta < -0.0000001;
      const factor = Math.max(0.01, Number(settings.multiplier) || 1);

      if (settings.strategy === 'increase_on_loss' && lost) wager *= factor;
      if (settings.strategy === 'decrease_on_loss' && lost) wager /= factor;
      if (settings.strategy === 'increase_on_win' && won) wager *= factor;
      if (settings.strategy === 'decrease_on_win' && won) wager /= factor;

      wager = Math.max(0.0001, wager);
      setCurrentBet(wager);
      setInputValue(
        document.querySelector<HTMLInputElement>('[data-auto-bet-amount="true"]'),
        wager
      );

      await sleep(Math.max(100, settings.delayMs));
    }

    runningRef.current = false;
    setRunning(false);
  };

  const update = <K extends keyof AutoBetSettings>(key: K, value: AutoBetSettings[K]) => {
    setSettings((previous) => ({ ...previous, [key]: value }));
  };

  if (unsupported) {
    return (
      <div className="rounded-xl border border-stone-200 dark:border-amber-500/[0.14] bg-white dark:bg-[#18171A] px-3.5 py-3 text-xs text-stone-500 dark:text-stone-400">
        This game already includes its own auto-play controls.
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-stone-200 dark:border-amber-500/[0.14] bg-white dark:bg-[#18171A] px-3.5 py-3">
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-violet-500/15 text-violet-600 dark:text-violet-300 flex items-center justify-center">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-stone-900 dark:text-white">Auto Bet</div>
            <div className="text-[10px] font-mono text-stone-500 dark:text-stone-400">
              {running ? `${betsPlaced} bets · ${currentBet.toFixed(4)} USDT` : 'Configure and start'}
            </div>
          </div>
        </div>
        {running ? (
          <button
            type="button"
            onClick={stop}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/15 border border-rose-500/35 text-rose-700 dark:text-rose-300 text-xs font-bold"
          >
            <Square className="w-3 h-3 fill-current" />
            Stop
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void start()}
            disabled={!userSignedIn}
            className="px-3 py-1.5 rounded-lg bg-violet-500 text-white text-xs font-bold disabled:opacity-50"
          >
            Start
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        <label className="text-[10px] text-stone-500 dark:text-stone-400">
          Base bet
          <input
            type="number"
            min="0.0001"
            step="any"
            value={settings.baseBet}
            onChange={(e) => update('baseBet', Number(e.target.value))}
            className="mt-1 w-full rounded-lg border border-stone-200 dark:border-amber-500/[0.14] bg-stone-50 dark:bg-[#111113] px-2 py-1.5 text-xs text-stone-900 dark:text-white"
          />
        </label>
        <label className="text-[10px] text-stone-500 dark:text-stone-400">
          Number of bets
          <input
            type="number"
            min="0"
            step="1"
            value={settings.numberOfBets}
            onChange={(e) => update('numberOfBets', Math.max(0, Number(e.target.value)))}
            className="mt-1 w-full rounded-lg border border-stone-200 dark:border-amber-500/[0.14] bg-stone-50 dark:bg-[#111113] px-2 py-1.5 text-xs text-stone-900 dark:text-white"
          />
        </label>
        <label className="text-[10px] text-stone-500 dark:text-stone-400">
          Delay (ms)
          <input
            type="number"
            min="100"
            step="100"
            value={settings.delayMs}
            onChange={(e) => update('delayMs', Math.max(100, Number(e.target.value)))}
            className="mt-1 w-full rounded-lg border border-stone-200 dark:border-amber-500/[0.14] bg-stone-50 dark:bg-[#111113] px-2 py-1.5 text-xs text-stone-900 dark:text-white"
          />
        </label>
        <label className="text-[10px] text-stone-500 dark:text-stone-400">
          Strategy
          <select
            value={settings.strategy}
            onChange={(e) => update('strategy', e.target.value as BetStrategy)}
            className="mt-1 w-full rounded-lg border border-stone-200 dark:border-amber-500/[0.14] bg-stone-50 dark:bg-[#111113] px-2 py-1.5 text-xs text-stone-900 dark:text-white"
          >
            <option value="fixed">Fixed</option>
            <option value="increase_on_loss">Increase on loss</option>
            <option value="decrease_on_loss">Decrease on loss</option>
            <option value="increase_on_win">Increase on win</option>
            <option value="decrease_on_win">Decrease on win</option>
          </select>
        </label>
        <label className="text-[10px] text-stone-500 dark:text-stone-400">
          Change factor
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={settings.multiplier}
            onChange={(e) => update('multiplier', Math.max(0.01, Number(e.target.value)))}
            className="mt-1 w-full rounded-lg border border-stone-200 dark:border-amber-500/[0.14] bg-stone-50 dark:bg-[#111113] px-2 py-1.5 text-xs text-stone-900 dark:text-white"
          />
        </label>
        <div className="grid grid-cols-2 gap-1">
          <label className="text-[10px] text-stone-500 dark:text-stone-400">
            Stop profit
            <input
              type="number"
              min="0"
              step="any"
              value={settings.stopProfit}
              onChange={(e) => update('stopProfit', Math.max(0, Number(e.target.value)))}
              className="mt-1 w-full rounded-lg border border-stone-200 dark:border-amber-500/[0.14] bg-stone-50 dark:bg-[#111113] px-2 py-1.5 text-xs text-stone-900 dark:text-white"
            />
          </label>
          <label className="text-[10px] text-stone-500 dark:text-stone-400">
            Stop loss
            <input
              type="number"
              min="0"
              step="any"
              value={settings.stopLoss}
              onChange={(e) => update('stopLoss', Math.max(0, Number(e.target.value)))}
              className="mt-1 w-full rounded-lg border border-stone-200 dark:border-amber-500/[0.14] bg-stone-50 dark:bg-[#111113] px-2 py-1.5 text-xs text-stone-900 dark:text-white"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
