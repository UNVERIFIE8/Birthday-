export function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const totalSeconds = Math.floor(sec);
  const m = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const s = String(totalSeconds % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export function calculateDaysBetweenUtc(
  startYear: number,
  startMonthZeroBased: number,
  startDay: number,
  endYear: number,
  endMonthZeroBased: number,
  endDay: number
): number {
  const startUtc = Date.UTC(startYear, startMonthZeroBased, startDay);
  const endUtc = Date.UTC(endYear, endMonthZeroBased, endDay);
  return Math.round((endUtc - startUtc) / 86400000);
}

export function computeWheelNextRotation(
  currentRotation: number,
  winIdx: number,
  sliceCount: number,
  extraSpins = 5
): number {
  const slice = 360 / sliceCount;
  const targetMod = (360 - (winIdx * slice + slice / 2)) % 360;
  const currentMod = ((currentRotation % 360) + 360) % 360;
  const delta = 360 * extraSpins + ((targetMod - currentMod + 360) % 360);
  return currentRotation + delta;
}

export function wrapIndex(index: number, length: number): number {
  if (length <= 0) return 0;
  return ((index % length) + length) % length;
}

export function findNextUnprayedDuaIndex(
  duaIds: number[],
  prayedIds: Set<number>
): number {
  const idx = duaIds.findIndex((id) => !prayedIds.has(id));
  return idx >= 0 ? idx : 0;
}

export function computeScratchClearedPercent(
  alphaData: ArrayLike<number>,
  stride = 64
): number {
  let cleared = 0;
  let total = 0;
  for (let i = 3; i < alphaData.length; i += stride) {
    total++;
    if (alphaData[i] < 120) cleared++;
  }
  if (total === 0) return 0;
  return Math.min(100, Math.round((cleared / total) * 100));
}

export function parseSavedIdList(raw: string | null): number[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is number => typeof item === 'number' && Number.isFinite(item));
  } catch {
    return [];
  }
}

export function parseSavedCount(raw: string | null): number {
  if (!raw) return 0;
  try {
    const parsed = Number(JSON.parse(raw));
    return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0;
  } catch {
    return 0;
  }
}
