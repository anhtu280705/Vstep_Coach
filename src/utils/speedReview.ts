import { VocabWord } from '../types';

export const SPEED_REVIEW_COUNT = 30;
const SPEED_RECENT_KEY = 'atus_speed_recent_v1';

/**
 * Unbiased Fisher-Yates shuffle returning a new array.
 */
export function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function loadRecentWordIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SPEED_RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string')
      : [];
  } catch {
    return [];
  }
}

function saveRecentWordIds(ids: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SPEED_RECENT_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota / restriction errors
  }
}

function pickAcrossTopics(pool: VocabWord[], needed: number): VocabWord[] {
  if (needed <= 0 || pool.length === 0) return [];

  const buckets = new Map<string, VocabWord[]>();
  for (const w of pool) {
    const list = buckets.get(w.topicId);
    if (list) list.push(w);
    else buckets.set(w.topicId, [w]);
  }

  const topicIds = shuffle(Array.from(buckets.keys()));
  const shuffledBuckets = new Map<string, VocabWord[]>();
  for (const id of topicIds) {
    shuffledBuckets.set(id, shuffle(buckets.get(id)!));
  }

  const picked: VocabWord[] = [];
  let madeProgress = true;

  while (picked.length < needed && madeProgress) {
    madeProgress = false;
    for (const id of topicIds) {
      if (picked.length >= needed) break;
      const bucket = shuffledBuckets.get(id)!;
      if (bucket.length > 0) {
        picked.push(bucket.pop()!);
        madeProgress = true;
      }
    }
  }

  return picked;
}

/**
 * Pick up to `count` random words balanced round-robin across all topics while
 * skipping recently reviewed words until the full pool is cycled through.
 */
export function pickBalancedRandomWords(
  allWords: VocabWord[],
  count: number = SPEED_REVIEW_COUNT
): VocabWord[] {
  if (allWords.length === 0) return [];
  const targetCount = Math.min(count, allWords.length);

  const recentList = loadRecentWordIds();
  const recentSet = new Set(recentList);

  const fresh = allWords.filter((w) => !recentSet.has(w.id));
  const pickedFromFresh = pickAcrossTopics(fresh, targetCount);

  if (pickedFromFresh.length >= targetCount) {
    const nextRecent = [...recentList, ...pickedFromFresh.map((w) => w.id)];
    saveRecentWordIds(nextRecent);
    return shuffle(pickedFromFresh);
  }

  // Fresh pool exhausted: take all remaining fresh words, reset cycle, and top up from seen
  const pickedIds = new Set(pickedFromFresh.map((w) => w.id));
  const remainingPool = allWords.filter((w) => !pickedIds.has(w.id));
  const topUp = pickAcrossTopics(remainingPool, targetCount - pickedFromFresh.length);
  const combined = [...pickedFromFresh, ...topUp];

  saveRecentWordIds(combined.map((w) => w.id));
  return shuffle(combined);
}
