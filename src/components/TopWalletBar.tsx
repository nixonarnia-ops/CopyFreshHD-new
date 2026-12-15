import { useEffect, useId, useRef, useState } from 'react';
import { ArrowDownToLine, Check, ChevronDown } from 'lucide-react';
import type { ClientUser, WalletType } from '../types';
import { SmartBalanceIcon, WalletCurrencyMark } from './SmartBalanceIcon';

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
  const [walletsOpen, setWalletsOpen] = useState(false);
  const [walletSwitcherMounted, setWalletSwitcherMounted] = useState(false);
  const [walletSwitcherClosing, setWalletSwitcherClosing] = useState(false);
  const walletSwitcherCloseTimerRef = useRef<number | null>(null);
  const walletSwitcherId = useId();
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

  useEffect(() => () => {
    if (walletSwitcherCloseTimerRef.current !== null) {
      window.clearTimeout(walletSwitcherCloseTimerRef.current);
    }
  }, []);

  const closeWalletSwitcher = () => {
    if (!walletsOpen || walletSwitcherClosing) return;
    setWalletsOpen(false);
    setWalletSwitcherClosing(true);
    walletSwitcherCloseTimerRef.current = window.setTimeout(() => {
      setWalletSwitcherMounted(false);
      setWalletSwitcherClosing(false);
      walletSwitcherCloseTimerRef.current = null;
    }, 160);
  };

  const toggleWalletSwitcher = () => {
    if (walletsOpen) {
      closeWalletSwitcher();
      return;
    }
    if (walletSwitcherCloseTimerRef.current !== null) {
      window.clearTimeout(walletSwitcherCloseTimerRef.current);
      walletSwitcherCloseTimerRef.current = null;
    }
    setWalletSwitcherClosing(false);
    setWalletSwitcherMounted(true);
    setWalletsOpen(true);
  };

  const wallets: {
    id: WalletType;
    label: string;
    balance: number;
    progressPct: number;
    statusHint: string;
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
      <div className="relative w-full">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={toggleWalletSwitcher}
            aria-expanded={walletsOpen}
            aria-controls={walletSwitcherId}
            title="Choose active wallet"
            className="flex min-h-12 items-center gap-2.5 min-w-0 cursor-pointer text-left"
          >
            <SmartBalanceIcon
              walletType={activeWalletObj.id}
              balance={activeWalletObj.balance}
              progressPct={activeWalletObj.progressPct}
              size="lg"
              active
            />
            <div className="min-w-0 leading-tight">
              <div className="text-[11px] font-mono text-stone-500 dark:text-stone-400 truncate">
                {activeWalletObj.label} Wallet · {activeWalletObj.statusHint}
              </div>
              <div className="text-base font-mono tabular-nums font-extrabold text-stone-900 dark:text-white truncate">
                {formatWalletUsd(activeWalletObj.balance)} USDT
              </div>
            </div>
            <ChevronDown
              className={`w-4 h-4 shrink-0 text-stone-500 transition-transform ${
                walletsOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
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

        {walletSwitcherMounted && (
          <div
            id={walletSwitcherId}
            aria-hidden={walletSwitcherClosing}
            className={`absolute left-0 right-0 top-full z-50 mt-2 grid grid-cols-1 gap-1.5 rounded-xl border border-stone-200 bg-white p-2 shadow-xl dark:border-white/[0.1] dark:bg-[#18171A] ${
              walletSwitcherClosing ? 'animate-wallet-switcher-out' : 'animate-wallet-switcher-in'
            }`}
            role="group"
            aria-label="Select active playing wallet"
          >
            {wallets.map((w) => {
              const isActive = selectedWallet === w.id;
              return (
                <button
                  key={w.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => {
                    onSelectWallet(w.id);
                    closeWalletSwitcher();
                  }}
                  title={`Switch to ${w.label} Wallet (${formatWalletUsd(w.balance)} USDT)`}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 min-w-0 transition-all cursor-pointer whitespace-nowrap ${
                    isActive
                      ? w.activeClass
                      : 'bg-white/85 dark:bg-[#1B1A1E]/90 border-stone-200/80 dark:border-white/[0.08] text-stone-700 dark:text-slate-300'
                  }`}
                >
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <WalletCurrencyMark walletType={w.id} />
                    <span className="text-xs font-semibold truncate">{w.label} Wallet</span>
                  </span>
                  <span
                    className={`text-xs font-mono tabular-nums font-bold shrink-0 ${
                      isActive ? w.balActiveClass : 'text-stone-900 dark:text-stone-100'
                    }`}
                  >
                    {formatWalletUsd(w.balance)} USDT
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="relative flex items-center gap-2.5 min-w-0">
      {/* Bigger Smart Animated Active Balance Display */}
      <button
        type="button"
        onClick={toggleWalletSwitcher}
        aria-expanded={walletsOpen}
        aria-controls={walletSwitcherId}
        title={`Active: ${activeWalletObj.label} Wallet (${activeWalletObj.statusHint}) — Choose wallet`}
        className="flex min-h-12 items-center gap-3 pl-1.5 pr-3.5 py-1.5 rounded-xl border border-stone-200/90 dark:border-white/[0.1] bg-white/95 dark:bg-[#141317]/95 hover:border-[var(--wallet-accent-strong)] transition-all cursor-pointer shrink-0 group shadow-xs"
      >
        <SmartBalanceIcon
          walletType={activeWalletObj.id}
          balance={activeWalletObj.balance}
          progressPct={activeWalletObj.progressPct}
          size="lg"
          active
        />
        <div className="text-left leading-tight">
          <div className="text-[11px] font-mono text-stone-500 dark:text-stone-400 flex items-center gap-1 whitespace-nowrap">
            <span>{activeWalletObj.label}</span>
            <span aria-hidden="true">·</span>
            <span className={activeWalletObj.iconActiveClass}>{activeWalletObj.statusHint}</span>
          </div>
          <div className="text-base font-mono tabular-nums font-extrabold text-stone-900 dark:text-white whitespace-nowrap">
            {formatWalletUsd(activeWalletObj.balance)}
          </div>
        </div>
        <ChevronDown
          className={`w-4 h-4 shrink-0 text-stone-500 transition-transform ${
            walletsOpen ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {walletSwitcherMounted && (
        <div
          id={walletSwitcherId}
          aria-hidden={walletSwitcherClosing}
          className={`absolute right-0 top-full z-50 mt-2 w-72 rounded-xl border border-stone-200 bg-white p-2 shadow-xl dark:border-white/[0.1] dark:bg-[#18171A] ${
            walletSwitcherClosing ? 'animate-wallet-switcher-out' : 'animate-wallet-switcher-in'
          }`}
          role="group"
          aria-label="Select active playing wallet"
        >
          {wallets.map((w) => {
            const isActive = selectedWallet === w.id;
            return (
              <button
                key={w.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => {
                  onSelectWallet(w.id);
                  closeWalletSwitcher();
                }}
                title={`Use ${w.label} Wallet (${formatWalletUsd(w.balance)} USDT) — changes site UI theme`}
                className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-all cursor-pointer ${
                  isActive
                    ? w.activeClass
                    : 'bg-white/80 dark:bg-[#1B1A1E]/85 border-stone-200/70 dark:border-transparent text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-[#252329]'
                }`}
              >
                <span className="flex items-center gap-2">
                  <WalletCurrencyMark walletType={w.id} />
                  <span className="text-xs font-semibold">{w.label} Wallet</span>
                  {isActive && (
                    <Check
                      className={`w-3 h-3 shrink-0 ${w.iconActiveClass}`}
                      aria-hidden="true"
                    />
                  )}
                </span>
                <span
                  className={`text-xs font-mono tabular-nums font-bold ${
                    isActive ? w.balActiveClass : 'text-stone-900 dark:text-stone-100'
                  }`}
                >
                  {formatWalletUsd(w.balance)}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Separate Deposit Bar Button */}
      <button
        type="button"
        onClick={onOpenWallet}
        title="Open Separate Deposit & Cashier Bar"
        className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer shadow-sm transition-all hover:brightness-105 ${activeWalletObj.depositBtnClass}`}
      >
        <ArrowDownToLine className="w-3.5 h-3.5 shrink-0" />
        <span>Deposit</span>
      </button>
    </div>
  );
}
