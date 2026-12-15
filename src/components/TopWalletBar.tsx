import { ArrowDownToLine, Check, CloudRain, Gift, Wallet } from 'lucide-react';
import type { ClientUser, WalletType } from '../types';
import { SmartBalanceIcon } from './SmartBalanceIcon';

interface TopWalletBarProps {
  user: ClientUser;
  selectedWallet: WalletType;
  onSelectWallet: (wallet: WalletType) => void;
  onOpenWallet: () => void;
  compact?: boolean;
}

function formatWalletUsd(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, amount) : 0;
  if (safe > 0 && safe < 0.01) {
    return `$${safe.toFixed(4)}`;
  }
  return `$${safe.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function TopWalletBar({
  user,
  selectedWallet,
  onSelectWallet,
  onOpenWallet,
  compact = false,
}: TopWalletBarProps) {
  const mainBal = user.balances.USDT || 0;
  const rainBal = user.rainBalanceUsdt || 0;
  const bonusBal = user.bonusBalanceUsdt || 0;

  const rainLeft = Math.max(0, user.rainWagerRemainingUsd || 0);
  const rainTarget = Math.max(user.rainWagerTargetUsd || 0, rainLeft);
  const rainPct =
    rainTarget > 0
      ? Math.min(100, (Math.max(0, rainTarget - rainLeft) / rainTarget) * 100)
      : 100;

  const bonusLeft = Math.max(0, user.bonusWagerRemainingUsd || 0);
  const bonusTarget = Math.max(user.bonusWagerTargetUsd || 0, bonusLeft);
  const bonusPct =
    bonusTarget > 0
      ? Math.min(100, (Math.max(0, bonusTarget - bonusLeft) / bonusTarget) * 100)
      : 100;

  const wallets: {
    id: WalletType;
    label: string;
    balance: number;
    progressPct: number;
    statusHint: string;
    icon: typeof Wallet;
    activeClass: string;
    iconActiveClass: string;
    balActiveClass: string;
    depositBtnClass: string;
  }[] = [
    {
      id: 'main',
      label: 'Main',
      balance: mainBal,
      progressPct: 100,
      statusHint: '0x Wager',
      icon: Wallet,
      activeClass:
        'bg-amber-500/15 dark:bg-amber-500/20 border-amber-500/65 text-amber-900 dark:text-amber-200 shadow-xs',
      iconActiveClass: 'text-amber-600 dark:text-amber-400',
      balActiveClass: 'text-amber-800 dark:text-amber-300',
      depositBtnClass:
        'bg-gradient-to-r from-yellow-400 via-amber-400 to-orange-500 text-stone-950',
    },
    {
      id: 'rain',
      label: 'Rain',
      balance: rainBal,
      progressPct: rainPct,
      statusHint: rainLeft > 0.005 ? `${rainPct.toFixed(0)}% Wager` : 'Unlocked',
      icon: CloudRain,
      activeClass:
        'bg-sky-500/15 dark:bg-sky-500/20 border-sky-500/65 text-sky-900 dark:text-sky-200 shadow-xs',
      iconActiveClass: 'text-sky-600 dark:text-sky-400',
      balActiveClass: 'text-sky-800 dark:text-sky-300',
      depositBtnClass:
        'bg-gradient-to-r from-sky-400 via-cyan-400 to-blue-600 text-slate-950',
    },
    {
      id: 'bonus',
      label: 'Bonus',
      balance: bonusBal,
      progressPct: bonusPct,
      statusHint: bonusLeft > 0.005 ? `${bonusPct.toFixed(0)}% Wager` : 'Unlocked',
      icon: Gift,
      activeClass:
        'bg-rose-500/15 dark:bg-rose-500/20 border-rose-500/65 text-rose-900 dark:text-rose-200 shadow-xs',
      iconActiveClass: 'text-rose-600 dark:text-rose-400',
      balActiveClass: 'text-rose-800 dark:text-rose-300',
      depositBtnClass:
        'bg-gradient-to-r from-rose-500 via-red-500 to-orange-500 text-white',
    },
  ];

  const activeWalletObj = wallets.find((w) => w.id === selectedWallet) || wallets[0];

  if (compact) {
    return (
      <div className="space-y-1.5 w-full">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onOpenWallet}
            className="flex items-center gap-2 min-w-0 cursor-pointer text-left"
          >
            <SmartBalanceIcon
              walletType={activeWalletObj.id}
              balance={activeWalletObj.balance}
              progressPct={activeWalletObj.progressPct}
              size="md"
              active
            />
            <div className="min-w-0 leading-tight">
              <div className="text-[10px] font-mono text-stone-500 dark:text-stone-400 truncate">
                {activeWalletObj.label} Wallet · {activeWalletObj.statusHint}
              </div>
              <div className="text-sm font-mono tabular-nums font-extrabold text-stone-900 dark:text-white truncate">
                {formatWalletUsd(activeWalletObj.balance)} USDT
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenWallet}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-bold text-[11px] whitespace-nowrap shrink-0 cursor-pointer shadow-xs transition-all hover:brightness-105 ${activeWalletObj.depositBtnClass}`}
          >
            <ArrowDownToLine className="w-3 h-3 shrink-0" />
            <span>Deposit</span>
          </button>
        </div>

        <div
          className="grid grid-cols-3 gap-1.5 w-full"
          role="group"
          aria-label="Select active playing wallet"
        >
          {wallets.map((w) => {
            const Icon = w.icon;
            const isActive = selectedWallet === w.id;
            return (
              <button
                key={w.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onSelectWallet(w.id)}
                title={`Switch to ${w.label} Wallet (${formatWalletUsd(w.balance)} USDT)`}
                className={`flex items-center justify-between gap-1 rounded-lg border px-2 py-1.5 min-w-0 transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? w.activeClass
                    : 'bg-white/85 dark:bg-[#1B1A1E]/90 border-stone-200/80 dark:border-white/[0.08] text-stone-700 dark:text-slate-300'
                }`}
              >
                <span className="inline-flex items-center gap-1 min-w-0">
                  <Icon
                    className={`w-3 h-3 shrink-0 ${
                      isActive ? w.iconActiveClass : 'text-stone-500 dark:text-stone-400'
                    }`}
                  />
                  <span className="text-[10.5px] font-semibold truncate">{w.label}</span>
                </span>
                <span
                  className={`text-[10.5px] font-mono tabular-nums font-bold shrink-0 ${
                    isActive ? w.balActiveClass : 'text-stone-900 dark:text-stone-100'
                  }`}
                >
                  {formatWalletUsd(w.balance)}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2.5 min-w-0">
      {/* Bigger Smart Animated Active Balance Display */}
      <button
        type="button"
        onClick={onOpenWallet}
        title={`Active: ${activeWalletObj.label} Wallet (${activeWalletObj.statusHint}) — Click to open wallet details`}
        className="flex items-center gap-2.5 pl-1 pr-3 py-1 rounded-xl border border-stone-200/90 dark:border-white/[0.1] bg-white/95 dark:bg-[#141317]/95 hover:border-[var(--wallet-accent-strong)] transition-all cursor-pointer shrink-0 group shadow-xs"
      >
        <SmartBalanceIcon
          walletType={activeWalletObj.id}
          balance={activeWalletObj.balance}
          progressPct={activeWalletObj.progressPct}
          size="md"
          active
        />
        <div className="text-left leading-tight">
          <div className="text-[10px] font-mono text-stone-500 dark:text-stone-400 flex items-center gap-1 whitespace-nowrap">
            <span>{activeWalletObj.label}</span>
            <span aria-hidden="true">·</span>
            <span className={activeWalletObj.iconActiveClass}>{activeWalletObj.statusHint}</span>
          </div>
          <div className="text-sm font-mono tabular-nums font-extrabold text-stone-900 dark:text-white whitespace-nowrap">
            {formatWalletUsd(activeWalletObj.balance)}
          </div>
        </div>
      </button>

      {/* Compact 3-Wallet Switcher with Smaller Icons */}
      <div
        className="flex items-center gap-1 bg-stone-100/90 dark:bg-[#0F0E11] border border-stone-200 dark:border-white/[0.09] rounded-xl p-1"
        role="group"
        aria-label="Select active playing wallet"
      >
        {wallets.map((w) => {
          const Icon = w.icon;
          const isActive = selectedWallet === w.id;
          return (
            <button
              key={w.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelectWallet(w.id)}
              title={`Use ${w.label} Wallet (${formatWalletUsd(w.balance)} USDT) — changes site UI theme`}
              className={`flex items-center gap-1.5 rounded-lg border px-2 py-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                isActive
                  ? w.activeClass
                  : 'bg-white/80 dark:bg-[#1B1A1E]/85 border-stone-200/70 dark:border-transparent text-stone-700 dark:text-stone-300 hover:bg-white dark:hover:bg-[#252329]'
              }`}
            >
              <Icon
                className={`w-3 h-3 shrink-0 ${
                  isActive ? w.iconActiveClass : 'text-stone-500 dark:text-stone-400'
                }`}
              />
              <span className="text-[11px] font-semibold tracking-tight">{w.label}</span>
              <span
                className={`text-[11px] font-mono tabular-nums font-bold ${
                  isActive ? w.balActiveClass : 'text-stone-900 dark:text-stone-100'
                }`}
              >
                {formatWalletUsd(w.balance)}
              </span>
              {isActive && (
                <Check className={`w-2.5 h-2.5 shrink-0 ${w.iconActiveClass}`} aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>

      {/* Separate Deposit Bar Button */}
      <button
        type="button"
        onClick={onOpenWallet}
        title="Open Separate Deposit & Cashier Bar"
        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer shadow-sm transition-all hover:brightness-105 ${activeWalletObj.depositBtnClass}`}
      >
        <ArrowDownToLine className="w-3.5 h-3.5 shrink-0" />
        <span>Deposit</span>
      </button>
    </div>
  );
}
