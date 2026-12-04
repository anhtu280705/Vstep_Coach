import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  Plus,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { speakText } from '../../utils/tts';

interface WordMeta {
  word: string;
  kind: 'verb' | 'adj';
  meaning: string;
  grammarCue: string;
  defaultPhrase: string;
  matchRegex: RegExp;
}

const MASTER_18_WORDS: Record<string, WordMeta> = {
  improve: {
    word: 'improve',
    kind: 'verb',
    meaning: 'cải thiện',
    grammarCue: 'helps me + improve + N',
    defaultPhrase: 'helps me improve my knowledge',
    matchRegex: /\bimprov(?:e|es|ed|ing)\b/i,
  },
  explore: {
    word: 'explore',
    kind: 'verb',
    meaning: 'khám phá',
    grammarCue: 'enjoy + exploring / allows me to explore + N',
    defaultPhrase: 'allows me to explore new ideas',
    matchRegex: /\bexplor(?:e|es|ed|ing)\b/i,
  },
  develop: {
    word: 'develop',
    kind: 'verb',
    meaning: 'phát triển',
    grammarCue: 'helps me + develop + skills',
    defaultPhrase: 'helps me develop soft skills',
    matchRegex: /\bdevelop(?:s|ed|ing)?\b/i,
  },
  save: {
    word: 'save',
    kind: 'verb',
    meaning: 'tiết kiệm',
    grammarCue: 'helps me + save + time/money',
    defaultPhrase: 'helps me save time and money',
    matchRegex: /\bsav(?:e|es|ed|ing)\b/i,
  },
  prepare: {
    word: 'prepare',
    kind: 'verb',
    meaning: 'chuẩn bị',
    grammarCue: 'prepare FOR + N / V-ing',
    defaultPhrase: 'helps me prepare for my future career',
    matchRegex: /\bprepar(?:e|es|ed|ing)\b/i,
  },
  relax: {
    word: 'relax',
    kind: 'verb',
    meaning: 'thư giãn',
    grammarCue: 'helps me + relax (không thêm -ing)',
    defaultPhrase: 'helps me relax after a long day',
    matchRegex: /\brelax(?:es|ed|ing)?\b/i,
  },
  reduce: {
    word: 'reduce',
    kind: 'verb',
    meaning: 'giảm bớt',
    grammarCue: 'helps me + reduce + stress/cost',
    defaultPhrase: 'helps me reduce stress quickly',
    matchRegex: /\breduc(?:e|es|ed|ing)\b/i,
  },
  enjoy: {
    word: 'enjoy',
    kind: 'verb',
    meaning: 'tận hưởng / thích',
    grammarCue: 'enjoy + V-ing / N (không dùng enjoy to V)',
    defaultPhrase: 'really enjoy doing this activity',
    matchRegex: /\benjoy(?:s|ed|ing)?\b/i,
  },
  useful: {
    word: 'useful',
    kind: 'adj',
    meaning: 'hữu ích',
    grammarCue: 'be useful FOR + N / V-ing',
    defaultPhrase: 'is very useful for my studies',
    matchRegex: /\buseful\b/i,
  },
  comfortable: {
    word: 'comfortable',
    kind: 'adj',
    meaning: 'thoải mái',
    grammarCue: 'makes me feel + comfortable',
    defaultPhrase: 'makes me feel really comfortable',
    matchRegex: /\bcomfortable\b/i,
  },
  beneficial: {
    word: 'beneficial',
    kind: 'adj',
    meaning: 'có lợi',
    grammarCue: 'be beneficial FOR + health/learning',
    defaultPhrase: 'is very beneficial for my health',
    matchRegex: /\bbeneficial\b/i,
  },
  valuable: {
    word: 'valuable',
    kind: 'adj',
    meaning: 'quý giá / bổ ích',
    grammarCue: 'gives me + valuable + experience/lessons',
    defaultPhrase: 'is a valuable experience for me',
    matchRegex: /\bvaluable\b/i,
  },
  essential: {
    word: 'essential',
    kind: 'adj',
    meaning: 'thiết yếu',
    grammarCue: 'be essential FOR + N / V-ing',
    defaultPhrase: 'is essential for modern life',
    matchRegex: /\bessential\b/i,
  },
  rewarding: {
    word: 'rewarding',
    kind: 'adj',
    meaning: 'xứng đáng / vui',
    grammarCue: 'is a rewarding + experience/activity',
    defaultPhrase: 'makes me feel really rewarding',
    matchRegex: /\brewarding\b/i,
  },
  convenient: {
    word: 'convenient',
    kind: 'adj',
    meaning: 'tiện lợi',
    grammarCue: 'It is + convenient + to V0',
    defaultPhrase: 'is very convenient to use every day',
    matchRegex: /\bconvenient\b/i,
  },
  affordable: {
    word: 'affordable',
    kind: 'adj',
    meaning: 'giá phải chăng',
    grammarCue: 'be affordable FOR + students/me',
    defaultPhrase: 'is quite affordable for students',
    matchRegex: /\baffordable\b/i,
  },
  peaceful: {
    word: 'peaceful',
    kind: 'adj',
    meaning: 'bình yên',
    grammarCue: 'makes me feel + peaceful',
    defaultPhrase: 'makes me feel really peaceful',
    matchRegex: /\bpeaceful\b/i,
  },
  energetic: {
    word: 'energetic',
    kind: 'adj',
    meaning: 'tràn năng lượng',
    grammarCue: 'makes me feel + energetic',
    defaultPhrase: 'makes me feel energetic all day',
    matchRegex: /\benergetic\b/i,
  },
};

