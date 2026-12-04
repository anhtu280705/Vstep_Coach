import { SkillGuide, SkillType } from '../types';

export const SKILL_META: Record<
  SkillType,
  { label: string; labelVi: string; duration: string; structure: string; badgeColor: string }
> = {
  listening: {
    label: 'Listening',
    labelVi: 'Kỹ năng Nghe',
    duration: '~40 phút (35 câu)',
    structure: '3 Parts · Nghe 1 lần duy nhất · Không trừ điểm câu sai',
    badgeColor: 'sky',
  },
  reading: {
    label: 'Reading',
    labelVi: 'Kỹ năng Đọc',
    duration: '60 phút (40 câu)',
    structure: '4 Passages · Mỗi bài ~400–500 từ · 10 câu/bài',
    badgeColor: 'emerald',
  },
  writing: {
    label: 'Writing',
    labelVi: 'Kỹ năng Viết',
    duration: '60 phút (2 Tasks)',
    structure: 'Task 1: Thư/Email (1/3 điểm) · Task 2: Essay (2/3 điểm)',
    badgeColor: 'amber',
  },
  speaking: {
    label: 'Speaking',
    labelVi: 'Kỹ năng Nói',
    duration: '12 phút (3 Parts)',
    structure: 'Part 1: Giao tiếp · Part 2: Giải pháp · Part 3: Phát triển chủ đề',
    badgeColor: 'violet',
  },
};

