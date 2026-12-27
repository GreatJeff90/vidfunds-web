export interface CreatorLevelTier {
  level: 1 | 2 | 3 | 4 | 5 | 6;
  label: string;
  minApprovedVideos: number;
  payoutPerVideoNgn: number;
}

export const CREATOR_LEVEL_TIERS: CreatorLevelTier[] = [
  { level: 1, label: "Level 1", minApprovedVideos: 0, payoutPerVideoNgn: 50 },
  { level: 2, label: "Level 2", minApprovedVideos: 1000, payoutPerVideoNgn: 100 },
  { level: 3, label: "Level 3", minApprovedVideos: 2000, payoutPerVideoNgn: 200 },
  { level: 4, label: "Level 4", minApprovedVideos: 3000, payoutPerVideoNgn: 300 },
  { level: 5, label: "Level 5", minApprovedVideos: 4000, payoutPerVideoNgn: 500 },
  { level: 6, label: "Level 6", minApprovedVideos: 5000, payoutPerVideoNgn: 1000 },
];

export const LEVEL_FLOOR_VIDEOS: Record<number, number> = {
  1: 0,
  2: 1000,
  3: 2000,
  4: 3000,
  5: 4000,
  6: 5000,
};

export const LEVEL_PAYOUT_NGN: Record<number, number> = {
  1: 50,
  2: 100,
  3: 200,
  4: 300,
  5: 500,
  6: 1000,
};

export function getLevelFromApprovedVideos(approvedVideos: number): number {
  const count = Math.max(0, Math.floor(approvedVideos));
  if (count >= 5000) return 6;
  if (count >= 4000) return 5;
  if (count >= 3000) return 4;
  if (count >= 2000) return 3;
  if (count >= 1000) return 2;
  return 1;
}

export function getPayoutPerVideoNgn(level: number): number {
  const clamped = Math.min(6, Math.max(1, Math.floor(level)));
  return LEVEL_PAYOUT_NGN[clamped] ?? 50;
}

export function getNextLevelProgress(approvedVideos: number, currentLevel?: number) {
  const computedLevel = currentLevel ?? getLevelFromApprovedVideos(approvedVideos);
  const clampedLevel = Math.min(6, Math.max(1, computedLevel));
  const currentTier = CREATOR_LEVEL_TIERS[clampedLevel - 1];
  const nextTier = clampedLevel < 6 ? CREATOR_LEVEL_TIERS[clampedLevel] : null;

  if (!nextTier) {
    return {
      currentTier,
      nextTier: null,
      videosRemaining: 0,
      percent: 100,
    };
  }

  const span = nextTier.minApprovedVideos - currentTier.minApprovedVideos;
  const done = Math.max(0, approvedVideos - currentTier.minApprovedVideos);
  return {
    currentTier,
    nextTier,
    videosRemaining: Math.max(0, nextTier.minApprovedVideos - approvedVideos),
    percent: Math.min(100, Math.round((done / span) * 100)),
  };
}

export function getLevelProgress(
  approvedVideos: number,
  currentLevel?: number
) {
  const current = Math.max(0, Math.floor(approvedVideos));
  const progress = getNextLevelProgress(current, currentLevel);

  return {
    level: progress.currentTier.level,
    current,
    nextThreshold: progress.nextTier
      ? progress.nextTier.minApprovedVideos
      : progress.currentTier.minApprovedVideos,
    percent: progress.percent,
    currentTier: progress.currentTier,
    nextTier: progress.nextTier,
    videosRemaining: progress.videosRemaining,
  };
}