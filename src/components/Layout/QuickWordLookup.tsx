import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Loader2, Plus, Volume2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { speakText } from '../../utils/tts';
import {
  LookupResult,
  extractCleanEnglishSelection,
  findLocalWord,
  lookupEnglishWord,
} from '../../utils/wordLookup';

const POPUP_W = 276;
const VIEWPORT_MARGIN = 12;

interface PopupState {
  query: string;
  left: number;
  top: number;
  placeAbove: boolean;
  loading: boolean;
  result: LookupResult | null;
}

function isIgnoredTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest(
      'input, textarea, select, [contenteditable="true"], [data-quick-lookup="true"]'
    )
  );
}

/**
 * Global floating Vietnamese dictionary popover triggered whenever the user
 * double-clicks or highlights an English word/phrase (1–4 words).
 */
export const QuickWordLookup: React.FC = () => {
  const { allWords, state, addCustomWord } = useApp();
  const [popup, setPopup] = useState<PopupState | null>(null);
  const [savedFlag, setSavedFlag] = useState(false);

  const allWordsRef = useRef(allWords);
  allWordsRef.current = allWords;

  const abortRef = useRef<AbortController | null>(null);
  const selectTimerRef = useRef<number | null>(null);

  const closePopup = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setPopup(null);
    setSavedFlag(false);
  }, []);

  const runLookupFromSelection = useCallback(() => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;

    const clean = extractCleanEnglishSelection(sel.toString());
    if (!clean) return;

    const range = sel.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return;

    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;

    const centerX = rect.left + rect.width / 2;
    const left = Math.max(
      VIEWPORT_MARGIN,
      Math.min(centerX - POPUP_W / 2, window.innerWidth - POPUP_W - VIEWPORT_MARGIN)
    );
    const placeAbove = rect.top >= 175;
    const top = placeAbove ? rect.top - 10 : rect.bottom + 10;

    setSavedFlag(false);
    setPopup({
      query: clean,
      left,
      top,
      placeAbove,
      loading: true,
      result: null,
    });

    void lookupEnglishWord(clean, allWordsRef.current, ctrl.signal)
      .then((res) => {
        if (ctrl.signal.aborted) return;
        setPopup((prev) =>
          prev ? { ...prev, loading: false, result: res } : prev
        );
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (ctrl.signal.aborted) return;
        setPopup((prev) =>
          prev
            ? {
                ...prev,
                loading: false,
                result: {
                  word: clean,
                  meaningVi: '',
                  source: 'online',
                  error: 'Không có mạng để tra từ ngoài kho 540 từ.',
                },
              }
            : prev
        );
      });
  }, []);

  useEffect(() => {
    const handleSelectionTrigger = (e: MouseEvent) => {
      if (isIgnoredTarget(e.target)) return;
      if (selectTimerRef.current !== null) {
        window.clearTimeout(selectTimerRef.current);
      }
      selectTimerRef.current = window.setTimeout(() => {
        selectTimerRef.current = null;
        runLookupFromSelection();
      }, 10);
    };

    const handleMouseDown = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest('[data-quick-lookup="true"]')) {
        return;
      }
      closePopup();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closePopup();
      }
    };

    const handleScroll = (e: Event) => {
      if (e.target instanceof Element && e.target.closest('[data-quick-lookup="true"]')) {
        return;
      }
      closePopup();
    };

    document.addEventListener('dblclick', handleSelectionTrigger);
    document.addEventListener('mouseup', handleSelectionTrigger);
    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleScroll, true);

    return () => {
      if (selectTimerRef.current !== null) {
        window.clearTimeout(selectTimerRef.current);
      }
      abortRef.current?.abort();
      document.removeEventListener('dblclick', handleSelectionTrigger);
      document.removeEventListener('mouseup', handleSelectionTrigger);
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [runLookupFromSelection, closePopup]);

  if (!popup) return null;

  const displayWord = popup.result?.word ?? popup.query;
  const isInLocal =
    savedFlag ||
    popup.result?.source === 'local' ||
    Boolean(findLocalWord(displayWord, allWords));

  const handleSaveWord = () => {
    if (!popup.result?.meaningVi || isInLocal) return;
    addCustomWord({
      topicId: 'custom',
      word: popup.result.word,
      ipa: popup.result.ipa ?? '',
      pos: popup.result.pos ?? 'n',
      level: 'B1',
      meaning: popup.result.meaningVi,
      example: '',
      exampleVi: '',
      collocations: [],
    });
    setSavedFlag(true);
  };

  return (
    <div
      data-quick-lookup="true"
      role="dialog"
      aria-label={`Nghĩa tiếng Việt của ${displayWord}`}
      style={{
        width: POPUP_W,
        left: popup.left,
        top: popup.top,
        transform: popup.placeAbove ? 'translateY(-100%)' : undefined,
      }}
      className="fixed z-50 ui-card rounded-xl p-3.5 shadow-[var(--shadow-float)] border border-[var(--border-strong)] space-y-2.5"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-sm font-semibold text-[var(--text-primary)] break-words">
              {displayWord}
            </span>
            {popup.result?.pos && (
              <span className="ui-chip font-mono">{popup.result.pos}</span>
            )}
          </div>
          {popup.result?.ipa && (
            <div className="font-mono text-xs text-[var(--text-muted)] mt-0.5">
              {popup.result.ipa}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() =>
              speakText(displayWord, {
                accent: state.settings.ttsAccent,
                rate: state.settings.ttsRate,
              })
            }
            title="Phát âm"
            aria-label={`Phát âm ${displayWord}`}
            className="w-7 h-7 rounded-md inline-flex items-center justify-center text-[var(--accent)] hover:bg-[var(--bg-raised)] cursor-pointer transition-colors"
          >
            <Volume2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={closePopup}
            title="Đóng"
            aria-label="Đóng hộp tra từ"
            className="w-7 h-7 rounded-md inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-raised)] cursor-pointer transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Meaning body */}
      {popup.loading ? (
        <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] py-1">
          <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--accent)]" />
          <span>Đang tra nghĩa...</span>
        </div>
      ) : popup.result?.error ? (
        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
          {popup.result.error}
        </p>
      ) : (
        <div className="space-y-1.5">
          <div className="text-sm font-semibold text-[var(--text-primary)] leading-snug">
            {popup.result?.meaningVi}
          </div>
          {popup.result?.extraMeanings && popup.result.extraMeanings.length > 0 && (
            <div className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Nghĩa khác: {popup.result.extraMeanings.join(' · ')}
            </div>
          )}
        </div>
      )}

      {/* Footer */}
      {!popup.loading && popup.result?.meaningVi && (
        <div className="pt-2 border-t border-[var(--border-hairline)] flex items-center justify-between gap-2">
          {isInLocal ? (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--positive)]">
              <Check className="w-3.5 h-3.5 shrink-0" />
              {savedFlag ? 'Đã lưu vào từ cá nhân' : 'Đã có trong kho từ'}
            </span>
          ) : (
            <button
              type="button"
              onClick={handleSaveWord}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              Lưu vào từ cá nhân
            </button>
          )}
        </div>
      )}
    </div>
  );
};
