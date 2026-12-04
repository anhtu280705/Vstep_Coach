import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  FileText,
  Mail,
  Sparkles,
} from 'lucide-react';

interface Task1TemplateGuideProps {
  initialTone: 'informal' | 'formal';
}

const Slot: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="inline-block px-1.5 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)] font-medium mx-0.5">
    [{children}]
  </span>
);

const CopyButton: React.FC<{ text: string; label?: string }> = ({
  text,
  label = 'Chép mẫu',
}) => {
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
          <span>{label}</span>
        </>
      )}
    </button>
  );
};

const INFORMAL_PLAIN_TEXT = [
  'Dear [Tên bạn],',
  '',
  "How are you doing? I hope you and your family are all well. I'm really sorry I haven't written to you for a long time because I've been quite busy with my studies and work. I was so happy to receive your email, and I'm writing to tell you about [chủ đề chính của đề bài].",
  '',
  'First of all, [trả lời câu hỏi / ý 1 của đề bài — viết 1–2 câu].',
  'Secondly, [trả lời câu hỏi / ý 2 của đề bài — viết 1–2 câu].',
  'Finally, [trả lời câu hỏi / ý 3 của đề bài — viết 1–2 câu]. Honestly, I think it is really [tính từ: great / interesting / useful] because [1 lý do ngắn].',
  '',
  "That's all for now. Please say hello to your family for me. Write back to me soon and tell me your news!",
  '',
  'Best wishes,',
  '[Tên của bạn]',
].join('\n');

const FORMAL_PLAIN_TEXT = [
  'Dear [Tên người nhận / Sir or Madam],',
  '',
  'Thank you very much for your email. I hope this email finds you well. I am writing this email to [chọn 1 mục đích phù hợp: provide you with the information you requested / ask for some information about... / complain about... / apologize for...].',
  '',
  'Firstly, regarding [từ khóa của ý 1], [trả lời ý 1 của đề bài — viết 1–2 câu].',
  'Secondly, [trả lời ý 2 của đề bài — viết 1–2 câu].',
  'Finally, [trả lời ý 3 của đề bài — viết 1–2 câu].',
  '',
  'I hope this information is helpful to you. Please let me know if you need any further information or assistance. I look forward to hearing from you soon.',
  '',
  'Best regards,',
  '[Tên của bạn]',
].join('\n');

interface BodyPlugRow {
  id: string;
  title: string;
  cue: string;
  copyText: string;
  renderSentences: () => React.ReactNode;
}

const BODY_PLUG_ROWS: BodyPlugRow[] = [
  {
    id: 'info',
    title: 'Cung cấp thông tin / Kể lại',
    cue: 'When, Where, What...',
    copyText:
      'Last month / Next week, I [động từ]... It is located in [địa điểm] and it costs about [giá tiền].',
    renderSentences: () => (
      <div className="space-y-1">
        <p>
          • <strong>Last month / Next week</strong>, I <Slot>động từ</Slot>...
        </p>
        <p>
          • <strong>It is located in</strong> <Slot>địa điểm</Slot> and{' '}
          <strong>it costs about</strong> <Slot>giá tiền</Slot>.
        </p>
      </div>
    ),
  },
  {
    id: 'suggest',
    title: 'Đưa ra lời khuyên / Gợi ý',
    cue: 'Suggest / Recommend',
    copyText:
      "I think you should [V nguyên thể] because it is very [tính từ].\nWhy don't we [V nguyên thể]?",
    renderSentences: () => (
      <div className="space-y-1">
        <p>
          • <strong>I think you should</strong> <Slot>V nguyên thể</Slot> because it is
          very <Slot>tính từ</Slot>.
        </p>
        <p>
          • <strong>Why don&apos;t we</strong> <Slot>V nguyên thể</Slot>?{' '}
          <span className="text-xs text-[var(--text-muted)]">(dùng cho thư bạn bè)</span>
        </p>
      </div>
    ),
  },
  {
    id: 'ask',
    title: 'Đặt câu hỏi',
    cue: 'Ask for info',
    copyText:
      'Could you please tell me [thông tin cần hỏi]?\nI would also like to know if [S + V].',
    renderSentences: () => (
      <div className="space-y-1">
        <p>
          • <strong>Could you please tell me</strong> <Slot>thông tin cần hỏi</Slot>?
        </p>
        <p>
          • <strong>I would also like to know if</strong> <Slot>S + V</Slot>.
        </p>
      </div>
    ),
  },
  {
    id: 'apologize',
    title: 'Xin lỗi',
    cue: 'Apologize',
    copyText:
      'I am really sorry for [V-ing / danh từ]. I promise it will not happen again.',
    renderSentences: () => (
      <p>
        • <strong>I am really sorry for</strong> <Slot>V-ing / danh từ</Slot>.{' '}
        <strong>I promise it will not happen again.</strong>
      </p>
    ),
  },
  {
    id: 'complain',
    title: 'Phàn nàn',
    cue: 'Complain',
    copyText:
      'I am not satisfied with [vấn đề] because [lý do]. I hope you can solve this problem as soon as possible.',
    renderSentences: () => (
      <p>
        • <strong>I am not satisfied with</strong> <Slot>vấn đề</Slot> because{' '}
        <Slot>lý do</Slot>.{' '}
        <strong>I hope you can solve this problem as soon as possible.</strong>
      </p>
    ),
  },
];