export const SKILL_GUIDES: SkillGuide[] = [
  // ================= LISTENING =================
  {
    id: 'listening-part1',
    skill: 'listening',
    partLabel: 'Part 1 · Câu 1–8',
    title: 'Thông báo, hướng dẫn & tin nhắn ngắn',
    duration: '8 câu · Mỗi đoạn 1 câu hỏi',
    taskInfo:
      'Nghe 8 đoạn độc thoại ngắn (thông báo sân bay, siêu thị, tin nhắn thoại, hướng dẫn lớp học) và chọn đáp án đúng A, B, C, D. Đoạn băng chỉ phát MỘT lần.',
    steps: [
      'Tận dụng 15–20 giây đọc đề trước khi băng chạy: gạch chân từ để hỏi (What, Where, When, Who, Why) và khác biệt giữa 4 phương án A/B/C/D.',
      'Chú ý đặc biệt các thông tin dễ đổi ý ở cuối câu: giờ khởi hành mới, số phòng thay đổi, điều kiện áp dụng.',
      'Nghe được đáp án thì chọn ngay và chuyển mắt xuống câu tiếp theo — tuyệt đối không dừng lại nuối tiếc câu đã qua.',
    ],
    traps: [
      'Bẫy đổi thông tin (Self-correction): "The meeting was set for Tuesday at 9, oh sorry, it’s moved to Thursday at 10." → Luôn nghe hết câu chứa mốc thời gian/địa điểm.',
      'Bẫy lặp từ (Word-matching): Phương án nhắc lại nguyên xi một từ trong băng nhưng sai ngữ cảnh (ví dụ từ đó nằm trong câu phủ định "not", "instead of", "used to").',
      'Bẫy số đếm & phát âm tương tự: 13 vs 30, 15 vs 50, ngày 14 vs 40.',
    ],
    templates: [
      {
        label: 'Từ khóa tín hiệu chuyển hướng hay gặp trong băng',
        phrases: [
          'However / Actually / Instead -> thông tin đúng thường nằm ngay sau',
          'Please note that / Be advised that -> nội dung chính của thông báo',
          'Due to + [lý do] -> đáp án cho câu hỏi Why',
          'Originally scheduled for..., now... -> đáp án là mốc "now"',
        ],
      },
    ],
    sample: {
      title: 'Ví dụ phân tích bẫy Part 1 (Thông báo thư viện)',
      content:
        'Băng nghe: "Attention students. The main library will close at 6 p.m. today instead of the usual 9 p.m. due to electrical maintenance. The computer room on the second floor, however, remains open until 8 p.m."\n→ Câu hỏi: "When does the computer room close today?"\n→ Phân tích: Người nghe vội sẽ chọn 6 p.m. hoặc 9 p.m. (thư viện chính), đáp án đúng phải là 8 p.m. (phòng máy tính).',
    },
    checklist: [
      { id: 'l1-c1', text: 'Đọc lướt từ khóa câu hỏi trước khi audio bắt đầu' },
      { id: 'l1-c2', text: 'Nghe hết câu có tín hiệu "however / instead / moved to"' },
      { id: 'l1-c3', text: 'Không bỏ trống bất kỳ câu nào (đoán có cơ sở nếu lỡ nhịp)' },
    ],
  },
  {
    id: 'listening-part2',
    skill: 'listening',
    partLabel: 'Part 2 · Câu 9–20',
    title: 'Hội thoại 2 người (3 đoạn × 4 câu)',
    duration: '12 câu · 3 đoạn hội thoại',
    taskInfo:
      'Nghe 3 cuộc hội thoại về đời sống, công việc hoặc học tập (mỗi đoạn 4 câu hỏi). Câu hỏi thường theo đúng trình tự thời gian của cuộc nói chuyện.',
    steps: [
      'Trong thời gian nghỉ đọc câu hỏi, xác định xem 2 người đang nói chuyện về bối cảnh gì (bệnh viện, du lịch, đăng ký môn học, phỏng vấn).',
      'Theo dõi thái độ & ý kiến riêng của từng nhân vật (Nam nói gì, Nữ đồng ý hay phản đối) vì câu hỏi hay hỏi "What does the woman think / suggest?".',
      'Chú ý cấu trúc đồng tình/phản đối gián tiếp (ví dụ: "That sounds pricey" = đắt quá -> từ chối).',
    ],
    traps: [
      'Người A gợi ý phương án X, người B khen một chút rồi từ chối bằng "but..." và chọn phương án Y → Đáp án cuối cùng là Y.',
      'Câu hỏi suy luận thái độ (How does the man feel?): Không nghe thấy từ "disappointed" trực tiếp mà phải nghe ngữ điệu hoặc cụm đồng nghĩa như "it wasn’t what I expected".',
    ],
    templates: [
      {
        label: 'Cấu trúc đồng ý / từ chối gián tiếp cần nhận diện',
        phrases: [
          'Why don’t we...? / How about...? -> Đưa ra gợi ý (Suggestion)',
          'I’d love to, but... / To be honest, I’m not sure... -> Từ chối lịch sự',
          'You have a point there / Couldn’t agree more -> Đồng ý',
          'Wait, let’s double-check... -> Sắp sửa thông tin',
        ],
      },
    ],
    sample: {
      title: 'Mẹo bám mạch 4 câu hỏi theo trình tự',
      content:
        'Quy luật VSTEP: Câu 1 luôn nằm ở 20–30% đầu đoạn hội thoại (thường hỏi lý do gặp nhau/chủ đề), Câu 2–3 ở phần thân (chi tiết vấn đề/lựa chọn), Câu 4 ở 20% cuối (quyết định cuối cùng hoặc việc họ sẽ làm tiếp theo). Khi nghe đến ý câu 3 mà chưa kịp chọn câu 2, hãy bỏ câu 2 và bắt ngay câu 3.',
    },
    checklist: [
      { id: 'l2-c1', text: 'Phân biệt rõ câu hỏi hỏi ý kiến của người Nam hay người Nữ' },
      { id: 'l2-c2', text: 'Ghi chú nhanh từ khóa bên cạnh 4 câu trước khi nghe' },
      { id: 'l2-c3', text: 'Bắt tín hiệu chuyển ý để không bị lạc sang câu kế tiếp' },
    ],
  },
  {
    id: 'listening-part3',
    skill: 'listening',
    partLabel: 'Part 3 · Câu 21–35',
    title: 'Bài giảng & Bài nói học thuật (3 đoạn × 5 câu)',
    duration: '15 câu · Khó nhất phần Nghe (quyết định B2)',
    taskInfo:
      'Nghe 3 bài nói chuyện hoặc bài giảng ngắn (về môi trường, tâm lý, công nghệ, lịch sử...). Đòi hỏi nghe hiểu ý chính, ví dụ minh họa và từ đồng nghĩa (paraphrase).',
    steps: [
      'Đọc kỹ câu hỏi đầu tiên (thường là Main idea / Topic) và 4 câu còn lại để hình dung cấu trúc bài giảng.',
      'Nghe kỹ 2 câu mở đầu của diễn giả để bắt chủ đề chính (Today we’re going to explore...).',
      'Khi diễn giả nói các từ chuyển đoạn ("First of all", "Another factor", "In contrast", "To sum up"), đó là mốc báo hiệu đáp án cho câu hỏi tiếp theo.',
    ],
    traps: [
      'Bẫy Paraphrase: Trong băng nói "prevent soil erosion", đáp án ghi "protect the land from wearing away". Đừng chờ nghe đúng từ trên màn hình.',
      'Ví dụ minh họa bị nhầm thành ý chính: Câu hỏi "What is the talk mainly about?" thường bẫy bằng 1 chi tiết xuất hiện ở giữa bài.',
    ],
    templates: [
      {
        label: 'Dấu hiệu chuyển mục trong bài giảng học thuật',
        phrases: [
          'Today I’d like to focus on... -> Đáp án câu Main Idea',
          'For instance / Take X as an example -> Giải thích chi tiết ngay sau đó',
          'Surprisingly / Contrary to popular belief -> Dấu hiệu câu hỏi suy luận/nhấn mạnh',
          'The main reason for this is... -> Đáp án câu nguyên nhân',
        ],
      },
    ],
    sample: {
      title: 'Chiến thuật ghi điểm B2 ở Part 3',
      content:
        'Để đạt B1 bạn cần ~14–16/35 câu đúng, để đạt B2 cần ~21–24/35 câu đúng. Hãy ưu tiên làm chắc 8 câu Part 1 + 10 câu Part 2 (18 điểm chắc), sau đó Part 3 tập trung vào các câu hỏi chi tiết rõ ràng và câu mở đầu, kết hợp loại trừ các phương án cực đoan chứa "always, never, only, completely".',
    },
    checklist: [
      { id: 'l3-c1', text: 'Bắt trọn câu mở bài của diễn giả để chốt câu Main Idea' },
      { id: 'l3-c2', text: 'Cảnh giác với phương án chứa từ tuyệt đối (always/never/all)' },
      { id: 'l3-c3', text: 'Nghe hiểu ý paraphrase thay vì dò từng từ đơn lẻ' },
    ],
  },

  // ================= READING =================
  {
    id: 'reading-strategy',
    skill: 'reading',
    partLabel: 'Chiến thuật 60 phút',
    title: 'Quản lý thời gian & Skimming / Scanning',
    duration: '4 Passages · ~15 phút / bài',
    taskInfo:
      'Đề Reading VSTEP gồm 4 bài đọc (~400–500 từ/bài, 40 câu). Độ khó tăng dần từ Passage 1 (B1) đến Passage 3–4 (B2–C1). Không đủ thời gian là lỗi phổ biến nhất.',
    steps: [
      'Phân bổ thời gian chuẩn: Passage 1 (10–12 phút), Passage 2 (13–15 phút), Passage 3 (15–17 phút), Passage 4 (15–17 phút). Dư 3 phút kiểm tra các câu khoanh tạm.',
      'KHÔNG đọc dịch toàn bộ bài từ đầu đến cuối. Bước 1: Đọc tiêu đề + câu đầu mỗi đoạn trong 60 giây (Skimming).',
      'Bước 2: Đọc câu hỏi, gạch từ khóa (tên riêng, năm, con số, danh từ chuyên ngành), rồi quét mắt tìm đúng đoạn chứa thông tin (Scanning).',
      'Làm câu dễ trước (Vocabulary, Reference, Detail có từ khóa), để câu Main Idea và Inference làm cuối cùng khi đã hiểu gần hết bài.',
    ],
    traps: [
      'Sa lầy quá 20 phút ở 1 bài đọc khó khiến mất trắng điểm dễ ở bài sau.',
      'Suy diễn dựa vào kiến thức đời sống cá nhân thay vì bám vào thông tin viết trong bài.',
    ],
    templates: [
      {
        label: 'Thứ tự ưu tiên làm câu hỏi trong mỗi Passage',
        phrases: [
          'Ưu tiên 1: Reference (What does "it/they/this" refer to?) -> Đọc ngay 1-2 câu trước đó',
          'Ưu tiên 2: Vocabulary in context (closest in meaning to) -> Thay 4 đáp án vào ngữ cảnh',
          'Ưu tiên 3: Detail (According to paragraph X...) -> Quét đúng đoạn X',
          'Ưu tiên 4: Inference / NOT mentioned -> Đọc kỹ & loại trừ',
          'Ưu tiên 5: Main Idea / Title / Purpose -> Làm cuối cùng sau khi đã đọc qua các đoạn',
        ],
      },
    ],
    sample: {
      title: 'Quy tắc vàng: Không bỏ câu + Quản trị đồng hồ',
      content:
        'Nếu đến phút thứ 45 bạn mới đang ở Passage 3, hãy làm ngay các câu có số đoạn rõ ràng (In paragraph 2..., The word "X" in line 10...) của cả Passage 3 và 4 trước khi suy nghĩ các câu suy luận dài.',
    },
    checklist: [
      { id: 'r1-c1', text: 'Skimming tiêu đề + câu đầu đoạn trong 60 giây' },
      { id: 'r1-c2', text: 'Làm câu Vocab/Reference/Detail trước, Main Idea làm sau cùng' },
      { id: 'r1-c3', text: 'Giới hạn tối đa 15–17 phút cho mỗi Passage' },
    ],
  },
  {
    id: 'reading-detail-vocab',
    skill: 'reading',
    partLabel: 'Dạng Detail, Vocab & Reference',
    title: 'Xử lý câu hỏi Chi tiết, Từ vựng & Quy chiếu',
    duration: 'Chiếm ~60% tổng số câu Reading',
    taskInfo:
      'Đây là nhóm câu hỏi "ăn điểm chắc" nhất để đảm bảo vượt ngưỡng B1 và chạm B2. Chỉ cần tìm đúng câu chứa thông tin trong bài và đọc kỹ nghĩa.',
    steps: [
      'Với câu **Vocabulary in context**: Tìm từ trong bài, đọc trọn câu chứa từ đó + câu liền trước/sau. Xác định sắc thái tích cực/tiêu cực, thử thay từng đáp án A/B/C/D vào xem câu có hợp nghĩa không.',
      'Với câu **Reference (they/it/these/which)**: Đại từ luôn thay thế cho danh từ xuất hiện NGAY PHÍA TRƯỚC nó. Kiểm tra sự hòa hợp số ít/số nhiều (it = số ít, they/them/those = số nhiều).',
      'Với câu **Detail / NOT true**: Đọc kỹ câu hỏi xem hỏi TRUE hay EXCEPT/NOT. Khoanh vùng đúng 1–2 câu trong bài rồi đối chiếu ý (paraphrase), tránh chọn theo mặt chữ.',
    ],
    traps: [
      'Từ vựng quen thuộc nhưng mang nghĩa thứ 2 trong ngữ cảnh (ví dụ "address" là giải quyết, "issue" là vấn đề hoặc phát hành).',
      'Câu hỏi "All of the following are true EXCEPT..." → Phải tìm 3 ý CÓ xuất hiện để loại, ý còn lại không có hoặc bị nói ngược là đáp án.',
    ],
    templates: [
      {
        label: 'Dấu hiệu đoán nghĩa từ mới ngay trong đoạn văn',
        phrases: [
          'A, or [định nghĩa], ... / X, which means ... -> Định nghĩa ngay phía sau',
          'such as / including / for example -> Suy ra loại từ qua ví dụ liệt kê',
          'Unlike X, Y is... / However, ... -> Đoán nghĩa đối lập với vế đã biết',
        ],
      },
    ],
    sample: {
      title: 'Ví dụ câu Reference & Vocabulary',
      content:
        'Đoạn văn: "Solar panels convert sunlight directly into electricity. Although they require a high upfront investment, their maintenance costs remain remarkably low."\n→ "they" thay cho danh từ số nhiều đứng trước là "Solar panels" (chứ không phải "electricity" hay "sunlight").\n→ "upfront" (đi trước investment, đối lập với "low maintenance costs" về sau) mang nghĩa "ban đầu / trả trước" = initial.',
    },
    checklist: [
      { id: 'r2-c1', text: 'Kiểm tra số ít / số nhiều khi làm câu Reference' },
      { id: 'r2-c2', text: 'Thay thử từng phương án vào ngữ cảnh ở câu Vocabulary' },
      { id: 'r2-c3', text: 'Đọc kỹ chữ NOT / EXCEPT trong đề câu hỏi chi tiết' },
    ],
  },
  {
    id: 'reading-inference-main',
    skill: 'reading',
    partLabel: 'Dạng Main Idea, Inference & Purpose',
    title: 'Xử lý câu Ý chính, Suy luận & Mục đích tác giả',
    duration: 'Nhóm câu phân loại điểm B2–C1',
    taskInfo:
      'Yêu cầu tổng hợp thông tin từ nhiều câu hoặc cả đoạn văn để rút ra ý bao quát, điều có thể suy ra hợp lý, hoặc thái độ của tác giả.',
    steps: [
      'Với **Main Idea / Best Title**: Tổng hợp Topic Sentence (câu 1–2) của từng đoạn. Đáp án đúng phải KHÔNG quá hẹp (chỉ nói về 1 đoạn) và KHÔNG quá rộng (vượt ngoài phạm vi bài).',
      'Với **Inference (What can be inferred / implied...)**: Đáp án đúng KHÔNG viết nguyên văn trong bài, mà là hệ quả logic 100% chắc chắn từ dữ kiện bài cho.',
      'Với **Author’s Purpose / Tone**: Xem mục đích viết (to inform, to warn, to criticize, to compare). Chú ý các tính từ bộc lộ thái độ của tác giả.',
    ],
    traps: [
      'Bẫy Main Idea "Too narrow": Đáp án chép đúng y hệt một câu có thật ở đoạn 2 để lừa thí sinh chọn vội, nhưng nó không bao trùm đoạn 1, 3, 4.',
      'Bẫy Inference "Over-generalization": Phương án chứa các từ khẳng định quá đà (always, every, impossible, completely) thường là sai.',
    ],
    templates: [
      {
        label: 'Từ khóa nhận diện thái độ & mục đích tác giả',
        phrases: [
          'Informative / Objective -> đưa số liệu, nghiên cứu, không phán xét',
          'Cautious / Concerned -> dùng may/might, warn, risk, threat',
          'Optimistic / Supportive -> dùng promising, effective, breakthrough',
          'Critical / Skeptical -> dùng fail to, flawed, questionable, however',
        ],
      },
    ],
    sample: {
      title: 'Ví dụ câu Suy luận chuẩn B2',
      content:
        'Bài đọc viết: "Prior to 2015, fewer than 10% of rural schools had high-speed internet. Today, over 85% are connected."\n→ Suy luận hợp lý (Inferred): Access to high-speed internet in rural schools has expanded dramatically since 2015.\n→ Suy luận sai (Too extreme): All rural students now prefer online classes over traditional ones (bài không nhắc đến sở thích học sinh).',
    },
    checklist: [
      { id: 'r3-c1', text: 'Loại phương án Main Idea quá hẹp (chỉ đúng 1 đoạn) hoặc quá rộng' },
      { id: 'r3-c2', text: 'Không suy diễn ngoài dữ kiện bài với câu Inference' },
      { id: 'r3-c3', text: 'Kiểm tra các từ tuyệt đối để loại trừ đáp án nhiễu' },
    ],
  },

  // ================= WRITING =================
  {
    id: 'writing-task1-informal',
    skill: 'writing',
    partLabel: 'Task 1 · Thư thân mật',
    title: 'Informal Letter / Email (Bạn bè, người thân)',
    duration: '20 phút · Tối thiểu 120 từ (khung sẵn ~85 từ → viết đạt 130–160 từ)',
    taskInfo:
      'Dùng khi đề ghi: your friend, pen pal, cousin... (Được phép viết tắt: I’m, It’s, don’t). Chỉ cần thuộc khung 80–90 từ và lắp thêm 3 ý ngắn + bộ câu thân bài là đủ 130–160 từ.',
    steps: [
      'Phút 1–3: Xác định người nhận là bạn bè/người thân (Informal — được viết tắt) và gạch chân đủ mọi ý nhỏ trong 3 gạch đầu dòng của đề.',
      'Phút 4–16: Lắp khung chuẩn (Dear [Tên bạn] → How are you doing?... → First of all / Secondly / Finally + Honestly, I think... → That’s all for now... → Best wishes).',
      'Phút 17–20: Kiểm tra chia thì quá khứ/tương lai cho khớp đề, trả lời đủ từng câu hỏi nhỏ và vượt 120 từ.',
    ],
    traps: [
      'Lẫn lộn văn phong: Viết thư cho bạn thân nhưng lại dùng "Dear Sir/Madam" hoặc "I look forward to hearing from you" kiểu quá cứng nhắc.',
      'Bỏ sót ý nhỏ trong một gạch đầu dòng có 2 câu hỏi (ví dụ: When did you go, and where did you travel to?).',
    ],
    templates: [
      {
        label: 'Khung sườn "Bất bại" Thư Thân Mật (~85 từ có sẵn)',
        phrases: [
          'Mở: Dear [Tên bạn], How are you doing? I hope you and your family are all well. I’m really sorry I haven’t written to you for a long time because I’ve been quite busy with my studies and work. I was so happy to receive your email, and I’m writing to tell you about [chủ đề chính của đề bài].',
          'Thân bài: First of all, [ý 1 — 1–2 câu]. Secondly, [ý 2 — 1–2 câu]. Finally, [ý 3 — 1–2 câu]. Honestly, I think it is really [great / interesting / useful] because [1 lý do ngắn].',
          'Kết: That’s all for now. Please say hello to your family for me. Write back to me soon and tell me your news! Best wishes, [Tên của bạn]',
        ],
      },
    ],
    sample: {
      title: 'Đoạn mẫu Informal Email (Cho lời khuyên bạn sắp sang Việt Nam)',
      content:
        'Hi Sarah,\n\nIt was lovely to hear from you! I’m so excited that you’ve decided to visit Vietnam next month.\n\nSince you’re only staying for five days, I’d strongly recommend spending two days in Hanoi and taking a short trip to Ha Long Bay. As for accommodation, the Old Quarter is super convenient because you can walk to most attractions and try amazing street food. Just remember to pack light clothes, as it’s quite humid this time of year.\n\nLet me know your flight details so I can pick you up at the airport!\n\nBest wishes,\nMinh',
    },
    checklist: [
      { id: 'w1-c1', text: 'Đủ tối thiểu 120 từ (khung sẵn + 3 ý ngắn đạt 130–160 từ)' },
      { id: 'w1-c2', text: 'Không bỏ sót bất kỳ ý nhỏ nào trong các gạch đầu dòng' },
      { id: 'w1-c3', text: 'Đổi chủ ngữ & chia đúng thì (quá khứ / tương lai) khớp đề bài' },
    ],
    timerPresets: [
      { label: 'Bấm giờ Task 1 (20 phút)', seconds: 20 * 60 },
      { label: 'Luyện nhanh (15 phút)', seconds: 15 * 60 },
    ],
  },
  {
    id: 'writing-task1-formal',
    skill: 'writing',
    partLabel: 'Task 1 · Thư trang trọng',
    title: 'Formal Letter / Email (Công ty, Thầy cô, Quản lý)',
    duration: '20 phút · Tối thiểu 120 từ (khung sẵn ~85 từ → viết đạt 130–160 từ)',
    taskInfo:
      'Dùng khi đề ghi: manager, staff member, teacher, hotel, club... (Tuyệt đối KHÔNG viết tắt: viết đầy đủ I am, do not). Lắp 3 ý đề bài bằng bộ câu Cung cấp thông tin / Gợi ý / Đặt câu hỏi / Xin lỗi / Phàn nàn.',
    steps: [
      'Phút 1–3: Xác định người nhận trang trọng (Formal — tuyệt đối KHÔNG viết tắt) và gạch chân đủ mọi ý nhỏ trong 3 gạch đầu dòng của đề.',
      'Phút 4–16: Lắp khung chuẩn (Dear [Tên / Sir or Madam] → Thank you very much for your email... I am writing this email to... → Firstly, regarding... / Secondly / Finally → I hope this information is helpful... → Best regards).',
      'Phút 17–20: Rà soát lại toàn bài để bảo đảm không còn I’m / don’t / can’t và đủ 130–160 từ.',
    ],
    traps: [
      'Dùng từ viết tắt (I’m, don’t, can’t, won’t) hoặc ngôn ngữ suồng sã trong thư gửi quản lý, thầy cô, khách sạn.',
      'Chọn sai động từ mục đích ở câu mở bài hoặc bỏ sót ý nhỏ trong gạch đầu dòng có 2 câu hỏi.',
    ],
    templates: [
      {
        label: 'Khung sườn "Bất bại" Thư Trang Trọng (~85 từ có sẵn)',
        phrases: [
          'Mở: Dear [Tên người nhận / Sir or Madam], Thank you very much for your email. I hope this email finds you well. I am writing this email to [provide you with the information you requested / ask for some information about... / complain about... / apologize for...].',
          'Thân bài: Firstly, regarding [từ khóa của ý 1], [trả lời ý 1 — 1–2 câu]. Secondly, [trả lời ý 2 — 1–2 câu]. Finally, [trả lời ý 3 — 1–2 câu].',
          'Kết: I hope this information is helpful to you. Please let me know if you need any further information or assistance. I look forward to hearing from you soon. Best regards, [Tên của bạn]',
        ],
      },
    ],
    sample: {
      title: 'Đoạn mẫu Formal Email (Phàn nàn khóa học / dịch vụ)',
      content:
        'Dear Sir or Madam,\n\nI am writing to express my dissatisfaction with the condition of the room I stayed in at your hotel from 12th to 14th November.\n\nFirstly, the air conditioning did not function properly, which made the room extremely uncomfortable at night. Although I reported this issue to the reception desk twice, no technician arrived to fix it. Furthermore, the Wi-Fi connection was too unstable for me to join an important online meeting.\n\nUnder these circumstances, I would appreciate a partial refund for my stay. Please contact me at this email address at your earliest convenience.\n\nYours faithfully,\nNguyen Van An',
    },
    checklist: [
      { id: 'w2-c1', text: 'Không viết tắt (không dùng I’m, don’t, can’t)' },
      { id: 'w2-c2', text: 'Đúng cặp chào – kết (Sir/Madam -> faithfully | Mr./Ms. -> sincerely)' },
      { id: 'w2-c3', text: 'Câu đầu tiên nêu trực diện lý do viết thư' },
    ],
    timerPresets: [
      { label: 'Bấm giờ Task 1 (20 phút)', seconds: 20 * 60 },
    ],
  },
  {
    id: 'writing-task2-opinion',
    skill: 'writing',
    partLabel: 'Task 2 · 4 Dạng Essay & Bài Mẫu',
    title: 'Bài luận Task 2 (4 dạng đề & Khung mẫu chung)',
    duration: '40 phút · Tối thiểu 250 từ (chiếm 2/3 điểm Writing)',
    taskInfo:
      'Gồm đủ 4 dạng essay VSTEP (Opinion, Discussion, Advantages & Disadvantages, Causes & Solutions) dùng chung 1 khung bài mẫu đơn giản ~150 từ — chỉ cần thay đúng 3 khớp nối và điền ý ngắn là đạt 260–280+ từ.',
    steps: [],
    traps: [],
    templates: [],
    sample: {
      title: '',
      content: '',
    },
    checklist: [],
    timerPresets: [
      { label: 'Bấm giờ Task 2 (40 phút)', seconds: 40 * 60 },
      { label: 'Luyện lập dàn ý (5 phút)', seconds: 5 * 60 },
    ],
  },

  // ================= SPEAKING =================
  {
    id: 'speaking-part1',
    skill: 'speaking',
    partLabel: 'Part 1 · 3 phút',
    title: 'Social Interaction (Tương tác xã hội)',
    duration: 'Trả lời 2 chủ đề · Mỗi chủ đề 3 câu hỏi',
    taskInfo:
      '2 chủ đề quen thuộc (6 câu hỏi) · Phản xạ ngay theo đúng công thức 4 bước ngắn gọn, không cần từ vựng phức tạp.',
    steps: [
      'B1 · Trả lời thẳng: Well, to be honest, I would say [trả lời trực tiếp].',
      'B2 · Lý do chính: The main reason is that it helps me [V1] and [V2].',
      'B3 · Ví dụ (Who / Where / When): For example, I often [hoạt động] with [ai] at/in [nơi] when I have free time.',
      'B4 · Chốt cảm xúc: So, yeah, it makes me feel really [tính từ cảm xúc].',
    ],
    traps: [
      'Trả lời cụt lủn ("It is good / very fun / very happy") hoặc dịch từng chữ từ tiếng Việt khiến bị khựng.',
      'Nuốt âm cuối hoặc đọc sai âm tiết từ quen thuộc (useful giữ âm /s/, comfortable đọc 3 âm tiết /ˈkʌmf.tə.bəl/).',
    ],
    templates: [
      {
        label: 'Khung 4 bước học thuộc (dùng cho mọi câu Part 1)',
        phrases: [
          '1. Trả lời thẳng: Well, to be honest, I would say [câu trả lời trực tiếp].',
          '2. Lý do: The main reason is that it helps me [V1] and [V2].',
          '3. Ví dụ: For example, I often [làm gì] with [ai] at/in [đâu] when I have free time.',
          '4. Chốt cảm xúc: So, yeah, it makes me feel really [comfortable / happy / relaxed / useful / energetic].',
        ],
      },
      {
        label: '"Vũ khí" Động từ & Tính từ vạn năng (lắp vào B2 & B4)',
        phrases: [
          'Động từ (helps me + V): improve (my knowledge / understanding) · explore (new ideas / culture) · develop (communication skills) · save (time / money) · prepare (for my career / future) · relax · reduce stress · enjoy · recharge my batteries',
          'Tính từ chung: beneficial · valuable · essential · rewarding · useful',
          'Tính từ thực tế & cảm xúc: convenient · practical · affordable · flexible · comfortable · peaceful · energetic · relaxing · enjoyable',
        ],
      },
      {
        label: '3 bài mẫu lắp đúng 4 bước (theo video hướng dẫn)',
        phrases: [
          'Music: Well, to be honest, I would say listening to music is my favorite hobby. The main reason is that it helps me relax and learn new things. For example, I often listen to US-UK pop music with my sister at home when I have free time. So, yeah, it makes me feel really happy.',
          'Weekend: Well, to be honest, I would say I often go to the shopping mall on weekends. The main reason is that it helps me buy necessary things and relax. For example, I often go shopping with my mom at Vincom Center when I have free time. So, yeah, it makes me feel really happy being with my mom.',
          'Reading books: Well, to be honest, I would say I really enjoy reading books. The main reason is that it helps me improve my knowledge and relax. For example, I often read books with my friends at the library when I have free time. So, yeah, it makes me feel really useful.',
        ],
      },
    ],
    sample: {
      title: 'Công thức nhớ nhanh 4 bước Part 1',
      content:
        'Trả lời thẳng ("Well, to be honest, I would say...") → Lý do ("helps me [V1] and [V2]") → Ví dụ 3 chữ Wh ("For example, I often... with [who] at [where] when [time]") → Chốt cảm xúc ("So, yeah, it makes me feel really [adj]").',
    },
    checklist: [
      { id: 's1-c1', text: 'Nói đủ 4 bước gọn: Trả lời thẳng → helps me → For example (who/where/when) → feeling adj' },
      { id: 's1-c2', text: 'Ưu tiên ghép từ trong bảng "Vũ khí", không tự dịch từ tiếng Việt' },
      { id: 's1-c3', text: 'Đọc rõ âm cuối /s/ (useful) và 3 âm tiết của comfortable' },
    ],
    timerPresets: [
      { label: 'Luyện trả lời Part 1 (3 phút)', seconds: 3 * 60 },
      { label: '1 câu hỏi mẫu (30 giây)', seconds: 30 },
    ],
  },
  {
    id: 'speaking-part2',
    skill: 'speaking',
    partLabel: 'Part 2 · 4 phút (1p chuẩn bị + 3p nói)',
    title: 'Solution Discussion (Thảo luận giải pháp)',
    duration: '1 phút chuẩn bị · 2–3 phút trình bày',
    taskInfo:
      'Chọn 1 trong 3 phương án (A, B, C) · Nêu 2 lợi ích của phương án chọn + 1 lý do ngắn loại mỗi phương án còn lại.',
    steps: [
      '1p nháp: Ghi ngắn 3 dòng — Chọn A (2 từ khóa) · Loại B (1 nhược điểm) · Loại C (1 nhược điểm).',
      'Mở (1 câu): Chốt thẳng phương án bạn chọn.',
      'Thân 1 (Chọn A): Lợi ích 1 + Kết quả → Thêm lợi ích 2 (dùng 5 cấu trúc ăn điểm).',
      'Thân 2 (Loại B & C) + Kết: Loại mỗi phương án bằng 1 câu ngắn → Chốt lại lựa chọn.',
    ],
    traps: [
      'Quên nói lý do KHÔNG chọn 2 phương án còn lại.',
      'Chỉ khen chung chung ("it is very good") mà thiếu tính từ cụ thể + câu kết quả ("helps people save time/money").',
    ],
    templates: [
      {
        label: 'Khung ngắn Part 2 (lắp vào mọi đề)',
        phrases: [
          'Mở (1 câu): Among the three options, I would say [Option A] is the best choice.',
          'Lý do chọn 1: One major benefit of [Option A] is that it is [convenient / practical / affordable]. It helps people [save time / save money / stay healthy].',
          'Lý do chọn 2: Another advantage is that it allows people to [V...]. Not only is it [adj], but it also [helps V...].',
          'Loại Option B: On the other hand, I wouldn’t choose [Option B] because it is not convenient / quite expensive.',
          'Loại Option C: Similarly, [Option C] is less practical because it takes too much time / doesn’t suit everyone.',
          'Kết (1 câu): Therefore, [Option A] is the most suitable option.',
        ],
      },
      {
        label: '5 cấu trúc nâng band dễ nhớ',
        phrases: [
          '1. It is + [adj] + to V: It is convenient to use public transport in a city.',
          '2. [X] + can help + people + V: Reading books can help people improve their vocabulary.',
          '3. By + V-ing, people can + V: By exercising regularly, people can stay healthy and reduce stress.',
          '4. [X] + allows / enables + people + to V: Public transport allows people to save time and manage daily tasks easily.',
          '5. Not only is it [adj], but it also [V]: Not only is it affordable, but it also helps reduce traffic congestion.',
        ],
      },
    ],
    sample: {
      title: 'Ví dụ gọn Part 2 (Chọn phương tiện đi làm: Xe buýt công cộng / Ô tô riêng / Xe máy)',
      content:
        'Chọn Public transport (Xe buýt/tàu điện): Well, among the three options, I would say public transport is the best choice. One major benefit is that it is affordable and environmentally friendly. It helps people save money on daily travel. Not only is it practical, but it also helps reduce traffic congestion in cities.\nLoại Private car & Motorbike: On the other hand, I wouldn’t choose a private car because it is expensive. Similarly, riding a motorbike is less comfortable in bad weather. Therefore, public transport is the best decision.',
    },
    checklist: [
      { id: 's2-c1', text: 'Nói đủ: Chốt chọn A → 2 lợi ích + kết quả → Loại B & C → Kết luận' },
      { id: 's2-c2', text: 'Lắp được ít nhất 2 trong 5 cấu trúc nâng band (By V-ing / Not only...)' },
      { id: 's2-c3', text: 'Dùng tính từ cụ thể (affordable, practical, convenient), tránh "very good"' },
    ],
    timerPresets: [
      { label: 'Chuẩn bị nháp (1 phút)', seconds: 60 },
      { label: 'Nói Part 2 (3 phút)', seconds: 3 * 60 },
    ],
  },
  {
    id: 'speaking-part3',
    skill: 'speaking',
    partLabel: 'Part 3 · 5 phút (1p chuẩn bị + 4p nói & follow-up)',
    title: 'Topic Development (Phát triển chủ đề + Follow-up)',
    duration: '1 phút chuẩn bị · ~3p thuyết trình + 1p câu hỏi phụ',
    taskInfo:
      'Dùng bộ template đầy đủ 4 bước (Intro → Body 4 ý kèm "not only... but also..." → Conclusion → Follow-up) giúp nói trôi chảy đủ 3 ý trên sơ đồ + 1 ý tự nghĩ.',
    steps: [
      'Intro: Mở đầu bằng "Today, I would like to talk about the topic [chép lại đề bài]."',
      'Body (3 ý trên sơ đồ): Firstly, [Ý 1]. Because it helps us [giải thích/lợi ích]. → Secondly, it [Ý 2]. For example, we can [ví dụ ngắn]. → Thirdly, [Ý 3], which is very [important / useful] for us.',
      'Body (Ý 4 · Your own ideas): Finally, [Ý của bạn]. It not only [helps us relax] but also [brings many health benefits].',
      'Conclusion & Follow-up: Chốt "To sum up, [chủ đề] brings many benefits, so everyone should [làm việc này]." rồi chuyển sang "Now, I will answer the follow-up questions:" và trả lời đủ 3 câu.',
    ],
    traps: [
      'Chỉ đọc tên nhánh sơ đồ mà thiếu vế giải thích/ví dụ ("Because it helps us...", "For example, we can...").',
      'Bỏ sót nhánh "Your own ideas" (Finally, ... It not only... but also...) hoặc quên trả lời 3 câu hỏi phụ ở cuối đề.',
    ],
    templates: [
      {
        label: 'Template đầy đủ dễ nhớ – dễ nói (Intro · Body · Conclusion)',
        phrases: [
          'Intro: Today, I would like to talk about the topic [chép lại đề bài].',
          'Ý 1: Firstly, [Ý 1]. Because it helps us [giải thích / lợi ích].',
          'Ý 2: Secondly, it [Ý 2]. For example, we can [ví dụ ngắn].',
          'Ý 3: Thirdly, [Ý 3], which is very [important / useful] for us.',
          'Ý 4 (Your own ideas): Finally, [Ý của bạn]. It not only [helps us relax] but also [brings many health benefits].',
          'Conclusion: To sum up, [chủ đề] brings many benefits, so everyone should [làm việc này].',
        ],
      },
      {
        label: '3 khung trả lời nhanh câu hỏi Follow-up',
        phrases: [
          'Chuyển tiếp: Now, I will answer the follow-up questions:',
          'Câu 1 (Sở thích): Well, to be honest, I really enjoy [V-ing] because [lý do].',
          'Câu 2 (Phổ biến): In my country, people usually prefer [N / V-ing] because it is [tự nhiên / rẻ / vui].',
          'Câu 3 (Ý kiến / Lý do): I think the main reason is [S + V]. Besides, it helps us [lợi ích].',
        ],
      },
    ],
    sample: {
      title: 'Bài mẫu chuẩn (Chủ đề: Reading books)',
      content:
        'Today, I would like to talk about the topic reading books brings many benefits to our life.\nFirstly, reading books helps us gain knowledge. Because it helps us learn new things about the world.\nSecondly, it improves our memory. For example, we can remember information and new words much better.\nThirdly, it reduces stress after a busy day, which is very useful for us.\nFinally, reading is a great way to build good daily habits. It not only helps us relax at home but also brings many mental health benefits.\nTo sum up, reading books brings many benefits, so everyone should spend at least 15 minutes reading every day.\n\nNow, I will answer the follow-up questions:\n1. Well, to be honest, I really enjoy reading books because it helps me relax and learn many useful things.\n2. In my country, people usually prefer novels, self-help books, and comic books because they are interesting, affordable, and easy to read.\n3. Yes, I think the main reason is that reading improves their knowledge and focus. Besides, it helps us reduce screen time and develop imagination.',
    },
    checklist: [
      { id: 's3-c1', text: 'Mở bằng "Today, I would like to talk about the topic..." và kết bằng "To sum up, [chủ đề] brings many benefits..."' },
      { id: 's3-c2', text: 'Đi đủ 4 ý Body (Firstly / Secondly / Thirdly, ... which is very... / Finally, ... It not only... but also...)' },
      { id: 's3-c3', text: 'Đọc câu chuyển "Now, I will answer the follow-up questions:" và trả lời đủ 3 câu phụ đúng khung' },
    ],
    timerPresets: [
      { label: 'Chuẩn bị Part 3 (1 phút)', seconds: 60 },
      { label: 'Nói + Follow-up (4 phút)', seconds: 4 * 60 },
    ],
  },
];
