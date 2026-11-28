import React, { useCallback, useMemo, useState } from 'react';
import {
  Droplets,
  Lock,
  Plus,
  Sparkles,
  Sprout,
  Timer,
  Zap,
} from 'lucide-react';
import { BOOSTERS, CROPS, MAX_PLOTS } from '../game/constants';
import {
  calculateGrowthDurationMs,
  calculatePlotCoinCost,
  calculatePlotCost,
  formatNumber,
  formatTimeRemaining,
  getBusinessBonuses,
  getVipPerks,
} from '../game/economy';
import type { FarmPlot, UserGameData } from '../game/types';

interface FarmViewProps {
  user: UserGameData;
  nowMs: number;
  onPlantPlot: (plotId: number, cropId: string) => Promise<void>;
  onHarvestPlot: (plotId: number) => Promise<void>;
  onHarvestAll: () => Promise<void>;
  onUseBooster: (plotId: number, boosterId: string) => Promise<void>;
  onBuyPlot: () => Promise<void>;
}

interface FarmPlotCardProps {
  plot: FarmPlot;
  nowMs: number;
  isInspected: boolean;
  onSelect: (plot: FarmPlot) => void;
}

const FarmPlotCard = React.memo<FarmPlotCardProps>(
  ({ plot, nowMs, isInspected, onSelect }) => {
    const crop = plot.cropId
      ? CROPS.find((c) => c.id === plot.cropId) ?? null
      : null;
    const remainingMs =
      plot.readyAt !== null ? Math.max(0, plot.readyAt - nowMs) : 0;
    const totalMs =
      plot.plantedAt !== null && plot.readyAt !== null
        ? Math.max(1000, plot.readyAt - plot.plantedAt)
        : 1000;
    const progressPct =
      plot.cropId && plot.readyAt !== null
        ? Math.min(
            100,
            Math.max(0, Math.round(((totalMs - remainingMs) / totalMs) * 100))
          )
        : 0;
    const isReady = Boolean(crop && remainingMs === 0);

    const stageEmoji = !crop
      ? null
      : isReady
        ? crop.emoji
        : progressPct < 45
          ? '🌱'
          : '🌿';

    return (
      <button
        type="button"
        onClick={() => onSelect(plot)}
        aria-label={
          !crop
            ? `Ô đất ${plot.id + 1}: Trống, bấm để gieo hạt`
            : isReady
              ? `Ô đất ${plot.id + 1}: ${crop.name} đã chín, bấm để thu hoạch`
              : `Ô đất ${plot.id + 1}: ${crop.name} đang lớn, còn ${formatTimeRemaining(remainingMs)}`
        }
        className={`touch-manipulation relative rounded-2xl p-3.5 text-left transition-transform duration-100 cursor-pointer flex flex-col justify-between min-h-[146px] select-none active:translate-y-[2px] ${
          !crop
            ? 'plot-soil-empty text-[#fff7e6] hover:brightness-105'
            : isReady
              ? 'plot-soil-ready text-[#fff7e6] hover:brightness-105'
              : isInspected
                ? 'plot-soil-growing ring-3 ring-[#38bdf8] text-white'
                : 'plot-soil-growing text-[#fff7e6] hover:brightness-105'
        }`}
      >
        {/* Top row: Wooden stake plot number + Buff indicators */}
        <div className="flex items-center justify-between gap-1 text-[11px] font-mono-num">
          <span className="px-1.5 py-0.5 rounded-md bg-[#45250a]/80 border border-[#cfa066]/55 text-[#fde68a] font-extrabold leading-none">
            #{plot.id + 1}
          </span>
          <div className="flex items-center gap-1">
            {plot.yieldBoosted && (
              <span
                className="px-1 py-0.5 rounded bg-black/35 text-xs leading-none"
                title="Nước tưới dinh dưỡng (+25% sản lượng)"
              >
                💧
              </span>
            )}
            {plot.mutationBoosted && (
              <span
                className="px-1 py-0.5 rounded bg-black/35 text-xs leading-none"
                title="Thuốc đột biến vàng (20% x3 Vàng)"
              >
                🧬
              </span>
            )}
            {plot.wateredBy && !isReady && (
              <span
                className="inline-flex items-center px-1 py-0.5 rounded bg-sky-900/70 text-sky-200"
                title="Bạn bè đã tưới nước"
              >
                <Droplets className="w-3.5 h-3.5 text-sky-300" />
              </span>
            )}
            {isReady && (
              <span className="px-2 py-0.5 rounded-full bg-gradient-to-b from-[#fde047] to-[#eab308] border border-[#713f12] font-sans font-extrabold text-[11px] text-[#451a03] shadow-xs leading-none">
                Thu hoạch!
              </span>
            )}
          </div>
        </div>

        {/* Center Visual */}
        <div className="my-2 flex flex-col items-center justify-center">
          {!crop ? (
            <div className="flex flex-col items-center text-[#fde68a] drop-shadow-[0_1px_1px_rgba(0,0,0,0.65)]">
              <Sprout className="w-6 h-6 mb-1 text-[#a3e635]" />
              <span className="text-xs font-extrabold">Bấm gieo hạt</span>
            </div>
          ) : (
            <>
              <span
                className={`text-4xl leading-none select-none drop-shadow-[0_3px_3px_rgba(0,0,0,0.45)] ${
                  isReady ? 'animate-float-gentle' : ''
                }`}
                role="img"
                aria-hidden="true"
              >
                {stageEmoji}
              </span>
              <span
                className={`text-xs font-extrabold mt-1.5 px-2 py-0.5 rounded-md truncate max-w-full ${
                  isReady
                    ? 'bg-[#451a03]/85 text-[#fef08a] border border-[#facc15]/60'
                    : 'bg-black/35 text-[#fff7e6]'
                }`}
              >
                {crop.name}
              </span>
            </>
          )}
        </div>

        {/* Bottom Progress / Countdown */}
        {crop ? (
          <div className="space-y-1 bg-black/40 rounded-xl px-2 py-1.5 border border-white/15">
            <div className="w-full h-1.5 rounded-full bg-black/50 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isReady
                    ? 'bg-gradient-to-r from-[#4ade80] to-[#22c55e]'
                    : 'bg-gradient-to-r from-[#fcd34d] to-[#f59e0b]'
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div
              className={`flex items-center justify-between text-[11px] font-mono-num font-bold ${
                isReady ? 'text-[#86efac]' : 'text-[#fef3c7]'
              }`}
            >
              <span className="inline-flex items-center gap-1">
                <Timer className="w-3 h-3" />
                {formatTimeRemaining(remainingMs)}
              </span>
              <span>{progressPct}%</span>
            </div>
          </div>
        ) : (
          <div className="text-[11px] font-bold text-center text-[#fdedc8]/90 bg-black/25 rounded-lg py-0.5">
            Đất màu mỡ sẵn sàng
          </div>
        )}
      </button>
    );
  }
);
FarmPlotCard.displayName = 'FarmPlotCard';

