import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Copy,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { speakText } from '../../utils/tts';

interface SpeakingTemplateGuideProps {
  guideId: string;
}

const Slot: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="inline-block px-1.5 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)] font-medium mx-0.5">
    [{children}]
  </span>
);

const SpeakButton: React.FC<{ text: string; label?: string }> = ({
  text,
  label,
}) => {
  const { state } = useApp();
  return (
    <button
      type="button"
      onClick={() =>
        speakText(text, {
          accent: state.settings.ttsAccent,
          rate: state.settings.ttsRate,
        })
      }
      title={`Nghe phát âm: ${text}`}
      className="inline-flex items-center gap-1 h-7 px-2 rounded-md text-xs font-medium text-[var(--accent)] hover:bg-[var(--accent-soft)] transition-colors cursor-pointer shrink-0"
    >
      <Volume2 className="w-3.5 h-3.5" />
      {label && <span>{label}</span>}
    </button>
  );
};

const CopyButton: React.FC<{ text: string }> = ({ text }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md text-xs font-medium border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer shrink-0"
    >
      {copied ? (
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
  );
};

const P1_EXAMPLES = [
  {
    id: 'music',
    topic: 'Music',
    question: 'Why do you like listening to music?',
    rows: [
      {
        step: 'B1',
        en: 'Well, to be honest, I would say listening to music is my favorite hobby.',
      },
      {
        step: 'B2',
        en: 'The main reason is that it helps me relax and learn new things.',
      },
      {
        step: 'B3',
        en: 'For example, I often listen to US-UK pop music with my sister at home when I have free time.',
      },
      {
        step: 'B4',
        en: 'So, yeah, it makes me feel really happy.',
      },
    ],
  },
  {
    id: 'weekend',
    topic: 'Weekend',
    question: 'Where do you often go on weekends?',
    rows: [
      {
        step: 'B1',
        en: 'Well, to be honest, I would say I often go to the shopping mall on weekends.',
      },
      {
        step: 'B2',
        en: 'The main reason is that it helps me buy necessary things and relax.',
      },
      {
        step: 'B3',
        en: 'For example, I often go shopping with my mom at Vincom Center when I have free time.',
      },
      {
        step: 'B4',
        en: 'So, yeah, it makes me feel really happy being with my mom.',
      },
    ],
  },
  {
    id: 'reading',
    topic: 'Reading',
    question: 'Why do you like reading books?',
    rows: [
      {
        step: 'B1',
        en: 'Well, to be honest, I would say I really enjoy reading books.',
      },
      {
        step: 'B2',
        en: 'The main reason is that it helps me improve my knowledge and relax.',
      },
      {
        step: 'B3',
        en: 'For example, I often read books with my friends at the library when I have free time.',
      },
      {
        step: 'B4',
        en: 'So, yeah, it makes me feel really useful.',
      },
    ],
  },
] as const;

const P1_VERBS = [
  { word: 'improve', meaning: 'cải thiện', phrase: 'improve my knowledge' },
  { word: 'explore', meaning: 'khám phá', phrase: 'explore new ideas & culture' },
  { word: 'develop', meaning: 'phát triển', phrase: 'develop communication skills' },
  { word: 'save', meaning: 'tiết kiệm', phrase: 'save time and money' },
  { word: 'prepare', meaning: 'chuẩn bị', phrase: 'prepare for my future career' },
  { word: 'relax', meaning: 'thư giãn', phrase: 'relax after a long day' },
  { word: 'reduce', meaning: 'giảm bớt', phrase: 'reduce stress quickly' },
  { word: 'enjoy', meaning: 'tận hưởng', phrase: 'enjoy the beauty of nature' },
];

const P1_ADJS = [
  {
    word: 'useful',
    group: 'Cảm xúc / Đánh giá',
    note: 'hữu ích (lưu ý đọc rõ âm /s/)',
  },
  {
    word: 'comfortable',
    group: 'Cảm xúc',
    note: 'thoải mái (đọc 3 âm tiết /ˈkʌmf.tə.bəl/)',
  },
  { word: 'beneficial', group: 'Lợi ích', note: 'có lợi cho sức khỏe/học tập' },
  { word: 'valuable', group: 'Lợi ích', note: 'quý giá, bổ ích' },
  { word: 'essential', group: 'Mức độ', note: 'thiết yếu (essential things)' },
  { word: 'rewarding', group: 'Cảm xúc', note: 'xứng đáng, mang lại niềm vui' },
  { word: 'convenient', group: 'Thực tế', note: 'tiện lợi (dùng tốt cho Part 2)' },
  { word: 'affordable', group: 'Thực tế', note: 'giá cả phải chăng' },
  { word: 'peaceful', group: 'Cảm xúc', note: 'bình yên, nhẹ nhàng' },
  { word: 'energetic', group: 'Cảm xúc', note: 'tràn đầy năng lượng' },
];

const Part1Guide: React.FC = () => {
  const { navigateTo } = useApp();
  const [vocabTab, setVocabTab] = useState<'verbs' | 'adjs'>('verbs');
  const [exampleId, setExampleId] = useState<'music' | 'weekend' | 'reading'>('music');

  const curExample =
    P1_EXAMPLES.find((e) => e.id === exampleId) ?? P1_EXAMPLES[0];
  const fullSampleText = curExample.rows.map((r) => r.en).join(' ');

  return (
    <div className="space-y-6">
      {/* Section 1: 4-step Formula Table */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            1. Bảng công thức 4 bước (lắp cho mọi câu Part 1)
          </h3>
          <CopyButton
            text={[
              '1. Well, to be honest, I would say [trả lời thẳng].',
              '2. The main reason is that it helps me [V1] and [V2].',
              '3. For example, I often [hoạt động] with [Who] at/in [Where] when [When].',
              '4. So, yeah, it makes me feel really [tính từ].',
            ].join('\n')}
          />
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[var(--bg-raised)] text-xs font-semibold text-[var(--text-secondary)] border-b border-[var(--border-hairline)]">
                <th className="py-2.5 px-3 w-28">Bước</th>
                <th className="py-2.5 px-3">Khung câu học thuộc + Ô điền</th>
                <th className="py-2.5 px-3 w-52">Mẹo lắp nhanh</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)] text-xs sm:text-sm">
              <tr className="bg-[var(--bg-card)]">
                <td className="py-3 px-3 align-top font-mono font-semibold text-[var(--accent)] whitespace-nowrap">
                  B1 · Trả lời
                </td>
                <td className="py-3 px-3 text-[var(--text-primary)] leading-relaxed">
                  Well, to be honest, I would say <Slot>trả lời thẳng</Slot>.
                </td>
                <td className="py-3 px-3 text-xs text-[var(--text-secondary)] align-top">
                  Hỏi gì đáp nấy (Yes/No, Who, Where, Why)
                </td>
              </tr>
              <tr className="bg-[var(--bg-card)]">
                <td className="py-3 px-3 align-top font-mono font-semibold text-[var(--accent)] whitespace-nowrap">
                  B2 · Lý do
                </td>
                <td className="py-3 px-3 text-[var(--text-primary)] leading-relaxed">
                  The main reason is that it helps me <Slot>V1</Slot> and{' '}
                  <Slot>V2</Slot>.
                </td>
                <td className="py-3 px-3 text-xs text-[var(--text-secondary)] align-top">
                  Chọn 2 động từ từ bảng Vũ khí bên dưới
                </td>
              </tr>
              <tr className="bg-[var(--bg-card)]">
                <td className="py-3 px-3 align-top font-mono font-semibold text-[var(--accent)] whitespace-nowrap">
                  B3 · Ví dụ
                </td>
                <td className="py-3 px-3 text-[var(--text-primary)] leading-relaxed">
                  For example, I often <Slot>hoạt động</Slot> with{' '}
                  <Slot>Who</Slot> at/in <Slot>Where</Slot> when{' '}
                  <Slot>When</Slot>.
                </td>
                <td className="py-3 px-3 text-xs text-[var(--text-secondary)] align-top">
                  Ghép đủ 3 chữ Wh: Ai · Ở đâu · Khi nào
                </td>
              </tr>
              <tr className="bg-[var(--bg-card)]">
                <td className="py-3 px-3 align-top font-mono font-semibold text-[var(--accent)] whitespace-nowrap">
                  B4 · Cảm xúc
                </td>
                <td className="py-3 px-3 text-[var(--text-primary)] leading-relaxed">
                  So, yeah, it makes me feel really <Slot>tính từ</Slot>.
                </td>
                <td className="py-3 px-3 text-xs text-[var(--text-secondary)] align-top">
                  Chốt bằng 1 tính từ tích cực
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Section 2: Versatile Vocabulary Table with Tabs */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[var(--accent)]" />
            2. Bảng &ldquo;Vũ khí&rdquo; từ vựng vạn năng (lắp trực tiếp)
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => navigateTo({ tab: 'grammar', itemId: 'speaking-18-words' })}
              className="h-8 px-2.5 rounded-lg text-xs font-medium border border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent)] hover:border-[var(--accent)] inline-flex items-center gap-1 cursor-pointer transition-colors"
            >
              <span>Luyện đặt câu theo chủ đề</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <div className="inline-flex bg-[var(--bg-raised)] border border-[var(--border-hairline)] p-0.5 rounded-lg gap-1">
            <button
              type="button"
              onClick={() => setVocabTab('verbs')}
              className={`h-7 px-3 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                vocabTab === 'verbs'
                  ? 'bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-hairline)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent'
              }`}
            >
              8 Động từ (lắp B2)
            </button>
            <button
              type="button"
              onClick={() => setVocabTab('adjs')}
              className={`h-7 px-3 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                vocabTab === 'adjs'
                  ? 'bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-hairline)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent'
              }`}
            >
              10 Tính từ (lắp B4 &amp; Part 2)
            </button>
          </div>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] overflow-x-auto">
          {vocabTab === 'verbs' ? (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[var(--bg-raised)] text-xs font-semibold text-[var(--text-secondary)] border-b border-[var(--border-hairline)]">
                  <th className="py-2 px-3">Động từ</th>
                  <th className="py-2 px-3">Nghĩa</th>
                  <th className="py-2 px-3">Cụm lắp sẵn sau &ldquo;helps me&rdquo;</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)] text-xs sm:text-sm">
                {P1_VERBS.map((v) => (
                  <tr key={v.word} className="bg-[var(--bg-card)]">
                    <td className="py-2 px-3 font-semibold text-[var(--text-primary)]">
                      <div className="inline-flex items-center gap-1">
                        <span>{v.word}</span>
                        <SpeakButton text={v.word} />
                      </div>
                    </td>
                    <td className="py-2 px-3 text-[var(--text-secondary)]">
                      {v.meaning}
                    </td>
                    <td className="py-2 px-3 font-mono text-xs text-[var(--text-primary)]">
                      {v.phrase}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[var(--bg-raised)] text-xs font-semibold text-[var(--text-secondary)] border-b border-[var(--border-hairline)]">
                  <th className="py-2 px-3">Tính từ</th>
                  <th className="py-2 px-3 w-36">Nhóm</th>
                  <th className="py-2 px-3">Nghĩa &amp; Lưu ý phát âm</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)] text-xs sm:text-sm">
                {P1_ADJS.map((a) => (
                  <tr key={a.word} className="bg-[var(--bg-card)]">
                    <td className="py-2 px-3 font-semibold text-[var(--text-primary)]">
                      <div className="inline-flex items-center gap-1">
                        <span>{a.word}</span>
                        <SpeakButton text={a.word} />
                      </div>
                    </td>
                    <td className="py-2 px-3">
                      <span className="ui-chip">{a.group}</span>
                    </td>
                    <td className="py-2 px-3 text-xs text-[var(--text-secondary)]">
                      {a.note}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Section 3: Worked Examples Mapped 1-to-1 to 4 Steps */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            3. Ví dụ lắp đúng 4 bước (chọn đề mẫu)
          </h3>
          <div className="flex flex-wrap items-center gap-1.5">
            {P1_EXAMPLES.map((ex) => (
              <button
                key={ex.id}
                type="button"
                onClick={() => setExampleId(ex.id)}
                className={`h-7 px-3 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                  exampleId === ex.id
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-raised)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {ex.topic}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-raised)] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-hairline)]">
            <div className="text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
              Câu hỏi: &ldquo;{curExample.question}&rdquo;
            </div>
            <div className="flex items-center gap-1.5">
              <SpeakButton text={fullSampleText} label="Nghe mẫu" />
              <CopyButton text={fullSampleText} />
            </div>
          </div>
          <div className="space-y-2">
            {curExample.rows.map((r) => (
              <div key={r.step} className="flex items-start gap-2.5 text-xs sm:text-sm">
                <span className="font-mono font-semibold text-xs px-2 py-0.5 rounded bg-[var(--bg-card)] border border-[var(--border-hairline)] text-[var(--accent)] shrink-0 mt-0.5">
                  {r.step}
                </span>
                <span className="text-[var(--text-primary)] leading-relaxed">
                  {r.en}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Section 4: Compact 2-line Traps */}
      <div className="hue-pink hue-bg-soft rounded-xl border border-[var(--border-hairline)] p-3.5 space-y-1.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold hue-text">
          <AlertCircle className="w-3.5 h-3.5" />
          2 lỗi dễ mất điểm cần tránh
        </div>
        <ul className="text-xs text-[var(--text-secondary)] space-y-1 list-disc pl-4">
          <li>
            Trả lời cụt (&ldquo;It is very good / happy&rdquo;) hoặc dịch từng chữ từ tiếng Việt khiến bị khựng.
          </li>
          <li>
            Nuốt âm cuối <code className="text-[var(--text-primary)]">/s/</code> ở{' '}
            <strong className="text-[var(--text-primary)]">useful</strong> và đọc thừa âm tiết ở{' '}
            <strong className="text-[var(--text-primary)]">comfortable</strong> (đọc 3 âm:{' '}
            <code className="text-[var(--text-primary)]">/ˈkʌmf.tə.bəl/</code>).
          </li>
        </ul>
      </div>
    </div>
  );
};

const P2_STRUCTURES = [
  {
    num: '1',
    formula: 'It is + [adj] + to V',
    example: 'It is convenient to use public transport in a city.',
  },
  {
    num: '2',
    formula: '[X] + can help + people + V',
    example: 'Reading books can help people improve their vocabulary.',
  },
  {
    num: '3',
    formula: 'By + V-ing, people can + V',
    example: 'By exercising regularly, people can stay healthy and reduce stress.',
  },
  {
    num: '4',
    formula: '[X] + allows / enables + people + to V',
    example: 'Public transport allows people to save money and avoid traffic jams.',
  },
  {
    num: '5',
    formula: 'Not only is it [adj], but it also [V]',
    example: 'Not only is it affordable, but it also helps reduce traffic congestion.',
  },
];

const P2_SAMPLE_ROWS = [
  {
    part: 'Mở bài',
    text: 'Well, among the three options, I would say public transport is the best choice.',
  },
  {
    part: 'Chọn · Ý 1',
    text: 'One major benefit is that it is affordable and environmentally friendly. It helps people save money on daily travel.',
  },
  {
    part: 'Chọn · Ý 2',
    text: 'Not only is it practical, but it also helps reduce traffic congestion in cities.',
  },
  {
    part: 'Loại B (Ô tô)',
    text: 'On the other hand, I wouldn’t choose a private car because it is too expensive.',
  },
  {
    part: 'Loại C (Xe máy)',
    text: 'Similarly, riding a motorbike is less comfortable in bad weather.',
  },
  {
    part: 'Kết bài',
    text: 'Therefore, public transport is the most suitable decision.',
  },
];

const Part2Guide: React.FC = () => {
  const fullP2Sample = P2_SAMPLE_ROWS.map((r) => r.text).join(' ');

  return (
    <div className="space-y-6">
      {/* Section 1: 1-Minute Prep Map */}
      <div className="space-y-2.5">
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">
          1. Sơ đồ 1 phút ghi nháp nhanh (không viết cả câu)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] p-3 space-y-1">
            <div className="text-xs font-semibold text-[var(--accent)]">
              Cột 1 · CHỌN phương án A
            </div>
            <div className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Viết <strong className="text-[var(--text-primary)]">2 lợi ích</strong> +{' '}
              <strong className="text-[var(--text-primary)]">kết quả</strong> (rẻ, tiện, tiết kiệm thời gian).
            </div>
          </div>
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-raised)] p-3 space-y-1">
            <div className="text-xs font-semibold text-[var(--text-primary)]">
              Cột 2 · LOẠI phương án B
            </div>
            <div className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Ghi <strong className="text-[var(--text-primary)]">1 nhược điểm</strong> rõ nhất (đắt tiền, mất thời gian).
            </div>
          </div>
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-raised)] p-3 space-y-1">
            <div className="text-xs font-semibold text-[var(--text-primary)]">
              Cột 3 · LOẠI phương án C
            </div>
            <div className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Ghi <strong className="text-[var(--text-primary)]">1 nhược điểm</strong> khác (bất tiện, không hợp đối tượng).
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: 6-Sentence Speaking Frame Table */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            2. Bảng khung nói 6 câu chuẩn (lắp mọi đề Part 2)
          </h3>
          <CopyButton
            text={[
              'Among the three options, I would say [Option A] is the best choice.',
              'One major benefit of [Option A] is that it is [tính từ]. It helps people [V...].',
              'Another advantage is that it allows people to [V...]. Not only is it [tính từ], but it also [V...].',
              'On the other hand, I wouldn’t choose [Option B] because [nhược điểm B].',
              'Similarly, [Option C] is less practical because [nhược điểm C].',
              'Therefore, [Option A] is the most suitable option.',
            ].join('\n')}
          />
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[var(--bg-raised)] text-xs font-semibold text-[var(--text-secondary)] border-b border-[var(--border-hairline)]">
                <th className="py-2.5 px-3 w-28">Phần</th>
                <th className="py-2.5 px-3">Khung câu + Ô điền</th>
                <th className="py-2.5 px-3 w-20 text-right">Nhịp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)] text-xs sm:text-sm">
              <tr className="bg-[var(--bg-card)]">
                <td className="py-2.5 px-3 font-semibold text-[var(--accent)]">Mở bài</td>
                <td className="py-2.5 px-3 text-[var(--text-primary)]">
                  Among the three options, I would say <Slot>Option A</Slot> is the best choice.
                </td>
                <td className="py-2.5 px-3 text-right font-mono text-xs text-[var(--text-muted)]">~10s</td>
              </tr>
              <tr className="bg-[var(--bg-card)]">
                <td className="py-2.5 px-3 font-semibold text-[var(--accent)]">Chọn · Ý 1</td>
                <td className="py-2.5 px-3 text-[var(--text-primary)]">
                  One major benefit of <Slot>Option A</Slot> is that it is{' '}
                  <Slot>tính từ</Slot>. It helps people <Slot>kết quả</Slot>.
                </td>
                <td className="py-2.5 px-3 text-right font-mono text-xs text-[var(--text-muted)]">~30s</td>
              </tr>
              <tr className="bg-[var(--bg-card)]">
                <td className="py-2.5 px-3 font-semibold text-[var(--accent)]">Chọn · Ý 2</td>
                <td className="py-2.5 px-3 text-[var(--text-primary)]">
                  Another advantage is that it allows people to <Slot>V...</Slot>. Not only is it{' '}
                  <Slot>tính từ</Slot>, but it also <Slot>V...</Slot>.
                </td>
                <td className="py-2.5 px-3 text-right font-mono text-xs text-[var(--text-muted)]">~35s</td>
              </tr>
              <tr className="bg-[var(--bg-card)]">
                <td className="py-2.5 px-3 font-semibold text-[var(--text-secondary)]">Loại B</td>
                <td className="py-2.5 px-3 text-[var(--text-primary)]">
                  On the other hand, I wouldn’t choose <Slot>Option B</Slot> because{' '}
                  <Slot>nhược điểm</Slot>.
                </td>
                <td className="py-2.5 px-3 text-right font-mono text-xs text-[var(--text-muted)]">~20s</td>
              </tr>
              <tr className="bg-[var(--bg-card)]">
                <td className="py-2.5 px-3 font-semibold text-[var(--text-secondary)]">Loại C</td>
                <td className="py-2.5 px-3 text-[var(--text-primary)]">
                  Similarly, <Slot>Option C</Slot> is less practical because{' '}
                  <Slot>nhược điểm</Slot>.
                </td>
                <td className="py-2.5 px-3 text-right font-mono text-xs text-[var(--text-muted)]">~20s</td>
              </tr>
              <tr className="bg-[var(--bg-card)]">
                <td className="py-2.5 px-3 font-semibold text-[var(--positive)]">Kết bài</td>
                <td className="py-2.5 px-3 text-[var(--text-primary)]">
                  Therefore, <Slot>Option A</Slot> is the most suitable option.
                </td>
                <td className="py-2.5 px-3 text-right font-mono text-xs text-[var(--text-muted)]">~10s</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Section 3: 5 Band-Boosting Structures Table */}
      <div className="space-y-2.5">
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">
          3. Bảng 5 cấu trúc nâng điểm B2 dễ lắp
        </h3>
        <div className="rounded-xl border border-[var(--border-hairline)] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[var(--bg-raised)] text-xs font-semibold text-[var(--text-secondary)] border-b border-[var(--border-hairline)]">
                <th className="py-2 px-3 w-10">#</th>
                <th className="py-2 px-3">Cấu trúc</th>
                <th className="py-2 px-3">Ví dụ áp dụng</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)] text-xs sm:text-sm">
              {P2_STRUCTURES.map((s) => (
                <tr key={s.num} className="bg-[var(--bg-card)]">
                  <td className="py-2.5 px-3 font-mono font-semibold text-[var(--accent)] align-top">
                    {s.num}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-xs text-[var(--text-primary)] font-medium align-top">
                    {s.formula}
                  </td>
                  <td className="py-2.5 px-3 text-xs text-[var(--text-secondary)]">
                    <div className="flex items-center justify-between gap-2">
                      <span>{s.example}</span>
                      <SpeakButton text={s.example} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Section 4: Worked Example */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-raised)] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-hairline)]">
          <div className="text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
            4. Bài mẫu: Chọn phương tiện đi làm (Xe buýt công cộng / Ô tô riêng / Xe máy)
          </div>
          <div className="flex items-center gap-1.5">
            <SpeakButton text={fullP2Sample} label="Nghe mẫu" />
            <CopyButton text={fullP2Sample} />
          </div>
        </div>
        <div className="space-y-2">
          {P2_SAMPLE_ROWS.map((row) => (
            <div key={row.part} className="flex items-start gap-2.5 text-xs sm:text-sm">
              <span className="font-mono text-xs px-2 py-0.5 rounded bg-[var(--bg-card)] border border-[var(--border-hairline)] text-[var(--text-secondary)] w-24 text-center shrink-0 mt-0.5">
                {row.part}
              </span>
              <span className="text-[var(--text-primary)] leading-relaxed">
                {row.text}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

interface P3TopicExample {
  id: 'reading' | 'traveling' | 'exercise';
  label: string;
  topicTitle: string;
  centerVi: string;
  centerEn: string;
  branches: [string, string, string, string];
  body: {
    p1: string;
    p1Reason: string;
    p2: string;
    p2Example: string;
    p3: string;
    p3Adj: string;
    p4: string;
    p4NotOnly: string;
    p4ButAlso: string;
  };
  conclusion: {
    subject: string;
    action: string;
  };
  followUps: { q: string; a: string }[];
}

const P3_TOPICS: P3TopicExample[] = [
  {
    id: 'reading',
    label: 'Reading books (Mẫu chuẩn)',
    topicTitle: 'reading books brings many benefits to our life',
    centerVi: 'Đọc sách',
    centerEn: 'Reading books',
    branches: [
      'Gain knowledge',
      'Improve memory',
      'Reduce stress',
      'Your own ideas (Giảm stress / Relax)',
    ],
    body: {
      p1: 'reading books helps us gain knowledge',
      p1Reason: 'learn new things about the world',
      p2: 'improves our memory',
      p2Example: 'remember information and new words much better',
      p3: 'it reduces stress after a busy day',
      p3Adj: 'useful',
      p4: 'reading is a great way to build good daily habits',
      p4NotOnly: 'helps us relax at home',
      p4ButAlso: 'brings many health benefits',
    },
    conclusion: {
      subject: 'reading books',
      action: 'spend at least 15 minutes reading every day',
    },
    followUps: [
      {
        q: 'Do you like reading books? Why?',
        a: 'Well, to be honest, I really enjoy reading books because it helps me relax and learn many useful things.',
      },
      {
        q: 'What kind of books are popular in your country?',
        a: 'In my country, people usually prefer novels, self-help books, and comic books because it is interesting, cheap, and easy to read.',
      },
      {
        q: 'Do you think teenagers should read more?',
        a: 'I think the main reason is reading improves their knowledge and focus. Besides, it helps us reduce screen time and develop imagination.',
      },
    ],
  },
  {
    id: 'traveling',
    label: 'Traveling',
    topicTitle: 'traveling is an essential experience for everyone',
    centerVi: 'Du lịch',
    centerEn: 'Traveling',
    branches: [
      'Broadens our mind',
      'Widens our network',
      'Sharpens our skills',
      'Your own ideas (Relax / Memories)',
    ],
    body: {
      p1: 'traveling broadens our mind',
      p1Reason: 'explore new cultures and local food',
      p2: 'widens our social network',
      p2Example: 'make new friends from different places',
      p3: 'it sharpens our communication skills',
      p3Adj: 'important',
      p4: 'traveling helps us recharge our energy',
      p4NotOnly: 'helps us relax away from work',
      p4ButAlso: 'brings many valuable memories',
    },
    conclusion: {
      subject: 'traveling',
      action: 'take a short trip with family or friends when possible',
    },
    followUps: [
      {
        q: 'Do you like going away with your family? Why?',
        a: 'Well, to be honest, I really enjoy traveling with my family because we can spend quality time together and feel comfortable.',
      },
      {
        q: 'What sort of holiday do people in your country prefer?',
        a: 'In my country, people usually prefer beach holidays or mountain trips because it is natural, affordable, and fun.',
      },
      {
        q: 'Why do young people choose different destinations from older people?',
        a: 'I think the main reason is young people love adventure and new experiences. Besides, it helps us reduce stress after studying.',
      },
    ],
  },
  {
    id: 'exercise',
    label: 'Doing exercise',
    topicTitle: 'doing regular exercise is good for our health',
    centerVi: 'Tập thể dục',
    centerEn: 'Doing exercise',
    branches: [
      'Stay fit',
      'Improve sleep',
      'Reduce stress',
      'Your own ideas (Feel energetic)',
    ],
    body: {
      p1: 'doing exercise helps us stay fit',
      p1Reason: 'keep our body strong and healthy',
      p2: 'improves our sleep quality',
      p2Example: 'fall asleep faster and deeper at night',
      p3: 'it reduces daily stress',
      p3Adj: 'useful',
      p4: 'exercising makes us feel more energetic',
      p4NotOnly: 'helps us relax after studying',
      p4ButAlso: 'brings many long-term health benefits',
    },
    conclusion: {
      subject: 'doing exercise',
      action: 'spend 30 minutes playing sports or walking every day',
    },
    followUps: [
      {
        q: 'Do you like doing morning exercise? Why?',
        a: 'Well, to be honest, I really enjoy doing morning exercise because it makes me feel energetic and fresh all day.',
      },
      {
        q: 'What sports are popular in your country?',
        a: 'In my country, people usually prefer jogging, badminton, and football because it is convenient, affordable, and fun.',
      },
      {
        q: 'Do you think students should exercise more at school?',
        a: 'I think the main reason is students sit in class for many hours. Besides, it helps us improve concentration and stay healthy.',
      },
    ],
  },
];

const Part3Guide: React.FC = () => {
  const [topicId, setTopicId] = useState<P3TopicExample['id']>('reading');
  const cur = P3_TOPICS.find((t) => t.id === topicId) ?? P3_TOPICS[0];

  const fullPresentationText = [
    `Today, I would like to talk about the topic ${cur.topicTitle}.`,
    `Firstly, ${cur.body.p1}. Because it helps us ${cur.body.p1Reason}.`,
    `Secondly, it ${cur.body.p2}. For example, we can ${cur.body.p2Example}.`,
    `Thirdly, ${cur.body.p3}, which is very ${cur.body.p3Adj} for us.`,
    `Finally, ${cur.body.p4}. It not only ${cur.body.p4NotOnly} but also ${cur.body.p4ButAlso}.`,
    `To sum up, ${cur.conclusion.subject} brings many benefits, so everyone should ${cur.conclusion.action}.`,
    'Now, I will answer the follow-up questions:',
    ...cur.followUps.map((item, i) => `${i + 1}. ${item.a}`),
  ].join('\n');

  const templateCopyText = [
    'Intro: Today, I would like to talk about the topic [chép lại đề bài].',
    'Body:',
    '- Firstly, [Ý 1]. Because it helps us [giải thích / lợi ích: learn new things].',
    '- Secondly, it [Ý 2]. For example, we can [ví dụ ngắn: remember things].',
    '- Thirdly, [Ý 3], which is very [important / useful] for us.',
    '- Finally, [Ý của bạn]. It not only [helps us relax] but also [brings many health benefits].',
    'Conclusion: To sum up, [chủ đề] brings many benefits, so everyone should [làm việc này].',
    'Follow-up: Now, I will answer the follow-up questions:',
    '1. Well, to be honest, I really enjoy [V-ing] because [lý do].',
    '2. In my country, people usually prefer [N / V-ing] because it is [tự nhiên / rẻ / vui].',
    '3. I think the main reason is [S + V]. Besides, it helps us [lợi ích].',
  ].join('\n');

  return (
    <div className="space-y-6">
      {/* Section 1: Complete Easy-to-Memorize Template Table */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            1. Template đầy đủ dễ nhớ – dễ nói (Intro · Body 4 ý · Conclusion · Follow-up)
          </h3>
          <CopyButton text={templateCopyText} />
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[var(--bg-raised)] text-xs font-semibold text-[var(--text-secondary)] border-b border-[var(--border-hairline)]">
                <th className="py-2.5 px-3 w-28">Phần</th>
                <th className="py-2.5 px-3">Khung học thuộc + Ô điền</th>
                <th className="py-2.5 px-3 w-48">Mẹo lắp nhanh</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)] text-xs sm:text-sm">
              <tr className="bg-[var(--bg-card)]">
                <td className="py-2.5 px-3 font-semibold text-[var(--accent)] whitespace-nowrap align-top">
                  Intro
                </td>
                <td className="py-2.5 px-3 text-[var(--text-primary)] leading-relaxed">
                  Today, I would like to talk about the topic <Slot>chép lại đề bài</Slot>.
                </td>
                <td className="py-2.5 px-3 text-xs text-[var(--text-secondary)] align-top">
                  Đọc nguyên câu chủ đề trên đề
                </td>
              </tr>
              <tr className="bg-[var(--bg-card)]">
                <td className="py-2.5 px-3 font-semibold text-[var(--accent)] whitespace-nowrap align-top">
                  Body · Ý 1
                </td>
                <td className="py-2.5 px-3 text-[var(--text-primary)] leading-relaxed">
                  Firstly, <Slot>Ý 1</Slot>. Because it helps us{' '}
                  <Slot>giải thích / lợi ích: learn new things</Slot>.
                </td>
                <td className="py-2.5 px-3 text-xs text-[var(--text-secondary)] align-top">
                  Nêu nhánh 1 + lý do ngắn
                </td>
              </tr>
              <tr className="bg-[var(--bg-card)]">
                <td className="py-2.5 px-3 font-semibold text-[var(--accent)] whitespace-nowrap align-top">
                  Body · Ý 2
                </td>
                <td className="py-2.5 px-3 text-[var(--text-primary)] leading-relaxed">
                  Secondly, it <Slot>Ý 2</Slot>. For example, we can{' '}
                  <Slot>ví dụ ngắn: remember things</Slot>.
                </td>
                <td className="py-2.5 px-3 text-xs text-[var(--text-secondary)] align-top">
                  Nêu nhánh 2 + 1 ví dụ cụ thể
                </td>
              </tr>
              <tr className="bg-[var(--bg-card)]">
                <td className="py-2.5 px-3 font-semibold text-[var(--accent)] whitespace-nowrap align-top">
                  Body · Ý 3
                </td>
                <td className="py-2.5 px-3 text-[var(--text-primary)] leading-relaxed">
                  Thirdly, <Slot>Ý 3</Slot>, which is very{' '}
                  <Slot>important / useful</Slot> for us.
                </td>
                <td className="py-2.5 px-3 text-xs text-[var(--text-secondary)] align-top">
                  Cộng điểm ngữ pháp &ldquo;, which is...&rdquo;
                </td>
              </tr>
              <tr className="bg-[var(--bg-card)]">
                <td className="py-2.5 px-3 font-semibold text-[var(--positive)] whitespace-nowrap align-top">
                  Body · Ý 4
                </td>
                <td className="py-2.5 px-3 text-[var(--text-primary)] leading-relaxed">
                  Finally, <Slot>Ý của bạn</Slot>. It not only{' '}
                  <Slot>helps us relax</Slot> but also{' '}
                  <Slot>brings many health benefits</Slot>.
                </td>
                <td className="py-2.5 px-3 text-xs text-[var(--text-secondary)] align-top">
                  Chốt nhánh <em>Your own ideas</em> bằng <em>not only... but also</em>
                </td>
              </tr>
              <tr className="bg-[var(--bg-card)]">
                <td className="py-2.5 px-3 font-semibold text-[var(--positive)] whitespace-nowrap align-top">
                  Conclusion
                </td>
                <td className="py-2.5 px-3 text-[var(--text-primary)] leading-relaxed">
                  To sum up, <Slot>chủ đề</Slot> brings many benefits, so everyone should{' '}
                  <Slot>làm việc này</Slot>.
                </td>
                <td className="py-2.5 px-3 text-xs text-[var(--text-secondary)] align-top">
                  Tóm gọn lợi ích + lời khuyên chung
                </td>
              </tr>
              <tr className="bg-[var(--bg-card)]">
                <td className="py-2.5 px-3 font-semibold text-[var(--text-secondary)] whitespace-nowrap align-top">
                  Follow-up
                </td>
                <td className="py-2.5 px-3 text-[var(--text-primary)] leading-relaxed">
                  Now, I will answer the follow-up questions: <Slot>Câu 1 → 2 → 3</Slot>
                </td>
                <td className="py-2.5 px-3 text-xs text-[var(--text-secondary)] align-top">
                  Đọc câu dẫn rồi trả lời 3 câu hỏi phụ
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Section 2: Interactive Branching Mind-Map + Complete Matched Speech */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            2. Đề mẫu &amp; Bài nói lắp chuẩn 1–1 (đủ 4 nhánh + 3 câu Follow-up)
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {P3_TOPICS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTopicId(t.id)}
                className={`h-7 px-3 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                  topicId === t.id
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-3.5">
          {/* Left: Horizontal Branching Mind-Map & Follow-up Questions */}
          <div className="xl:col-span-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-raised)] p-4 space-y-3.5">
            {/* Mind-map Box */}
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] p-3">
              <div className="flex items-center gap-2.5">
                <div className="w-28 shrink-0 px-2.5 py-3 rounded-lg bg-[var(--accent)] text-[var(--accent-text)] text-center">
                  <div className="text-xs font-semibold">{cur.centerVi}</div>
                  <div className="text-[11px] opacity-90">({cur.centerEn})</div>
                </div>
                <div className="flex-1 space-y-1.5">
                  {cur.branches.map((branch, idx) => {
                    const isOwn = idx === 3;
                    return (
                      <div
                        key={idx}
                        className={`px-2.5 py-1.5 rounded-md text-xs font-medium border ${
                          isOwn
                            ? 'bg-[var(--bg-raised)] border-[var(--border-strong)] text-[var(--text-primary)] italic'
                            : 'bg-[var(--accent-soft)] border-[var(--accent)]/30 text-[var(--text-primary)]'
                        }`}
                      >
                        <span className="font-mono text-[10px] text-[var(--accent)] mr-1.5">
                          {idx + 1}.
                        </span>
                        {branch}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 3 Follow-up Questions */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                Follow-up Questions
              </div>
              <ol className="space-y-1.5 text-xs text-[var(--text-primary)]">
                {cur.followUps.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="font-mono text-[var(--accent)] shrink-0">
                      {idx + 1}.
                    </span>
                    <span className="leading-snug">{item.q}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Right: Complete Matched Speech */}
          <div className="xl:col-span-7 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-raised)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-hairline)]">
              <span className="text-xs font-semibold text-[var(--text-primary)]">
                Bài nói mẫu lắp đúng Template
              </span>
              <div className="flex items-center gap-1.5">
                <SpeakButton text={fullPresentationText} label="Nghe cả bài" />
                <CopyButton text={fullPresentationText} />
              </div>
            </div>

            <div className="space-y-2.5 text-xs sm:text-sm leading-relaxed text-[var(--text-primary)]">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--accent)] mr-1.5">
                  Intro:
                </span>
                Today, I would like to talk about the topic{' '}
                <span className="px-1 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)] font-medium">
                  {cur.topicTitle}
                </span>
                .
              </div>

              <div className="space-y-1">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--accent)]">
                  Body:
                </div>
                <p>
                  • Firstly,{' '}
                  <span className="px-1 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)] font-medium">
                    {cur.body.p1}
                  </span>
                  . Because it helps us{' '}
                  <span className="px-1 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)] font-medium">
                    {cur.body.p1Reason}
                  </span>
                  .
                </p>
                <p>
                  • Secondly, it{' '}
                  <span className="px-1 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)] font-medium">
                    {cur.body.p2}
                  </span>
                  . For example, we can{' '}
                  <span className="px-1 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)] font-medium">
                    {cur.body.p2Example}
                  </span>
                  .
                </p>
                <p>
                  • Thirdly,{' '}
                  <span className="px-1 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)] font-medium">
                    {cur.body.p3}
                  </span>
                  , which is very{' '}
                  <span className="px-1 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)] font-medium">
                    {cur.body.p3Adj}
                  </span>{' '}
                  for us.
                </p>
                <p>
                  • Finally,{' '}
                  <span className="px-1 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)] font-medium">
                    {cur.body.p4}
                  </span>
                  . It not only{' '}
                  <span className="px-1 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)] font-medium">
                    {cur.body.p4NotOnly}
                  </span>{' '}
                  but also{' '}
                  <span className="px-1 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)] font-medium">
                    {cur.body.p4ButAlso}
                  </span>
                  .
                </p>
              </div>

              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--positive)] mr-1.5">
                  Conclusion:
                </span>
                To sum up,{' '}
                <span className="px-1 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)] font-medium">
                  {cur.conclusion.subject}
                </span>{' '}
                brings many benefits, so everyone should{' '}
                <span className="px-1 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)] font-medium">
                  {cur.conclusion.action}
                </span>
                .
              </div>

              <div className="pt-2 border-t border-[var(--border-hairline)] space-y-1.5">
                <p className="font-medium text-[var(--text-secondary)]">
                  Now, I will answer the follow-up questions:
                </p>
                {cur.followUps.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-start justify-between gap-2 bg-[var(--bg-card)] rounded-lg px-2.5 py-2 border border-[var(--border-hairline)]"
                  >
                    <p className="text-xs sm:text-sm text-[var(--text-primary)]">
                      <span className="font-mono text-[var(--accent)] mr-1.5">
                        {idx + 1}.
                      </span>
                      {item.a}
                    </p>
                    <SpeakButton text={item.a} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Section 3: Quick Follow-up Formula Table (Matching Slide) */}
      <div className="space-y-2.5">
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">
          3. Bảng khung trả lời nhanh 3 câu Follow-up
        </h3>
        <div className="rounded-xl border border-[var(--border-hairline)] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[var(--bg-raised)] text-xs font-semibold text-[var(--text-secondary)] border-b border-[var(--border-hairline)]">
                <th className="py-2 px-3 w-52">Dạng câu hỏi</th>
                <th className="py-2 px-3">Khung trả lời dễ nhớ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)] text-xs">
              <tr className="bg-[var(--bg-card)]">
                <td className="py-2.5 px-3 font-semibold text-[var(--accent)]">
                  1. Sở thích (Do you like...?)
                </td>
                <td className="py-2.5 px-3 text-[var(--text-primary)]">
                  Well, to be honest, I really enjoy <Slot>V-ing</Slot> because{' '}
                  <Slot>lý do</Slot>.
                </td>
              </tr>
              <tr className="bg-[var(--bg-card)]">
                <td className="py-2.5 px-3 font-semibold text-[var(--accent)]">
                  2. Phổ biến (What kind of...?)
                </td>
                <td className="py-2.5 px-3 text-[var(--text-primary)]">
                  In my country, people usually prefer <Slot>N / V-ing</Slot> because it is{' '}
                  <Slot>tự nhiên / rẻ / vui</Slot>.
                </td>
              </tr>
              <tr className="bg-[var(--bg-card)]">
                <td className="py-2.5 px-3 font-semibold text-[var(--accent)]">
                  3. Ý kiến / Lý do (Do you think...?)
                </td>
                <td className="py-2.5 px-3 text-[var(--text-primary)]">
                  I think the main reason is <Slot>S + V</Slot>. Besides, it helps us{' '}
                  <Slot>lợi ích</Slot>.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const SpeakingTemplateGuide: React.FC<SpeakingTemplateGuideProps> = ({
  guideId,
}) => {
  if (guideId === 'speaking-part2') return <Part2Guide />;
  if (guideId === 'speaking-part3') return <Part3Guide />;
  return <Part1Guide />;
};