export const Task1TemplateGuide: React.FC<Task1TemplateGuideProps> = ({
  initialTone,
}) => {
  const [tone, setTone] = useState<'informal' | 'formal'>(initialTone);

  useEffect(() => {
    setTone(initialTone);
  }, [initialTone]);

  return (
    <div className="space-y-6">
      {/* Top Summary Strip */}
      <div className="rounded-xl border border-[var(--accent)]/30 bg-[var(--accent-soft)] px-4 py-3 text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
        <span className="font-semibold text-[var(--accent)]">
          Khung sườn &ldquo;Bất bại&rdquo; (~80–90 từ sẵn):
        </span>{' '}
        Điền thêm 3 ý ngắn trả lời đề bài là chắc chắn vượt mốc{' '}
        <span className="font-mono font-semibold">120 từ</span> (đạt{' '}
        <span className="font-mono font-semibold">130–160 từ</span>). Nhớ giữ đúng{' '}
        <strong>văn phong (Tone)</strong>: thư bạn bè được viết tắt; thư trang trọng tuyệt đối{' '}
        <strong>KHÔNG viết tắt</strong>.
      </div>

      {/* Section 1: Informal & Formal Letter Skeletons */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
            <Mail className="w-4 h-4 text-[var(--accent)]" />
            1. Khung mẫu chuẩn theo Văn phong (Tone)
          </h3>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex bg-[var(--bg-raised)] border border-[var(--border-hairline)] p-0.5 rounded-lg gap-1">
              <button
                type="button"
                onClick={() => setTone('informal')}
                className={`h-7 px-3 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                  tone === 'informal'
                    ? 'bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-hairline)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent'
                }`}
              >
                1. Thư Thân Mật
              </button>
              <button
                type="button"
                onClick={() => setTone('formal')}
                className={`h-7 px-3 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                  tone === 'formal'
                    ? 'bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-hairline)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent'
                }`}
              >
                2. Thư Trang Trọng
              </button>
            </div>

            <CopyButton
              text={tone === 'informal' ? INFORMAL_PLAIN_TEXT : FORMAL_PLAIN_TEXT}
            />
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-raised)] p-4 sm:p-5 space-y-3">
          {tone === 'informal' ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-hairline)]">
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  Mẫu Thư Thân Mật (Gửi bạn bè, người thân)
                </span>
                <span className="ui-chip hue-green">
                  your friend · pen pal · cousin · Được viết tắt (I&apos;m, It&apos;s, don&apos;t)
                </span>
              </div>

              <div className="space-y-2.5 text-xs sm:text-sm leading-relaxed text-[var(--text-primary)] bg-[var(--bg-card)] rounded-xl p-4 border border-[var(--border-hairline)]">
                <p>
                  <strong>Dear</strong> <Slot>Tên bạn</Slot>,
                </p>
                <p>
                  <strong>
                    How are you doing? I hope you and your family are all well. I&apos;m really sorry I haven&apos;t written to you for a long time because I&apos;ve been quite busy with my studies and work. I was so happy to receive your email, and I&apos;m writing to tell you about
                  </strong>{' '}
                  <Slot>chủ đề chính của đề bài</Slot>.
                </p>
                <div className="space-y-1.5 pl-2.5 border-l-2 border-[var(--accent)]/40">
                  <p>
                    <strong>First of all,</strong>{' '}
                    <Slot>trả lời câu hỏi / ý 1 của đề bài — viết 1–2 câu</Slot>.
                  </p>
                  <p>
                    <strong>Secondly,</strong>{' '}
                    <Slot>trả lời câu hỏi / ý 2 của đề bài — viết 1–2 câu</Slot>.
                  </p>
                  <p>
                    <strong>Finally,</strong>{' '}
                    <Slot>trả lời câu hỏi / ý 3 của đề bài — viết 1–2 câu</Slot>.{' '}
                    <strong>Honestly, I think it is really</strong>{' '}
                    <Slot>tính từ: great / interesting / useful</Slot>{' '}
                    <strong>because</strong> <Slot>1 lý do ngắn</Slot>.
                  </p>
                </div>
                <p>
                  <strong>
                    That&apos;s all for now. Please say hello to your family for me. Write back to me soon and tell me your news!
                  </strong>
                </p>
                <div>
                  <p>
                    <strong>Best wishes,</strong>
                  </p>
                  <p>
                    <Slot>Tên của bạn</Slot>
                  </p>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-hairline)]">
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  Mẫu Thư Trang Trọng (Gửi công ty, thầy cô, khách sạn, quản lý)
                </span>
                <span className="ui-chip hue-amber">
                  manager · staff · teacher · hotel · KHÔNG viết tắt (I am, do not)
                </span>
              </div>

              <div className="space-y-2.5 text-xs sm:text-sm leading-relaxed text-[var(--text-primary)] bg-[var(--bg-card)] rounded-xl p-4 border border-[var(--border-hairline)]">
                <p>
                  <strong>Dear</strong> <Slot>Tên người nhận / Sir or Madam</Slot>,
                </p>
                <p>
                  <strong>
                    Thank you very much for your email. I hope this email finds you well. I am writing this email to
                  </strong>{' '}
                  <Slot>
                    chọn 1 mục đích: provide you with the information you requested / ask for some information about... / complain about... / apologize for...
                  </Slot>
                  .
                </p>
                <div className="space-y-1.5 pl-2.5 border-l-2 border-[var(--accent)]/40">
                  <p>
                    <strong>Firstly, regarding</strong> <Slot>từ khóa của ý 1</Slot>,{' '}
                    <Slot>trả lời ý 1 của đề bài — viết 1–2 câu</Slot>.
                  </p>
                  <p>
                    <strong>Secondly,</strong>{' '}
                    <Slot>trả lời ý 2 của đề bài — viết 1–2 câu</Slot>.
                  </p>
                  <p>
                    <strong>Finally,</strong>{' '}
                    <Slot>trả lời ý 3 của đề bài — viết 1–2 câu</Slot>.
                  </p>
                </div>
                <p>
                  <strong>
                    I hope this information is helpful to you. Please let me know if you need any further information or assistance. I look forward to hearing from you soon.
                  </strong>
                </p>
                <div>
                  <p>
                    <strong>Best regards,</strong>
                  </p>
                  <p>
                    <Slot>Tên của bạn</Slot>
                  </p>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Section 2: 5-Row Plug-in Body Table */}
      <div className="space-y-2.5">
        <h3 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-[var(--accent)]" />
          2. Bộ câu &ldquo;lắp ghép&rdquo; cho Thân bài (lắp vào Firstly / Secondly / Finally)
        </h3>
        <div className="rounded-xl border border-[var(--border-hairline)] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[var(--bg-raised)] text-xs font-semibold text-[var(--text-secondary)] border-b border-[var(--border-hairline)]">
                <th className="py-2.5 px-3 w-52">Dạng yêu cầu trong đề</th>
                <th className="py-2.5 px-3">Câu lắp ghép chuẩn B1</th>
                <th className="py-2.5 px-3 w-20 text-right">Chép</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)] text-xs sm:text-sm">
              {BODY_PLUG_ROWS.map((row) => (
                <tr key={row.id} className="bg-[var(--bg-card)]">
                  <td className="py-2.5 px-3 align-top">
                    <div className="font-semibold text-[var(--accent)]">{row.title}</div>
                    <div className="text-[11px] text-[var(--text-muted)] italic mt-0.5">
                      ({row.cue})
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-[var(--text-primary)] leading-relaxed align-top">
                    {row.renderSentences()}
                  </td>
                  <td className="py-2.5 px-3 align-top text-right">
                    <CopyButton text={row.copyText} label="Chép" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Section 3: Golden Rules */}
      <div className="space-y-2.5">
        <h3 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
          <AlertTriangle className="w-4 h-4 text-[var(--warning)]" />
          3. Quy tắc vàng khi dùng mẫu để không bị trừ điểm
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="ui-raised rounded-xl p-3.5 space-y-1.5 text-xs sm:text-sm">
            <div className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
              Đổi chủ ngữ &amp; thì cho khớp đề
            </div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Đề hỏi chuyện đã xảy ra → chia quá khứ (
              <span className="font-mono text-[var(--text-primary)]">went, was, did</span>
              ). Đề hỏi kế hoạch sắp tới → chia tương lai (
              <span className="font-mono text-[var(--text-primary)]">
                will, am going to
              </span>
              ).
            </p>
          </div>
          <div className="ui-raised rounded-xl p-3.5 space-y-1.5 text-xs sm:text-sm">
            <div className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-[var(--positive)] shrink-0" />
              Không bỏ sót bất kỳ ý nhỏ nào
            </div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Nếu 1 gạch đầu dòng có 2 câu hỏi nhỏ (ví dụ:{' '}
              <em>When did you go, and where did you travel to?</em>), phải trả lời đủ
              cả 2 ý trong đoạn đó.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
