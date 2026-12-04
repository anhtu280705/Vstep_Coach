import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpenCheck,
  Check,
  CheckCircle2,
  CheckSquare,
  Copy,
  FileText,
  Headphones,
  ListChecks,
  Mic,
  PenTool,
  Square,
  StickyNote,
} from 'lucide-react';
import { SKILL_GUIDES, SKILL_META } from '../../data/skillsData';
import { useApp } from '../../context/AppContext';
import { SkillType } from '../../types';
import { ExamTimer } from './ExamTimer';
import { WritingPracticePad } from './WritingPracticePad';
import { ListeningPractice } from './ListeningPractice';
import { ReadingPractice } from './ReadingPractice';
import { SpeakingPractice } from './SpeakingPractice';
import { Task2TemplateGuide } from './Task2TemplateGuide';
import { Task1TemplateGuide } from './Task1TemplateGuide';
import { SpeakingTemplateGuide } from './SpeakingTemplateGuide';

const SKILL_HUE: Record<SkillType, string> = {
  listening: 'hue-cyan',
  reading: 'hue-green',
  writing: 'hue-amber',
  speaking: 'hue-pink',
};

const SKILL_ORDER: { id: SkillType; icon: React.ReactNode }[] = [
  { id: 'listening', icon: <Headphones className="w-4 h-4 shrink-0" /> },
  { id: 'reading', icon: <BookOpenCheck className="w-4 h-4 shrink-0" /> },
  { id: 'writing', icon: <PenTool className="w-4 h-4 shrink-0" /> },
  { id: 'speaking', icon: <Mic className="w-4 h-4 shrink-0" /> },
];

