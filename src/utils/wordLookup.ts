import { VocabWord } from '../types';

export interface LookupResult {
  word: string;
  meaningVi: string;
  ipa?: string;
  pos?: string;
  extraMeanings?: string[];
  source: 'local' | 'online';
  localWord?: VocabWord;
  error?: string;
}

const lookupCache = new Map<string, LookupResult>();

const POS_MAP: Record<string, string> = {
  noun: 'n',
  verb: 'v',
  adjective: 'adj',
  adverb: 'adv',
  preposition: 'prep',
  conjunction: 'conj',
  pronoun: 'pron',
  interjection: 'interj',
};

function mapPos(raw?: string): string | undefined {
  if (!raw) return undefined;
  const key = raw.trim().toLowerCase();
  return POS_MAP[key] ?? (key.length <= 6 ? key : undefined);
}

/**
 * Clean a highlighted or double-clicked selection and ensure it is a valid
 * 1–4 word English term (ignores Vietnamese text, numbers, or quiz blanks).
 */
export function extractCleanEnglishSelection(raw: string): string | null {
  const cleaned = raw
    .trim()
    .replace(/^[.,!?;:"'()[\]{}“”‘’—–]+|[.,!?;:"'()[\]{}“”‘’—–]+$/g, '')
    .replace(/\s+/g, ' ');

  if (cleaned.length < 2 || cleaned.length > 42) return null;
  if (cleaned.split(' ').length > 4) return null;
  if (!/^[A-Za-z][A-Za-z\s'-]*[A-Za-z]$/.test(cleaned)) return null;

  return cleaned;
}

function buildStemCandidates(lower: string): string[] {
  const candidates = [lower];
  if (lower.endsWith('ies') && lower.length > 4) {
    candidates.push(`${lower.slice(0, -3)}y`);
  }
  if (lower.endsWith('ied') && lower.length > 4) {
    candidates.push(`${lower.slice(0, -3)}y`);
  }
  if (lower.endsWith('es') && lower.length > 3) {
    candidates.push(lower.slice(0, -2));
  }
  if (lower.endsWith('s') && lower.length > 2) {
    candidates.push(lower.slice(0, -1));
  }
  if (lower.endsWith('ed') && lower.length > 3) {
    candidates.push(lower.slice(0, -2));
    candidates.push(`${lower.slice(0, -2)}e`);
  }
  if (lower.endsWith('d') && lower.length > 2) {
    candidates.push(lower.slice(0, -1));
  }
  if (lower.endsWith('ing') && lower.length > 4) {
    candidates.push(lower.slice(0, -3));
    candidates.push(`${lower.slice(0, -3)}e`);
  }
  if (lower.endsWith('ly') && lower.length > 3) {
    candidates.push(lower.slice(0, -2));
  }
  return candidates;
}

/**
 * Tier 1: Look up a term inside the app's offline 540+ word vocabulary & custom words.
 */
export function findLocalWord(
  query: string,
  allWords: VocabWord[]
): VocabWord | undefined {
  const lower = query.trim().toLowerCase();
  if (!lower) return undefined;

  const exact = allWords.find((w) => w.word.toLowerCase() === lower);
  if (exact) return exact;

  if (!lower.includes(' ')) {
    const stems = buildStemCandidates(lower);
    for (const stem of stems) {
      const hit = allWords.find((w) => w.word.toLowerCase() === stem);
      if (hit) return hit;
    }
  }
  return undefined;
}

async function fetchGoogleTranslate(
  query: string,
  signal?: AbortSignal
): Promise<{ meaningVi: string; extraMeanings: string[]; pos?: string }> {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=vi&dt=t&dt=bd&q=${encodeURIComponent(
    query
  )}`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as unknown[];

  let meaningVi = '';
  if (Array.isArray(data[0])) {
    meaningVi = (data[0] as unknown[][])
      .map((seg) => (typeof seg?.[0] === 'string' ? seg[0] : ''))
      .join('')
      .trim();
  }

  const extras: string[] = [];
  let pos: string | undefined;
  if (Array.isArray(data[1])) {
    for (const group of data[1] as unknown[][]) {
      if (!pos && typeof group?.[0] === 'string') {
        pos = mapPos(group[0]);
      }
      if (Array.isArray(group?.[1])) {
        for (const term of group[1] as unknown[]) {
          if (typeof term === 'string') {
            const trimmed = term.trim();
            if (
              trimmed &&
              trimmed.toLowerCase() !== meaningVi.toLowerCase() &&
              !extras.some((e) => e.toLowerCase() === trimmed.toLowerCase())
            ) {
              extras.push(trimmed);
              if (extras.length >= 3) break;
            }
          }
        }
      }
      if (extras.length >= 3) break;
    }
  }

  if (!meaningVi) throw new Error('Empty translation');
  return { meaningVi, extraMeanings: extras, pos };
}

async function fetchMyMemoryFallback(
  query: string,
  signal?: AbortSignal
): Promise<string> {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
    query
  )}&langpair=en|vi`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as {
    responseData?: { translatedText?: string };
  };
  const text = data.responseData?.translatedText?.trim() ?? '';
  if (!text) throw new Error('Empty MyMemory translation');
  return text;
}

async function fetchDictionaryMeta(
  word: string,
  parentSignal?: AbortSignal
): Promise<{ ipa?: string; pos?: string }> {
  if (word.includes(' ')) return {};

  const timeoutCtrl = new AbortController();
  const timer = window.setTimeout(() => timeoutCtrl.abort(), 2500);
  const onParentAbort = () => timeoutCtrl.abort();
  parentSignal?.addEventListener('abort', onParentAbort, { once: true });

  try {
    const res = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(
        word.toLowerCase()
      )}`,
      { signal: timeoutCtrl.signal }
    );
    if (!res.ok) return {};
    const entries = (await res.json()) as Array<{
      phonetic?: string;
      phonetics?: Array<{ text?: string }>;
      meanings?: Array<{ partOfSpeech?: string }>;
    }>;
    const first = entries?.[0];
    if (!first) return {};

    const ipa =
      first.phonetic?.trim() ||
      first.phonetics?.find((p) => Boolean(p.text?.trim()))?.text?.trim();
    const pos = mapPos(first.meanings?.[0]?.partOfSpeech);
    return { ipa, pos };
  } catch {
    return {};
  } finally {
    window.clearTimeout(timer);
    parentSignal?.removeEventListener('abort', onParentAbort);
  }
}

/**
 * 2-tier lookup: instant offline vocabulary match first, then cached online
 * Vietnamese translation + IPA metadata for external words.
 */
export async function lookupEnglishWord(
  query: string,
  allWords: VocabWord[],
  signal?: AbortSignal
): Promise<LookupResult> {
  const cleanQuery = query.trim();
  const localMatch = findLocalWord(cleanQuery, allWords);
  if (localMatch) {
    return {
      word: localMatch.word,
      meaningVi: localMatch.meaning,
      ipa: localMatch.ipa,
      pos: localMatch.pos,
      source: 'local',
      localWord: localMatch,
    };
  }

  const cacheKey = cleanQuery.toLowerCase();
  const cached = lookupCache.get(cacheKey);
  if (cached) return cached;

  const metaPromise = fetchDictionaryMeta(cleanQuery, signal);
  let meaningVi = '';
  let extraMeanings: string[] = [];
  let gPos: string | undefined;

  try {
    const primary = await fetchGoogleTranslate(cleanQuery, signal);
    meaningVi = primary.meaningVi;
    extraMeanings = primary.extraMeanings;
    gPos = primary.pos;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    try {
      meaningVi = await fetchMyMemoryFallback(cleanQuery, signal);
    } catch (fallbackErr) {
      if (
        fallbackErr instanceof DOMException &&
        fallbackErr.name === 'AbortError'
      ) {
        throw fallbackErr;
      }
      return {
        word: cleanQuery,
        meaningVi: '',
        source: 'online',
        error: 'Không có mạng để tra từ ngoài kho 540 từ.',
      };
    }
  }

  const meta = await metaPromise;
  const result: LookupResult = {
    word: cleanQuery,
    meaningVi,
    ipa: meta.ipa,
    pos: meta.pos ?? gPos,
    extraMeanings: extraMeanings.length > 0 ? extraMeanings : undefined,
    source: 'online',
  };

  lookupCache.set(cacheKey, result);
  return result;
}