interface SpeakingDrillTopic {
  id: string;
  label: string;
  shortHint: string;
  verbs: (keyof typeof MASTER_18_WORDS)[];
  adjs: (keyof typeof MASTER_18_WORDS)[];
  questions: string[];
  topicPhrases: Partial<Record<keyof typeof MASTER_18_WORDS, string>>;
  sampleAnswer: string;
}

const SPEAKING_DRILL_TOPICS: SpeakingDrillTopic[] = [
  {
    id: 'music',
    label: 'Âm nhạc & Giải trí',
    shortHint: 'Thư giãn, giảm stress, cảm xúc',
    verbs: ['relax', 'reduce', 'enjoy'],
    adjs: ['peaceful', 'comfortable', 'energetic'],
    questions: [
      'Do you like listening to music? Why?',
      'What kind of music do you often listen to in your free time?',
    ],
    topicPhrases: {
      relax: 'helps me relax after school',
      reduce: 'helps me reduce stress quickly',
      enjoy: 'really enjoy listening to pop music',
      peaceful: 'makes me feel really peaceful',
      comfortable: 'feel comfortable in my room',
      energetic: 'makes me feel energetic in the morning',
    },
    sampleAnswer:
      'Well, to be honest, I really enjoy listening to pop music in my free time. The main reason is that it helps me relax and reduce stress after a long day at school. For example, I often listen to soft songs in my bedroom before going to sleep. So, yeah, it makes me feel really peaceful and comfortable.',
  },
  {
    id: 'reading',
    label: 'Đọc sách & Học tập',
    shortHint: 'Kiến thức, kỹ năng, tương lai',
    verbs: ['improve', 'develop', 'explore', 'prepare'],
    adjs: ['useful', 'valuable', 'beneficial'],
    questions: [
      'Do you like reading books? What benefits does it bring?',
      'How do you think reading helps students in their studies?',
    ],
    topicPhrases: {
      improve: 'helps me improve my vocabulary and knowledge',
      develop: 'helps me develop critical thinking skills',
      explore: 'allows me to explore new ideas',
      prepare: 'helps me prepare for my future career',
      useful: 'is very useful for my English skills',
      valuable: 'gives me valuable lessons for life',
      beneficial: 'is beneficial for students of all ages',
    },
    sampleAnswer:
      'Well, to be honest, reading books is one of my favorite habits. The main reason is that it helps me improve my knowledge and explore new ideas about the world. Besides, reading useful books also helps me prepare for my future career. Overall, it is a valuable activity that is very beneficial for my studies.',
  },
  {
    id: 'weekend',
    label: 'Cuối tuần & Thư giãn',
    shortHint: 'Nghỉ ngơi, đi chơi, tái tạo năng lượng',
    verbs: ['relax', 'reduce', 'enjoy'],
    adjs: ['peaceful', 'comfortable', 'rewarding'],
    questions: [
      'What do you usually do on weekends?',
      'Do you prefer staying at home or going out on weekends?',
    ],
    topicPhrases: {
      relax: 'helps me relax with my family',
      reduce: 'helps me reduce pressure from work',
      enjoy: 'enjoy drinking coffee with close friends',
      peaceful: 'feels so peaceful on Sunday morning',
      comfortable: 'feel comfortable when staying at home',
      rewarding: 'is a rewarding way to spend free time',
    },
    sampleAnswer:
      'Well, to be honest, I usually stay at home or meet friends at a quiet cafe on weekends. I really enjoy spending time with them because it helps me relax and reduce pressure after a busy week. For me, having a slow Sunday morning makes me feel comfortable and peaceful, which is very rewarding.',
  },
  {
    id: 'travel',
    label: 'Du lịch & Khám phá',
    shortHint: 'Văn hóa mới, trải nghiệm, chi phí',
    verbs: ['explore', 'enjoy', 'relax'],
    adjs: ['valuable', 'rewarding', 'affordable', 'energetic'],
    questions: [
      'Do you like traveling? Why or why not?',
      'What kind of places would you like to visit in the future?',
    ],
    topicPhrases: {
      explore: 'enjoy exploring new cultures and local food',
      enjoy: 'enjoy visiting peaceful beaches and mountains',
      relax: 'helps me relax away from the noisy city',
      valuable: 'brings me valuable memories and experiences',
      rewarding: 'is a rewarding trip for young people',
      affordable: 'choose affordable homestays for students',
      energetic: 'makes me feel fresh and energetic',
    },
    sampleAnswer:
      'Well, to be honest, I really enjoy exploring new destinations whenever I have a long holiday. Traveling helps me relax away from daily routines and brings me valuable memories with friends. Even when I choose affordable trips near my hometown, it still makes me feel energetic and rewarding.',
  },
  {
    id: 'transport',
    label: 'Giao thông & Đi lại',
    shortHint: 'Xe buýt, tiết kiệm, kẹt xe (hợp Part 2)',
    verbs: ['save', 'reduce'],
    adjs: ['convenient', 'affordable', 'comfortable'],
    questions: [
      'What means of transport do you use every day? Why?',
      'Do you think people should use public transport more often?',
    ],
    topicPhrases: {
      save: 'helps me save time and money',
      reduce: 'helps reduce traffic jams and air pollution',
      convenient: 'is very convenient to catch near my house',
      affordable: 'is affordable for university students',
      comfortable: 'is quite comfortable with air conditioning',
    },
    sampleAnswer:
      'Well, to be honest, taking the public bus is my top choice for going to school. First, it is very affordable for students, so it helps me save a lot of money every month. In addition, modern buses are quite comfortable and convenient to use, and traveling by bus also helps reduce air pollution in big cities.',
  },
  {
    id: 'tech',
    label: 'Công nghệ & Internet',
    shortHint: 'Học online, tra cứu nhanh, tiện ích',
    verbs: ['save', 'improve', 'explore'],
    adjs: ['convenient', 'useful', 'essential'],
    questions: [
      'How does the Internet help you in your study or work?',
      'Do you think smartphones are necessary for students today?',
    ],
    topicPhrases: {
      save: 'helps me save time when searching for information',
      improve: 'helps me improve my English listening skills',
      explore: 'allows me to explore online courses',
      convenient: 'is very convenient to study anywhere',
      useful: 'is useful for learning new vocabulary',
      essential: 'is essential for modern communication',
    },
    sampleAnswer:
      'Well, to be honest, the Internet is essential for my daily study today. It is very convenient to take online lessons at home, which helps me save a lot of commuting time. Moreover, free apps are very useful for helping me improve my English and explore new learning materials easily.',
  },
  {
    id: 'health',
    label: 'Sức khỏe & Thể thao',
    shortHint: 'Thể dục, tinh thần, sức bền',
    verbs: ['improve', 'reduce', 'relax'],
    adjs: ['beneficial', 'essential', 'energetic'],
    questions: [
      'What do you do to stay healthy?',
      'Why is regular exercise important for young people?',
    ],
    topicPhrases: {
      improve: 'helps me improve my physical health',
      reduce: 'helps reduce stress and tiredness',
      relax: 'helps my mind relax after studying',
      beneficial: 'is very beneficial for both body and mind',
      essential: 'is essential for keeping fit',
      energetic: 'makes me feel energetic every morning',
    },
    sampleAnswer:
      'Well, to be honest, I try to go jogging in the park for thirty minutes every morning. Doing regular exercise is essential for keeping fit and very beneficial for my mental health. It helps me improve my stamina, reduce stress, and makes me feel energetic for the whole day.',
  },
  {
    id: 'career',
    label: 'Công việc & Tương lai',
    shortHint: 'Giao tiếp, chuẩn bị nghề nghiệp',
    verbs: ['prepare', 'develop', 'improve'],
    adjs: ['essential', 'valuable', 'rewarding'],
    questions: [
      'What skills do you want to learn for your future job?',
      'Why is learning English important for your career?',
    ],
    topicPhrases: {
      prepare: 'helps me prepare for my future career',
      develop: 'helps me develop teamwork and communication skills',
      improve: 'helps me improve my confidence at work',
      essential: 'is essential for getting a good job',
      valuable: 'gives me valuable working experience',
      rewarding: 'will be a rewarding step for my future',
    },
    sampleAnswer:
      'Well, to be honest, learning English and joining part-time projects are essential for my future. Taking part in group work helps me develop communication skills and improve my confidence. More importantly, it helps me prepare for my future career and brings me valuable experience, which feels really rewarding.',
  },
];