export const SkillsView: React.FC = () => {
  const {
    state,
    deepLink,
    clearDeepLink,
    toggleSkillMastered,
    toggleSkillChecklist,
    saveSkillNote,
  } = useApp();

  const [activeSkill, setActiveSkill] = useState<SkillType>('listening');
  const [selectedGuideId, setSelectedGuideId] = useState<string>('listening-part1');
  const [viewMode, setViewMode] = useState<'strategy' | 'practice'>('strategy');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (deepLink && deepLink.tab === 'skills') {
      if (deepLink.itemId) {
        const normalizedItemId =
          deepLink.itemId === 'writing-task2-cause-adv'
            ? 'writing-task2-opinion'
            : deepLink.itemId;
        const found = SKILL_GUIDES.find((g) => g.id === normalizedItemId);
        if (found) {
          setActiveSkill(found.skill);
          setSelectedGuideId(found.id);
        }
      } else if (
        deepLink.mode &&
        (['listening', 'reading', 'writing', 'speaking'] as string[]).includes(
          deepLink.mode
        )
      ) {
        const s = deepLink.mode as SkillType;
        setActiveSkill(s);
        const first = SKILL_GUIDES.find((g) => g.skill === s);
        if (first) setSelectedGuideId(first.id);
      }

      if (deepLink.mode === 'practice') {
        setViewMode('practice');
      }
      clearDeepLink();
    }
  }, [deepLink, clearDeepLink]);

  const guidesForSkill = SKILL_GUIDES.filter((g) => g.skill === activeSkill);
  const activeGuide =
    guidesForSkill.find((g) => g.id === selectedGuideId) ?? guidesForSkill[0];
  const isTask1Guide =
    activeGuide.id === 'writing-task1-informal' ||
    activeGuide.id === 'writing-task1-formal';
  const isTask2Guide = activeGuide.id === 'writing-task2-opinion';
  const meta = SKILL_META[activeSkill];
  const progress = state.skillProgress[activeGuide.id];
  const activeHue = SKILL_HUE[activeSkill];

  const handleChangeSkill = (skill: SkillType) => {
    setActiveSkill(skill);
    const first = SKILL_GUIDES.find((g) => g.skill === skill);
    if (first) setSelectedGuideId(first.id);
  };

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="pb-5 border-b border-[var(--border-hairline)]">
        <h1 className="text-2xl sm:text-[28px] leading-tight font-semibold text-[var(--text-primary)]">
          Chiến thuật làm bài 4 Kỹ năng VSTEP
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Bám sát cấu trúc đề thi VSTEP 3–5 kèm bài mẫu và đồng hồ bấm giờ thực chiến
        </p>
      </header>

      {/* 4 Skill Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {SKILL_ORDER.map((s) => {
          const isActive = activeSkill === s.id;
          const hue = SKILL_HUE[s.id];
          const sGuides = SKILL_GUIDES.filter((g) => g.skill === s.id);
          const doneCount = sGuides.filter(
            (g) => state.skillProgress[g.id]?.mastered
          ).length;

          return (
            <button
              key={s.id}
              onClick={() => handleChangeSkill(s.id)}
              className={`${hue} p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                isActive
                  ? 'hue-border hue-bg-soft'
                  : 'ui-card hover:border-[var(--border-strong)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2.5 font-semibold text-sm text-[var(--text-primary)]">
                  <span className="ui-tile">{s.icon}</span>
                  {SKILL_META[s.id].label}
                </span>
                <span className="ui-chip font-mono tabular-nums">
                  {doneCount}/{sGuides.length}
                </span>
              </div>
              <div className="text-xs mt-2 text-[var(--text-secondary)]">
                {SKILL_META[s.id].duration}
              </div>
            </button>
          );
        })}
      </div>

      {/* Skill Overview Banner */}
      <div className="ui-raised rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
        <span>
          <span className="font-semibold text-[var(--text-primary)]">{meta.labelVi}:</span>{' '}
          {meta.structure}
        </span>
        <span className={`ui-chip ${activeHue} font-mono tabular-nums`}>
          Thời gian thi: {meta.duration}
        </span>
      </div>

      {/* Part Selector + Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 space-y-2">
          {guidesForSkill.map((g) => {
            const isSelected = g.id === activeGuide.id;
            const isDone = Boolean(state.skillProgress[g.id]?.mastered);
            return (
              <button
                key={g.id}
                onClick={() => setSelectedGuideId(g.id)}
                className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  isSelected
                    ? `${activeHue} hue-border hue-bg-soft`
                    : 'ui-card hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <span className={`${activeHue} text-xs font-medium hue-text`}>
                      {g.partLabel}
                    </span>
                    <div className="font-semibold text-sm text-[var(--text-primary)]">
                      {g.title}
                    </div>
                    <div className="text-xs text-[var(--text-muted)]">{g.duration}</div>
                  </div>
                  {isDone && (
                    <CheckCircle2 className="w-4 h-4 text-[var(--positive)] shrink-0 mt-0.5 ui-pop" />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-8 space-y-5">
          <div className="ui-card rounded-xl p-5 sm:p-6 space-y-5">
            {/* Guide Title & Mastered Button */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[var(--border-hairline)]">
              <div className="space-y-1">
                <div className={`${activeHue} text-xs font-medium hue-text`}>
                  {activeGuide.partLabel} · {activeGuide.duration}
                </div>
                <h2 className="text-xl font-semibold text-[var(--text-primary)]">
                  {activeGuide.title}
                </h2>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {activeGuide.taskInfo}
                </p>
              </div>
              <button
                onClick={() => toggleSkillMastered(activeGuide.id)}
                className={`shrink-0 h-9 inline-flex items-center gap-1.5 px-3.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  progress?.mastered
                    ? 'hue-green hue-bg-soft hue-text hue-border'
                    : 'ui-btn-secondary'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {progress?.mastered ? 'Đã nắm vững' : 'Đánh dấu nắm vững'}
              </button>
            </div>

            {/* Mode Switcher */}
            <div className="flex items-center gap-1 bg-[var(--bg-raised)] p-1 rounded-lg border border-[var(--border-hairline)]">
              <button
                type="button"
                onClick={() => setViewMode('strategy')}
                className={`flex-1 h-8 px-3 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  viewMode === 'strategy'
                    ? 'bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-hairline)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent'
                }`}
              >
                {isTask2Guide ? 'Bài mẫu & 4 dạng đề' : 'Chiến thuật & Mẫu câu'}
              </button>
              <button
                type="button"
                onClick={() => setViewMode('practice')}
                className={`flex-1 h-8 px-3 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  viewMode === 'practice'
                    ? 'bg-[var(--bg-card)] text-[var(--accent)] border border-[var(--border-hairline)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent'
                }`}
              >
                Thực hành đề mẫu (
                {activeSkill === 'listening'
                  ? 'Nghe'
                  : activeSkill === 'reading'
                  ? 'Đọc'
                  : activeSkill === 'writing'
                  ? 'Viết'
                  : 'Nói + Ghi âm'}
                )
              </button>
            </div>

            {viewMode === 'practice' ? (
              <div className="space-y-4">
                {activeGuide.skill === 'listening' && (
                  <ListeningPractice guideId={activeGuide.id} />
                )}

                {activeGuide.skill === 'reading' && (
                  <ReadingPractice guideId={activeGuide.id} />
                )}

                {activeGuide.skill === 'writing' && (
                  <>
                    {activeGuide.timerPresets && activeGuide.timerPresets.length > 0 && (
                      <ExamTimer presets={activeGuide.timerPresets} />
                    )}
                    <WritingPracticePad
                      guideId={activeGuide.id}
                      targetWords={activeGuide.id.includes('task1') ? 120 : 250}
                    />
                  </>
                )}

                {activeGuide.skill === 'speaking' && (
                  <>
                    {activeGuide.timerPresets && activeGuide.timerPresets.length > 0 && (
                      <ExamTimer presets={activeGuide.timerPresets} />
                    )}
                    <SpeakingPractice guideId={activeGuide.id} />
                  </>
                )}
              </div>
            ) : isTask1Guide ? (
              <Task1TemplateGuide
                initialTone={
                  activeGuide.id === 'writing-task1-formal'
                    ? 'formal'
                    : 'informal'
                }
              />
            ) : isTask2Guide ? (
              <Task2TemplateGuide />
            ) : activeGuide.skill === 'speaking' ? (
              <SpeakingTemplateGuide guideId={activeGuide.id} />
            ) : (
              <>
                {/* Step-by-step Strategy */}
                <div className="space-y-2.5">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                    <ListChecks className="w-4 h-4 text-[var(--text-muted)]" />
                    Quy trình từng bước làm bài
                  </h3>
                  <ol className="space-y-2">
                    {activeGuide.steps.map((step, i) => (
                      <li
                        key={i}
                        className="ui-raised flex items-start gap-3 rounded-xl p-3 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed"
                      >
                        <span
                          className={`ui-tile ${activeHue} !w-6 !h-6 !rounded-md text-xs font-mono font-semibold`}
                        >
                          {i + 1}
                        </span>
                        <span className="text-[var(--text-primary)]">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Common Traps */}
                <div className="hue-pink hue-bg-soft rounded-xl border border-[var(--border-hairline)] p-4 space-y-2">
                  <h3 className="text-xs font-semibold hue-text flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4" />
                    Bẫy thường gặp &amp; Cách né
                  </h3>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-[var(--text-primary)] list-disc pl-4">
                    {activeGuide.traps.map((trap, i) => (
                      <li key={i}>{trap}</li>
                    ))}
                  </ul>
                </div>

                {/* Templates / Useful Phrases with Copy button */}
                {activeGuide.templates.map((tpl) => (
                  <div key={tpl.label} className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                        {tpl.label}
                      </h3>
                      <button
                        onClick={() =>
                          handleCopy(tpl.phrases.join('\n'), `all-${tpl.label}`)
                        }
                        className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer"
                      >
                        {copiedKey === `all-${tpl.label}` ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            Đã chép tất cả
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            Chép tất cả
                          </>
                        )}
                      </button>
                    </div>
                    <div className="space-y-2">
                      {tpl.phrases.map((phrase, idx) => {
                        const key = `${tpl.label}-${idx}`;
                        return (
                          <div
                            key={key}
                            className="ui-raised flex items-start justify-between gap-2 rounded-xl p-3 text-xs sm:text-sm text-[var(--text-primary)]"
                          >
                            <span className="leading-relaxed">{phrase}</span>
                            <button
                              onClick={() => handleCopy(phrase, key)}
                              title="Chép câu mẫu"
                              className="p-1.5 rounded-lg hover:bg-[var(--bg-card)] text-[var(--text-muted)] hover:text-[var(--accent)] shrink-0 cursor-pointer"
                            >
                              {copiedKey === key ? (
                                <Check className="w-3.5 h-3.5 text-[var(--positive)]" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}

                {/* Sample / Example */}
                <div
                  className={`${activeHue} ui-raised rounded-xl p-4 space-y-2 border-l-[3px] border-l-[var(--hue)]`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-semibold hue-text">
                    <FileText className="w-4 h-4" />
                    {activeGuide.sample.title}
                  </div>
                  <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
                    {activeGuide.sample.content}
                  </pre>
                </div>

                {/* Self-check Checklist */}
                <div className="space-y-2.5 pt-2 border-t border-[var(--border-hairline)]">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    Checklist tự kiểm tra trước khi nộp bài
                  </h3>
                  <div className="space-y-2">
                    {activeGuide.checklist.map((item) => {
                      const checked = Boolean(progress?.checklistDone[item.id]);
                      return (
                        <button
                          key={item.id}
                          onClick={() => toggleSkillChecklist(activeGuide.id, item.id)}
                          className={`w-full text-left flex items-center gap-3 p-3 rounded-lg border transition-colors cursor-pointer ${
                            checked
                              ? 'bg-[var(--positive-soft)] border-[var(--border-hairline)] text-[var(--positive)]'
                              : 'bg-[var(--bg-raised)] border-[var(--border-hairline)] text-[var(--text-primary)]'
                          }`}
                        >
                          {checked ? (
                            <CheckSquare className="w-4 h-4 text-[var(--positive)] shrink-0 ui-pop" />
                          ) : (
                            <Square className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                          )}
                          <span className="text-xs sm:text-sm">{item.text}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Personal Note */}
          <div className="ui-card rounded-xl p-5 space-y-2.5">
            <label className="flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]">
              <StickyNote className="w-4 h-4 text-[var(--text-muted)]" />
              Ghi chú / Dàn ý nháp cho phần này (tự động lưu)
            </label>
            <textarea
              rows={3}
              value={progress?.note ?? ''}
              onChange={(e) => saveSkillNote(activeGuide.id, e.target.value)}
              placeholder="Viết dàn ý mẫu hoặc lưu lại lỗi sai của riêng bạn"
              className="ui-input w-full px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
