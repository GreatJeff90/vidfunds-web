export const MAX_CREATOR_LEVEL = 6;
export const VIDEOS_PER_LEVEL = 1000;

export function getLevelFromVideos(approvedVideos: number): number {
  const safe = Math.max(0, Math.floor(approvedVideos || 0));
  return Math.min(MAX_CREATOR_LEVEL, Math.floor(safe / VIDEOS_PER_LEVEL) + 1);
}

export function getLevelRange(level: number): { min: number; max: number | null } {
  const clamped = Math.min(MAX_CREATOR_LEVEL, Math.max(1, level));
  if (clamped === 6) return { min: 5000, max: 6000 };
  return {
    min: (clamped - 1) * VIDEOS_PER_LEVEL,
    max: clamped * VIDEOS_PER_LEVEL - 1,
  };
}

export function getLevelProgress(approvedVideos: number) {
  const safe = Math.max(0, Math.floor(approvedVideos || 0));
  const level = getLevelFromVideos(safe);
  if (level >= MAX_CREATOR_LEVEL) {
    return { level, current: safe, nextThreshold: 6000, percent: 100 };
  }
  const start = (level - 1) * VIDEOS_PER_LEVEL;
  const nextThreshold = level * VIDEOS_PER_LEVEL;
  const percent = Math.min(100, Math.round(((safe - start) / VIDEOS_PER_LEVEL) * 100));
  return { level, current: safe, nextThreshold, percent };
}