interface GrammarWarning {
  id: string;
  wrongPart: string;
  fixHint: string;
}

const TARGET_ADJS_PATTERN =
  'useful|comfortable|beneficial|valuable|essential|rewarding|convenient|affordable|peaceful|energetic';

function checkSpeakingGrammar(text: string): GrammarWarning[] {
  const trimmed = text.trim();
  if (!trimmed) return [];

  const warnings: GrammarWarning[] = [];

  const helpIngMatch = trimmed.match(
    /\bhelp(?:s|ed)?\s+(?:me|us|them|him|her|students|people)\s+([a-z]+ing)\b/i
  );
  if (helpIngMatch) {
    warnings.push({
      id: 'help-ing',
      wrongPart: helpIngMatch[0],
      fixHint: 'Sau "helps me" dùng V0 nguyên thể (ví dụ: helps me relax / improve), KHÔNG dùng V-ing.',
    });
  }

  const enjoyToMatch = trimmed.match(/\benjoy(?:s|ed)?\s+to\s+[a-z]+\b/i);
  if (enjoyToMatch) {
    warnings.push({
      id: 'enjoy-to',
      wrongPart: enjoyToMatch[0],
      fixHint: 'Sau "enjoy" luôn dùng V-ing hoặc Danh từ (ví dụ: enjoy listening / enjoy exploring), KHÔNG dùng "enjoy to V".',
    });
  }

  const makeFeelingMatch = trimmed.match(/\bmakes?\s+me\s+feeling\b/i);
  if (makeFeelingMatch) {
    warnings.push({
      id: 'make-feeling',
      wrongPart: makeFeelingMatch[0],
      fixHint: 'Dùng "makes me feel + Tính từ" (nguyên thể "feel", không dùng "feeling").',
    });
  }

  const feelAdvMatch = trimmed.match(
    /\bfeel(?:s|ing)?\s+(?:really\s+|very\s+|so\s+)?(peacefully|comfortably|usefully|energetically|conveniently|affordably|beneficially|valuably|essentially)\b/i
  );
  if (feelAdvMatch) {
    warnings.push({
      id: 'feel-adv',
      wrongPart: feelAdvMatch[0],
      fixHint: 'Sau "feel" dùng Tính từ gốc (peaceful, comfortable, energetic...), KHÔNG thêm đuôi "-ly".',
    });
  }

  const prepareMissingForMatch = trimmed.match(
    /\bprepar(?:e|es|ed|ing)\s+(?:my|the|a|an|future|exam|career|job|work)\b/i
  );
  if (prepareMissingForMatch) {
    warnings.push({
      id: 'prepare-for',
      wrongPart: prepareMissingForMatch[0],
      fixHint: 'Thiếu giới từ "for": hãy viết "prepare FOR my future career / the exam".',
    });
  }

  const beneficialWithMatch = trimmed.match(
    /\b(?:beneficial|useful|essential)\s+with\b/i
  );
  if (beneficialWithMatch) {
    warnings.push({
      id: 'adj-for',
      wrongPart: beneficialWithMatch[0],
      fixHint: 'Dùng giới từ "FOR" thay cho "with" (ví dụ: beneficial/useful/essential FOR my health).',
    });
  }

  const itIsAdjIngMatch = trimmed.match(
    new RegExp(
      `\\bit\\s+is\\s+(?:very\\s+|really\\s+|quite\\s+)?(?:${TARGET_ADJS_PATTERN})(?:\\s+for\\s+[a-z]+)?\\s+([a-z]+ing)\\b`,
      'i'
    )
  );
  if (itIsAdjIngMatch) {
    warnings.push({
      id: 'it-is-to-v',
      wrongPart: itIsAdjIngMatch[0],
      fixHint: 'Cấu trúc "It is + Tính từ + (for sb)" phía sau dùng "to V0" (ví dụ: It is convenient TO TAKE), tránh dùng V-ing.',
    });
  }

  const reduceToMatch = trimmed.match(
    /\breduc(?:e|es|ed|ing)\s+to\s+(?:stress|pressure|pollution|traffic|cost|costs|time)\b/i
  );
  if (reduceToMatch) {
    warnings.push({
      id: 'reduce-to',
      wrongPart: reduceToMatch[0],
      fixHint: '"reduce" là ngoại động từ đi thẳng với Danh từ (reduce stress / reduce pollution), không thêm "to".',
    });
  }

  return warnings;
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

function countMatchedTopicWords(
  draft: string,
  topic: SpeakingDrillTopic
): { verbsUsed: number; adjsUsed: number; matchedKeys: Set<string> } {
  const matchedKeys = new Set<string>();
  let verbsUsed = 0;
  let adjsUsed = 0;

  for (const key of topic.verbs) {
    const meta = MASTER_18_WORDS[key];
    if (meta && meta.matchRegex.test(draft)) {
      matchedKeys.add(key);
      verbsUsed += 1;
    }
  }
  for (const key of topic.adjs) {
    const meta = MASTER_18_WORDS[key];
    if (meta && meta.matchRegex.test(draft)) {
      matchedKeys.add(key);
      adjsUsed += 1;
    }
  }

  return { verbsUsed, adjsUsed, matchedKeys };
}

export const SpeakingVocabPractice: React.FC = () => {
  const { state, saveWritingDraft } = useApp();
  const [selectedTopicId, setSelectedTopicId] = useState<string>(
    SPEAKING_DRILL_TOPICS[0].id
  );
  const [showSample, setShowSample] = useState(false);
  const [copiedSample, setCopiedSample] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const activeTopic =
    SPEAKING_DRILL_TOPICS.find((t) => t.id === selectedTopicId) ??
    SPEAKING_DRILL_TOPICS[0];

  const draftKey = `grammar-speaking18-${activeTopic.id}`;
  const draft = state.writingDrafts[draftKey] ?? '';

  const practicedTopicsCount = useMemo(() => {
    return SPEAKING_DRILL_TOPICS.filter((t) => {
      const text = state.writingDrafts[`grammar-speaking18-${t.id}`] ?? '';
      if (countWords(text) < 12) return false;
      const { verbsUsed, adjsUsed } = countMatchedTopicWords(text, t);
      return verbsUsed + adjsUsed >= 2;
    }).length;
  }, [state.writingDrafts]);

  const { verbsUsed, adjsUsed, matchedKeys } = useMemo(
    () => countMatchedTopicWords(draft, activeTopic),
    [draft, activeTopic]
  );

  const warnings = useMemo(() => checkSpeakingGrammar(draft), [draft]);
  const wordCount = useMemo(() => countWords(draft), [draft]);

  const totalTopicWords = activeTopic.verbs.length + activeTopic.adjs.length;
  const usedTotal = verbsUsed + adjsUsed;
  const isCleanAndComplete =
    wordCount >= 15 && verbsUsed >= 1 && adjsUsed >= 1 && warnings.length === 0;

  const handleSelectTopic = (topicId: string) => {
    setSelectedTopicId(topicId);
    setShowSample(false);
    setCopiedSample(false);
  };

  const handleSpeak = (text: string) => {
    if (!text.trim()) return;
    speakText(text, {
      accent: state.settings.ttsAccent,
      rate: state.settings.ttsRate,
    });
  };

  const handleInsertPhrase = (wordKey: string) => {
    const meta = MASTER_18_WORDS[wordKey];
    const phrase = activeTopic.topicPhrases[wordKey] ?? meta?.defaultPhrase ?? wordKey;
    const needsSpace = draft.length > 0 && !/[\s\n]$/.test(draft);
    const nextValue = `${draft}${needsSpace ? ' ' : ''}${phrase}`;
    saveWritingDraft(draftKey, nextValue);
    textareaRef.current?.focus();
  };

  const handleCopySample = async () => {
    try {
      await navigator.clipboard.writeText(activeTopic.sampleAnswer);
      setCopiedSample(true);
      setTimeout(() => setCopiedSample(false), 1500);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="space-y-4">
      {/* Studio Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm sm:text-base font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[var(--accent)]" />
            Xưởng luyện đặt câu Speaking theo Chủ đề
          </h3>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Chọn 1 chủ đề → app lọc đúng các từ liên quan nhất → tự ghép 3–4 câu trả lời đúng ngữ pháp để nói trôi chảy.
          </p>
        </div>
        <span className="ui-chip hue-green font-mono tabular-nums shrink-0">
          Đã luyện {practicedTopicsCount}/{SPEAKING_DRILL_TOPICS.length} chủ đề
        </span>
      </div>

      {/* Topic Selector Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {SPEAKING_DRILL_TOPICS.map((t) => {
          const isActive = t.id === activeTopic.id;
          const tDraft = state.writingDrafts[`grammar-speaking18-${t.id}`] ?? '';
          const tMatch = countMatchedTopicWords(tDraft, t);
          const isDone =
            countWords(tDraft) >= 12 && tMatch.verbsUsed + tMatch.adjsUsed >= 2;

          return (
            <button
              key={t.id}
              type="button"
              onClick={() => handleSelectTopic(t.id)}
              className={`text-left p-2.5 rounded-xl border transition-colors cursor-pointer ${
                isActive
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-raised)] hover:border-[var(--border-strong)] text-[var(--text-primary)]'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-semibold truncate">{t.label}</span>
                {isDone && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-[var(--positive)] shrink-0" />
                )}
              </div>
              <div className="text-[11px] text-[var(--text-secondary)] truncate mt-0.5">
                {t.shortHint}
              </div>
            </button>
          );
        })}
      </div>

      {/* Focused Topic Word Palette (ONLY related words for selected topic) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Verbs Column */}
        <div className="rounded-xl border border-[var(--border-hairline)] overflow-hidden bg-[var(--bg-card)]">
          <div className="px-3.5 py-2 bg-[var(--bg-raised)] border-b border-[var(--border-hairline)] flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text-primary)]">
              Động từ hợp chủ đề ({activeTopic.verbs.length} từ)
            </span>
            <span className="text-[11px] text-[var(--text-muted)]">
              Lắp vào B2 (Lý do)
            </span>
          </div>
          <div className="divide-y divide-[var(--border-hairline)]">
            {activeTopic.verbs.map((key) => {
              const meta = MASTER_18_WORDS[key];
              const isUsed = matchedKeys.has(key);
              return (
                <div
                  key={key}
                  className={`px-3.5 py-2.5 flex items-start justify-between gap-2 transition-colors ${
                    isUsed ? 'bg-[var(--positive-soft)]' : ''
                  }`}
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {isUsed && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[var(--positive)] shrink-0" />
                      )}
                      <span className="text-sm font-semibold text-[var(--text-primary)]">
                        {meta.word}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleSpeak(meta.word)}
                        title={`Nghe phát âm ${meta.word}`}
                        className="inline-flex items-center justify-center w-6 h-6 rounded text-[var(--accent)] hover:bg-[var(--accent-soft)] cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs text-[var(--text-secondary)]">
                        · {meta.meaning}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-[var(--accent)]">
                      {meta.grammarCue}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleInsertPhrase(key)}
                    title="Chèn cụm gợi ý vào khung viết"
                    className="shrink-0 h-7 px-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-raised)] hover:border-[var(--border-strong)] text-[11px] font-medium text-[var(--text-primary)] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    Chèn
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Adjectives Column */}
        <div className="rounded-xl border border-[var(--border-hairline)] overflow-hidden bg-[var(--bg-card)]">
          <div className="px-3.5 py-2 bg-[var(--bg-raised)] border-b border-[var(--border-hairline)] flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text-primary)]">
              Tính từ hợp chủ đề ({activeTopic.adjs.length} từ)
            </span>
            <span className="text-[11px] text-[var(--text-muted)]">
              Lắp vào B4 (Cảm xúc / Đánh giá)
            </span>
          </div>
          <div className="divide-y divide-[var(--border-hairline)]">
            {activeTopic.adjs.map((key) => {
              const meta = MASTER_18_WORDS[key];
              const isUsed = matchedKeys.has(key);
              return (
                <div
                  key={key}
                  className={`px-3.5 py-2.5 flex items-start justify-between gap-2 transition-colors ${
                    isUsed ? 'bg-[var(--positive-soft)]' : ''
                  }`}
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {isUsed && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[var(--positive)] shrink-0" />
                      )}
                      <span className="text-sm font-semibold text-[var(--text-primary)]">
                        {meta.word}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleSpeak(meta.word)}
                        title={`Nghe phát âm ${meta.word}`}
                        className="inline-flex items-center justify-center w-6 h-6 rounded text-[var(--accent)] hover:bg-[var(--accent-soft)] cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs text-[var(--text-secondary)]">
                        · {meta.meaning}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-[var(--accent)]">
                      {meta.grammarCue}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleInsertPhrase(key)}
                    title="Chèn cụm gợi ý vào khung viết"
                    className="shrink-0 h-7 px-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-raised)] hover:border-[var(--border-strong)] text-[11px] font-medium text-[var(--text-primary)] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    Chèn
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Prompt Questions + Writing Workspace */}
      <div className="ui-raised rounded-xl p-4 space-y-3">
        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wide">
            Câu hỏi gợi ý để bạn tự viết câu trả lời ({activeTopic.label})
          </div>
          <div className="space-y-1">
            {activeTopic.questions.map((q, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-2 text-xs sm:text-sm text-[var(--text-primary)] bg-[var(--bg-card)] px-3 py-2 rounded-lg border border-[var(--border-hairline)]"
              >
                <span>
                  <span className="font-mono text-[var(--accent)] mr-1.5">
                    Q{idx + 1}:
                  </span>
                  {q}
                </span>
                <button
                  type="button"
                  onClick={() => handleSpeak(q)}
                  title="Nghe câu hỏi"
                  className="inline-flex items-center gap-1 h-7 px-2 rounded-md text-xs font-medium text-[var(--accent)] hover:bg-[var(--accent-soft)] cursor-pointer shrink-0"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* 4-Step Quick Strip */}
        <div className="text-[11px] sm:text-xs text-[var(--text-secondary)] bg-[var(--accent-soft)] border border-[var(--accent)]/20 rounded-lg px-3 py-2 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-semibold text-[var(--accent)]">Khung lắp 4 bước:</span>
          <span>B1 Trả lời thẳng</span>
          <span>→</span>
          <span>B2 Lý do (dùng 1–2 Động từ)</span>
          <span>→</span>
          <span>B3 Ví dụ ngắn</span>
          <span>→</span>
          <span>B4 Cảm xúc / Đánh giá (dùng 1 Tính từ)</span>
        </div>

        {/* Textarea */}
        <textarea
          ref={textareaRef}
          rows={4}
          value={draft}
          onChange={(e) => saveWritingDraft(draftKey, e.target.value)}
          placeholder="Tự viết 3–4 câu trả lời tiếng Anh vào đây (hoặc bấm '+ Chèn' ở bảng từ phía trên để ghép nhanh). Hệ thống tự lưu & kiểm tra lỗi ngữ pháp..."
          className="ui-input w-full px-3.5 py-2.5 text-sm leading-relaxed"
        />

        {/* Live Counters & Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums">
            <span className="px-2 py-1 rounded-md bg-[var(--bg-card)] border border-[var(--border-hairline)] text-[var(--text-secondary)]">
              Số từ: <strong className="text-[var(--text-primary)]">{wordCount}</strong>{' '}
              <span className="text-[var(--text-muted)]">(gợi ý 25–60)</span>
            </span>
            <span
              className={`px-2 py-1 rounded-md border ${
                verbsUsed >= 1 && adjsUsed >= 1
                  ? 'bg-[var(--positive-soft)] border-[var(--positive)]/30 text-[var(--positive)]'
                  : 'bg-[var(--bg-card)] border-[var(--border-hairline)] text-[var(--text-secondary)]'
              }`}
            >
              Đã dùng {usedTotal}/{totalTopicWords} từ (Động từ: {verbsUsed} · Tính từ: {adjsUsed})
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!draft.trim()}
              onClick={() => handleSpeak(draft)}
              className="ui-btn-primary h-8 px-3 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
            >
              <Volume2 className="w-3.5 h-3.5" />
              Nghe câu bạn viết
            </button>

            <button
              type="button"
              onClick={() => setShowSample((prev) => !prev)}
              className="ui-btn-secondary h-8 px-3 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              {showSample ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" />
                  Ẩn câu mẫu
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  Xem câu mẫu
                </>
              )}
            </button>

            {draft.trim() && (
              <button
                type="button"
                onClick={() => saveWritingDraft(draftKey, '')}
                className="h-8 px-2.5 rounded-lg text-xs font-medium border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-muted)] hover:text-[var(--text-primary)] inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Xóa nháp
              </button>
            )}
          </div>
        </div>

        {/* Real-time Grammar Trap Feedback */}
        {warnings.length > 0 && (
          <div className="rounded-xl border border-[var(--warning)]/40 bg-[var(--bg-card)] p-3 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--warning)]">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              Phát hiện {warnings.length} lỗi chia từ thường gặp — sửa ngay để chuẩn B1–B2:
            </div>
            <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
              {warnings.map((w) => (
                <li key={w.id} className="flex items-start gap-2">
                  <span className="font-mono px-1.5 py-0.5 rounded bg-[var(--negative-soft)] text-[var(--negative)] shrink-0">
                    &ldquo;{w.wrongPart}&rdquo;
                  </span>
                  <span>→ {w.fixHint}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {isCleanAndComplete && (
          <div className="rounded-xl border border-[var(--positive)]/35 bg-[var(--positive-soft)] px-3.5 py-2.5 flex items-center gap-2 text-xs text-[var(--positive)] font-medium">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>
              Câu trả lời đã dùng đủ Động từ + Tính từ hợp chủ đề và không dính bẫy ngữ pháp! Bấm &ldquo;Nghe câu bạn viết&rdquo; rồi đọc to 2–3 lần cho trôi chảy nhé.
            </span>
          </div>
        )}

        {/* Model Answer Drawer */}
        {showSample && (
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] p-3.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-[var(--accent)]" />
                Câu trả lời mẫu tham khảo ({activeTopic.label})
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleSpeak(activeTopic.sampleAnswer)}
                  className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md text-xs font-medium text-[var(--accent)] hover:bg-[var(--accent-soft)] cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  Nghe mẫu
                </button>
                <button
                  type="button"
                  onClick={handleCopySample}
                  className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md text-xs font-medium border border-[var(--border-hairline)] bg-[var(--bg-raised)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  {copiedSample ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[var(--positive)]" />
                      <span className="text-[var(--positive)]">Đã chép</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Chép</span>
                    </>
                  )}
                </button>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
              {activeTopic.sampleAnswer}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