export const FarmView: React.FC<FarmViewProps> = ({
  user,
  nowMs,
  onPlantPlot,
  onHarvestPlot,
  onHarvestAll,
  onUseBooster,
  onBuyPlot,
}) => {
  const [selectedCropId, setSelectedCropId] = useState<string>('wheat');
  const [inspectPlotId, setInspectPlotId] = useState<number | null>(null);
  const [busyPlotId, setBusyPlotId] = useState<number | null>(null);
  const [buyingPlot, setBuyingPlot] = useState(false);

  const vipPerks = getVipPerks(user.vipLevel);
  const bonuses = getBusinessBonuses(user);
  const autoSprinklerActive = (user.autoWaterUntil || 0) > nowMs;
  const nextPlotCost = calculatePlotCost(user.farmPlots.length);
  const nextPlotCoinCost = calculatePlotCoinCost(user.farmPlots.length);
  const canBuyMorePlots = user.farmPlots.length < MAX_PLOTS;

  const readyPlotsCount = user.farmPlots.filter(
    (p) => p.cropId && p.readyAt !== null && p.readyAt <= nowMs
  ).length;

  const inspectedPlot: FarmPlot | null =
    inspectPlotId !== null
      ? user.farmPlots.find((p) => p.id === inspectPlotId) ?? null
      : null;

  const plotBoosters = useMemo(
    () =>
      BOOSTERS.filter(
        (b) =>
          b.effectType === 'speed_plot' ||
          b.effectType === 'yield_boost' ||
          b.effectType === 'mutation_serum'
      ),
    []
  );

  const handlePlotClick = useCallback(
    async (plot: FarmPlot) => {
      if (busyPlotId === plot.id) return;
      if (!plot.cropId) {
        setBusyPlotId(plot.id);
        try {
          await onPlantPlot(plot.id, selectedCropId);
        } finally {
          setBusyPlotId(null);
        }
        return;
      }

      if (plot.readyAt !== null && plot.readyAt <= Date.now()) {
        setBusyPlotId(plot.id);
        try {
          await onHarvestPlot(plot.id);
          if (inspectPlotId === plot.id) setInspectPlotId(null);
        } finally {
          setBusyPlotId(null);
        }
        return;
      }

      setInspectPlotId((prev) => (prev === plot.id ? null : plot.id));
    },
    [busyPlotId, inspectPlotId, onHarvestPlot, onPlantPlot, selectedCropId]
  );

  const handleUnlockNextPlot = async () => {
    if (
      buyingPlot ||
      !canBuyMorePlots ||
      user.gold < nextPlotCost ||
      user.dopiCoins < nextPlotCoinCost
    ) {
      return;
    }
    setBuyingPlot(true);
    try {
      await onBuyPlot();
    } finally {
      setBuyingPlot(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* 3D Wooden Farm Sign Header & Quick Action Bar */}
      <div className="wood-panel rounded-2xl p-2.5 sm:p-3">
        <div className="parchment-card rounded-xl p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3.5">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#4a280b]">
              Cánh Đồng Nông Trại
            </h1>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#7a5028] mt-1 font-medium">
              <span>
                Đất canh tác:{' '}
                <strong className="font-mono-num text-[#4a280b]">
                  {user.farmPlots.length}/{MAX_PLOTS}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                VIP {user.vipLevel}:{' '}
                <strong className="text-emerald-700">
                  -{vipPerks.growthReductionPct}% thời gian chín
                </strong>
              </span>
              {autoSprinklerActive && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-sky-700 font-bold font-mono-num">
                    🚿 Tưới tự động (-15%):{' '}
                    {formatTimeRemaining(user.autoWaterUntil - nowMs)}
                  </span>
                </>
              )}
              {bonuses.autoHarvestEnabled && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-700 font-bold">
                    🧑‍🌾 Tự thu hoạch: Bật
                  </span>
                </>
              )}
              {bonuses.extraYieldChancePct > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-amber-700 font-bold font-mono-num">
                    👩‍🔬 +{bonuses.extraYieldChancePct}% thu đôi
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={!vipPerks.harvestAllUnlocked || readyPlotsCount === 0}
              onClick={onHarvestAll}
              title={
                vipPerks.harvestAllUnlocked
                  ? 'Thu hoạch toàn bộ ô đất đã chín'
                  : 'Mở khóa từ VIP 4 trở lên'
              }
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold whitespace-nowrap cursor-pointer ${
                vipPerks.harvestAllUnlocked && readyPlotsCount > 0
                  ? 'btn-farm-green'
                  : 'btn-farm-wood opacity-55 cursor-not-allowed'
              }`}
            >
              {vipPerks.harvestAllUnlocked ? (
                <Sparkles className="w-4 h-4" />
              ) : (
                <Lock className="w-4 h-4" />
              )}
              <span>
                Thu hoạch tất cả
                {vipPerks.harvestAllUnlocked
                  ? readyPlotsCount > 0
                    ? ` (${readyPlotsCount})`
                    : ''
                  : ' (VIP 4)'}
              </span>
            </button>

            {canBuyMorePlots && (
              <button
                type="button"
                disabled={
                  buyingPlot ||
                  user.gold < nextPlotCost ||
                  user.dopiCoins < nextPlotCoinCost
                }
                onClick={handleUnlockNextPlot}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl btn-farm-amber text-xs sm:text-sm font-extrabold disabled:opacity-50 whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>
                  Mở ô đất #{user.farmPlots.length + 1} ·{' '}
                  <span className="font-mono-num">
                    {formatNumber(nextPlotCost)}V + {formatNumber(nextPlotCoinCost)} Xu
                  </span>
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 3D Seed Selector Tray (Lv 1 -> Lv 25+) */}
      <section aria-label="Chọn hạt giống để gieo" className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs px-1">
          <span className="font-extrabold text-[#4a280b] bg-[#f5e3c3] border border-[#cfa066] px-2.5 py-1 rounded-lg">
            🌱 1. Chọn hạt giống muốn gieo — sau đó bấm vào ô đất trống
          </span>
          <span className="font-semibold text-[#7a5028]">
            Giá hạt giống trừ trực tiếp bằng Vàng · Hạt quý mở khóa tới Lv.25
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
          {CROPS.map((crop) => {
            const locked = user.level < crop.unlockLevel;
            const selected = selectedCropId === crop.id;
            const effectiveMs = calculateGrowthDurationMs(
              crop.id,
              user.vipLevel,
              autoSprinklerActive
            );
            const profitPerMin = Math.round(
              (crop.baseSellPrice - crop.seedPrice) / (effectiveMs / 60_000)
            );

            return (
              <button
                key={crop.id}
                type="button"
                disabled={locked}
                onClick={() => setSelectedCropId(crop.id)}
                className={`touch-manipulation text-left p-3 rounded-2xl transition-all cursor-pointer select-none ${
                  locked
                    ? 'bg-[#efe4d2] border-2 border-[#c9b18e] opacity-60 cursor-not-allowed'
                    : selected
                      ? 'bg-gradient-to-b from-[#ecfdf5] to-[#bbf7d0] border-2 border-[#16a34a] ring-3 ring-[#22c55e]/35 shadow-[0_4px_0_#15803d]'
                      : 'parchment-card hover:brightness-[1.02] active:translate-y-[2px]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="text-2xl leading-none drop-shadow-[0_1px_1px_rgba(0,0,0,0.2)]"
                    role="img"
                    aria-hidden="true"
                  >
                    {crop.emoji}
                  </span>
                  {locked ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#7a5028] bg-[#e2cdb0] px-1.5 py-0.5 rounded-md">
                      <Lock className="w-3 h-3" />
                      Lv.{crop.unlockLevel}
                    </span>
                  ) : (
                    <span className="font-mono-num text-xs font-extrabold text-[#92400e] bg-[#fef3c7] border border-[#f59e0b]/50 px-1.5 py-0.5 rounded-md">
                      {formatNumber(crop.seedPrice)} V
                    </span>
                  )}
                </div>
                <div className="font-extrabold text-sm text-[#4a280b] mt-2 truncate">
                  {crop.name}
                </div>
                <div className="flex items-center justify-between text-[11px] text-[#7a5028] mt-1 font-mono-num font-bold">
                  <span>{formatTimeRemaining(effectiveMs)}</span>
                  <span className="text-emerald-700">+{profitPerMin}V/p</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Sunlit Meadow Field with Wooden Fence & 3D Plowed Soil Plots */}
      <div className="rounded-3xl farm-field-fence p-4 sm:p-6 space-y-5">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 sm:gap-4">
          {user.farmPlots.map((plot) => (
            <FarmPlotCard
              key={plot.id}
              plot={plot}
              nowMs={nowMs}
              isInspected={inspectPlotId === plot.id}
              onSelect={handlePlotClick}
            />
          ))}

          {/* Locked Next Plot Card inside the meadow field */}
          {canBuyMorePlots && (
            <div className="plot-soil-locked rounded-2xl p-3.5 flex flex-col justify-between min-h-[146px] text-[#fff7e6] select-none">
              <div className="flex items-center justify-between text-[11px] font-mono-num">
                <span className="px-1.5 py-0.5 rounded-md bg-[#45250a]/75 border border-[#cfa066]/45 text-[#fde68a] font-extrabold leading-none">
                  #{user.farmPlots.length + 1}
                </span>
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[#45250a]/75 text-[#fde68a] text-[10px] font-extrabold">
                  <Lock className="w-3 h-3" />
                  Đất hoang
                </span>
              </div>

              <div className="my-1.5 flex flex-col items-center justify-center text-center">
                <span className="text-2xl leading-none mb-1" aria-hidden="true">
                  🪵
                </span>
                <span className="text-xs font-extrabold text-[#fff7e6] drop-shadow-[0_1px_1px_rgba(0,0,0,0.5)]">
                  Mở rộng ô đất #{user.farmPlots.length + 1}
                </span>
              </div>

              <button
                type="button"
                disabled={
                  buyingPlot ||
                  user.gold < nextPlotCost ||
                  user.dopiCoins < nextPlotCoinCost
                }
                onClick={handleUnlockNextPlot}
                className="w-full py-1.5 px-2 rounded-xl btn-farm-amber text-[11px] font-extrabold font-mono-num flex items-center justify-center gap-1 disabled:opacity-55 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  {formatNumber(nextPlotCost)}V + {formatNumber(nextPlotCoinCost)} Xu
                </span>
              </button>
            </div>
          )}
        </div>

        {/* Inline Booster Action Drawer for Selected Growing Plot */}
        {inspectedPlot &&
          inspectedPlot.cropId &&
          inspectedPlot.readyAt &&
          inspectedPlot.readyAt > nowMs && (
            <div className="parchment-card rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#f5e3c3] border-2 border-[#b57b42] flex items-center justify-center text-xl">
                    {CROPS.find((c) => c.id === inspectedPlot.cropId)?.emoji}
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-[#4a280b]">
                      Chăm sóc & Bón phân · Ô đất #{inspectedPlot.id + 1} (
                      {CROPS.find((c) => c.id === inspectedPlot.cropId)?.name})
                    </div>
                    <div className="text-xs text-[#7a5028] font-mono-num font-bold">
                      Còn lại:{' '}
                      {formatTimeRemaining(inspectedPlot.readyAt - nowMs)}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectPlotId(null)}
                  className="px-3 py-1.5 rounded-xl btn-farm-wood text-xs font-extrabold cursor-pointer"
                >
                  Đóng
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {plotBoosters.map((booster) => {
                  const count = user.inventory[booster.id] || 0;
                  const alreadyApplied =
                    (booster.effectType === 'yield_boost' &&
                      inspectedPlot.yieldBoosted) ||
                    (booster.effectType === 'mutation_serum' &&
                      inspectedPlot.mutationBoosted);

                  return (
                    <button
                      key={booster.id}
                      type="button"
                      disabled={count <= 0 || Boolean(alreadyApplied)}
                      onClick={async () => {
                        await onUseBooster(inspectedPlot.id, booster.id);
                        if (booster.speedReductionPercent >= 100) {
                          setInspectPlotId(null);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl btn-farm-green text-xs font-extrabold disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      <span>
                        {booster.emoji} {booster.name} ({count})
                        {alreadyApplied ? ' · Đã dùng' : ''}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
      </div>
    </div>
  );
};
