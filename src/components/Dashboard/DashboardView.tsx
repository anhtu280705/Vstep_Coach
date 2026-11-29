import React from 'react';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  Hourglass,
  Layers,
  RotateCcw,
  Target,
  Trophy,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ROADMAP_DAYS } from '../../data/roadmapData';
import { GRAMMAR_TOPICS } from '../../data/grammarData';
import { SKILL_GUIDES } from '../../data/skillsData';
import { RoadmapView } from './RoadmapView';
import { StudyFocusBar } from './StudyFocusBar';
import { ProgressRing } from './ProgressRing';
import { CATEGORY_STYLE } from './categoryStyle';

function getMotivation(
  pct: number,
  remainingTasks: number,
  remainingMinutes: number,
  day: number,
  streak: number
): React.ReactNode {
  if (pct === 0) {
    return (
      <>
        Bắt đầu thôi — chỉ{' '}
        <mark className="ui-mark">
          {remainingTasks} việc · {remainingMinutes} phút
        </mark>{' '}
        là xong ngày {day}
      </>
    );
  }
  if (pct < 50) {
    return (
      <>
        Khởi động tốt — còn{' '}
        <mark className="ui-mark">
          {remainingTasks} việc · {remainingMinutes} phút
        </mark>{' '}
        nữa
      </>
    );
  }
  if (pct < 100) {
    return (
      <>
        Đã qua nửa chặng — còn{' '}
        <mark className="ui-mark">
          {remainingTasks} việc · {remainingMinutes} phút
        </mark>{' '}
        là về đích
      </>
    );
  }
  return (
    <>
      Hoàn thành <mark className="ui-mark">ngày {day}/14</mark> — giữ vững chuỗi{' '}
      {streak} ngày
    </>
  );
}

export const DashboardView: React.FC = () => {
  const {
    state,
    allWords,
    dueWordsToday,
    masteredWordsCount,
    learningWordsCount,
    streak,
    currentRoadmapDay,
    daysUntilExam,
    roadmapCompletionPercent,
    grammarCompletionPercent,
    skillsCompletionPercent,
    toggleRoadmapTask,
    navigateTo,
  } = useApp();

  const todayPlan =
    ROADMAP_DAYS.find((d) => d.day === currentRoadmapDay) ?? ROADMAP_DAYS[0];
  const todayDoneCount = todayPlan.tasks.filter(
    (t) => state.roadmapCompletedTasks[t.id]
  ).length;
  const todayDoneMinutes = todayPlan.tasks
    .filter((t) => state.roadmapCompletedTasks[t.id])
    .reduce((acc, t) => acc + t.minutes, 0);
  const todayAllDone = todayDoneCount === todayPlan.tasks.length;
  const todayPct =
    todayPlan.tasks.length > 0
      ? Math.round((todayDoneCount / todayPlan.tasks.length) * 100)
      : 0;
  const remainingTasks = todayPlan.tasks.length - todayDoneCount;
  const remainingMinutes = todayPlan.tasks
    .filter((t) => !state.roadmapCompletedTasks[t.id])
    .reduce((acc, t) => acc + t.minutes, 0);
  const nextTaskIndex = todayPlan.tasks.findIndex(
    (t) => !state.roadmapCompletedTasks[t.id]
  );
  const nextTask = nextTaskIndex >= 0 ? todayPlan.tasks[nextTaskIndex] : undefined;

  const nextUnfinishedGrammar = GRAMMAR_TOPICS.find(
    (g) => !state.grammarProgress[g.id]?.completed
  );
  const nextUnfinishedSkill = SKILL_GUIDES.find(
    (s) => !state.skillProgress[s.id]?.mastered
  );

  const countdownLabel =
    daysUntilExam > 0
      ? `Còn ${daysUntilExam} ngày đến kỳ thi`
      : daysUntilExam === 0
      ? 'Hôm nay là ngày thi VSTEP'
      : 'Chặng ôn 14 ngày đã hoàn tất';

  const vocabPct =
    allWords.length > 0
      ? Math.min(100, Math.round((masteredWordsCount / allWords.length) * 100))
      : 0;

  return (
    <div className="space-y-6">
      {/* Hero Today Card */}
      <section
        className={`ui-hero ${
          todayAllDone ? 'hue-green' : 'hue-accent'
        } rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-6`}
      >
        <div className="space-y-3 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="ui-chip hue-blue font-mono tabular-nums">
              <CalendarDays />
              Ngày {todayPlan.day}/14
            </span>
            {streak > 0 && (
              <span className="ui-chip hue-orange font-mono tabular-nums">
                <Flame />
                {streak} ngày liên tiếp
              </span>
            )}
            <span
              className={`ui-chip ${
                daysUntilExam <= 3 ? 'hue-pink' : 'hue-cyan'
              } font-mono tabular-nums`}
            >
              <Hourglass />
              {countdownLabel}
            </span>
            {todayAllDone && (
              <span className="ui-chip hue-green">
                <Trophy />
                Hoàn thành hôm nay
              </span>
            )}
          </div>

          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)] leading-tight">
              Kế hoạch ôn thi VSTEP hôm nay
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              {todayPlan.focusTitle}
            </p>
          </div>

          <p className="text-sm sm:text-base text-[var(--text-primary)]">
            {getMotivation(
              todayPct,
              remainingTasks,
              remainingMinutes,
              todayPlan.day,
              streak
            )}
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              onClick={() =>
                nextTask
                  ? navigateTo(nextTask.targetNav)
                  : navigateTo({ tab: 'vocab', mode: 'speed' })
              }
              className="ui-btn-primary h-10 inline-flex items-center gap-2 px-5 rounded-lg text-sm font-medium cursor-pointer"
            >
              <span>
                {nextTask
                  ? todayDoneCount === 0
                    ? 'Bắt đầu học hôm nay'
                    : `Học tiếp việc ${nextTaskIndex + 1}`
                  : 'Ôn nhanh 20 từ'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {dueWordsToday.length > 0 && (
              <button
                onClick={() => navigateTo({ tab: 'vocab', mode: 'srs' })}
                className="ui-btn-secondary h-10 inline-flex items-center gap-2 px-4 rounded-lg text-sm font-medium cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 text-[var(--text-muted)]" />
                <span>Ôn SRS</span>
                <span className="ui-chip hue-pink font-mono tabular-nums">
                  {dueWordsToday.length}
                </span>
              </button>
            )}
          </div>
        </div>

        <div className="self-start md:self-center">
          <ProgressRing
            value={todayPct}
            color={todayAllDone ? 'var(--positive)' : 'var(--accent)'}
          >
            <div className="text-2xl font-semibold font-mono tabular-nums text-[var(--text-primary)] leading-none">
              {todayPct}%
            </div>
            <div className="text-xs font-mono tabular-nums text-[var(--text-muted)] mt-1">
              {todayDoneCount}/{todayPlan.tasks.length} việc
            </div>
          </ProgressRing>
        </div>
      </section>

      {/* 2-hour Focus Timer & Today's Time Progress */}
      <StudyFocusBar
        dayNumber={todayPlan.day}
        doneMinutes={todayDoneMinutes}
        totalMinutes={todayPlan.totalMinutes}
      />

      {/* 4 Colored Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="hue-blue ui-card rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-[var(--text-secondary)]">Từ vựng đã thuộc</span>
            <span className="ui-tile">
              <Layers className="w-4 h-4" />
            </span>
          </div>
          <div className="text-[28px] leading-none font-semibold font-mono tabular-nums hue-text">
            {masteredWordsCount}
            <span className="text-sm font-normal text-[var(--text-muted)]">
              /{allWords.length}
            </span>
          </div>
          <div className="space-y-1.5">
            <div className="w-full h-1 rounded-full bg-[var(--bg-raised)] overflow-hidden">
              <div
                className="h-full w-full hue-fill transition-transform duration-300 ease-[var(--ease-out)] origin-left"
                style={{ transform: `scaleX(${vocabPct / 100})` }}
              />
            </div>
            <div className="text-xs text-[var(--text-muted)] font-mono tabular-nums">
              Đang học {learningWordsCount} từ
            </div>
          </div>
        </div>

        <div
          className={`${
            dueWordsToday.length > 0 ? 'hue-pink' : 'hue-green'
          } ui-card rounded-xl p-5 space-y-3`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-[var(--text-secondary)]">
              Cần ôn hôm nay (SRS)
            </span>
            <span className="ui-tile">
              <RotateCcw className="w-4 h-4" />
            </span>
          </div>
          <div className="text-[28px] leading-none font-semibold font-mono tabular-nums hue-text">
            {dueWordsToday.length}
          </div>
          <div className="text-xs">
            {dueWordsToday.length > 0 ? (
              <button
                onClick={() => navigateTo({ tab: 'vocab', mode: 'srs' })}
                className="font-semibold hue-text hover:underline cursor-pointer"
              >
                Ôn ngay đến hạn →
              </button>
            ) : (
              <span className="hue-text font-medium">Sạch thẻ đến hạn</span>
            )}
          </div>
        </div>

        <div className="hue-orange ui-card rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-[var(--text-secondary)]">Chuỗi ngày học</span>
            <span className="ui-tile">
              <Flame className="w-4 h-4" />
            </span>
          </div>
          <div className="text-[28px] leading-none font-semibold font-mono tabular-nums hue-text">
            {streak}
            <span className="text-sm font-normal text-[var(--text-muted)]"> ngày</span>
          </div>
          <div className="text-xs text-[var(--text-muted)]">
            {streak > 0 ? 'Đừng để đứt chuỗi hôm nay' : 'Học 1 thẻ để mở chuỗi'}
          </div>
        </div>

        <div className="hue-green ui-card rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-[var(--text-secondary)]">Tiến độ 14 ngày</span>
            <span className="ui-tile">
              <Target className="w-4 h-4" />
            </span>
          </div>
          <div className="text-[28px] leading-none font-semibold font-mono tabular-nums hue-text">
            {roadmapCompletionPercent}%
          </div>
          <div className="space-y-1.5">
            <div className="w-full h-1 rounded-full bg-[var(--bg-raised)] overflow-hidden">
              <div
                className="h-full w-full hue-fill transition-transform duration-300 ease-[var(--ease-out)] origin-left"
                style={{ transform: `scaleX(${roadmapCompletionPercent / 100})` }}
              />
            </div>
            <div className="text-xs text-[var(--text-muted)] font-mono tabular-nums">
              Ngày {currentRoadmapDay}/14 lộ trình
            </div>
          </div>
        </div>
      </div>

      {/* Today's Checklist & Module Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 ui-card rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Việc cần hoàn thành hôm nay (Ngày {todayPlan.day}/14)
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {todayAllDone
                  ? 'Đã hoàn thành toàn bộ mục tiêu hôm nay'
                  : `Đã xong ${todayDoneCount}/${todayPlan.tasks.length} đầu việc · Ước tính ${todayPlan.totalMinutes} phút`}
              </p>
            </div>
            <span
              className={`ui-chip ${
                todayAllDone ? 'hue-green' : 'hue-accent'
              } font-mono tabular-nums shrink-0`}
            >
              {todayDoneCount}/{todayPlan.tasks.length} xong
            </span>
          </div>

          <div className="space-y-2.5">
            {todayPlan.tasks.map((task, idx) => {
              const done = Boolean(state.roadmapCompletedTasks[task.id]);
              const isNext = idx === nextTaskIndex;
              const cat = CATEGORY_STYLE[task.category];
              const CatIcon = cat.Icon;

              return (
                <div
                  key={task.id}
                  className={`relative overflow-hidden ui-card rounded-xl p-3 pl-4 flex items-center justify-between gap-3 transition-colors ${
                    isNext ? 'ui-next' : ''
                  } ${done ? 'bg-[var(--positive-soft)]' : ''}`}
                >
                  <span
                    className={`absolute left-0 inset-y-0 w-1 ${cat.hue} hue-fill`}
                  />

                  <div className="flex items-start gap-3 min-w-0">
                    <button
                      onClick={() => toggleRoadmapTask(task.id)}
                      aria-label={`Đánh dấu hoàn thành ${task.title}`}
                      className="mt-0.5 text-[var(--text-muted)] hover:text-[var(--accent)] cursor-pointer shrink-0"
                    >
                      {done ? (
                        <CheckCircle2 className="w-5 h-5 text-[var(--positive)] ui-pop" />
                      ) : (
                        <Circle className="w-5 h-5" />
                      )}
                    </button>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={`ui-chip ${cat.hue}`}>
                          <CatIcon />
                          {cat.label}
                        </span>
                        <span className="ui-chip font-mono tabular-nums">
                          <Clock />
                          {task.minutes}p
                        </span>
                        {isNext && (
                          <span className="ui-chip hue-accent">Tiếp theo</span>
                        )}
                      </div>
                      <div
                        className={`text-sm font-semibold ${
                          done
                            ? 'line-through text-[var(--text-muted)]'
                            : 'text-[var(--text-primary)]'
                        }`}
                      >
                        {task.title}
                      </div>
                      <div className="text-xs text-[var(--text-secondary)]">
                        {task.description}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => navigateTo(task.targetNav)}
                    className={`${
                      isNext ? 'ui-btn-primary' : 'ui-btn-secondary'
                    } shrink-0 h-8 px-3 rounded-lg text-xs font-medium cursor-pointer`}
                  >
                    {isNext ? 'Bắt đầu' : 'Mở bài'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Module Progress Snapshot */}
        <div className="lg:col-span-4 ui-card rounded-xl p-5 flex flex-col justify-between space-y-5">
          <div className="space-y-5">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Tổng quan kỹ năng
            </h2>

            <div className="hue-green space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[var(--text-secondary)]">
                  Ngữ pháp B1–B2
                </span>
                <span className="font-mono font-semibold tabular-nums hue-text">
                  {grammarCompletionPercent}%
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[var(--bg-raised)] overflow-hidden">
                <div
                  className="h-full w-full hue-fill transition-transform duration-300 ease-[var(--ease-out)] origin-left"
                  style={{ transform: `scaleX(${grammarCompletionPercent / 100})` }}
                />
              </div>
              {nextUnfinishedGrammar && (
                <button
                  onClick={() =>
                    navigateTo({ tab: 'grammar', itemId: nextUnfinishedGrammar.id })
                  }
                  className="text-xs font-medium hue-text hover:underline cursor-pointer text-left"
                >
                  Tiếp theo: {nextUnfinishedGrammar.title} →
                </button>
              )}
            </div>

            <div className="hue-amber space-y-2 pt-4 border-t border-[var(--border-hairline)]">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[var(--text-secondary)]">
                  4 Kỹ năng VSTEP
                </span>
                <span className="font-mono font-semibold tabular-nums hue-text">
                  {skillsCompletionPercent}%
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[var(--bg-raised)] overflow-hidden">
                <div
                  className="h-full w-full hue-fill transition-transform duration-300 ease-[var(--ease-out)] origin-left"
                  style={{ transform: `scaleX(${skillsCompletionPercent / 100})` }}
                />
              </div>
              {nextUnfinishedSkill && (
                <button
                  onClick={() =>
                    navigateTo({
                      tab: 'skills',
                      itemId: nextUnfinishedSkill.id,
                      mode: nextUnfinishedSkill.skill,
                    })
                  }
                  className="text-xs font-medium hue-text hover:underline cursor-pointer text-left"
                >
                  Tiếp theo: {nextUnfinishedSkill.partLabel} →
                </button>
              )}
            </div>
          </div>

          <div className="ui-raised rounded-lg p-3 text-xs text-[var(--text-secondary)] leading-relaxed">
            <span className="font-semibold text-[var(--text-primary)]">
              Mẹo nhớ lâu:
            </span>{' '}
            Sau mỗi chặng 10 thẻ,{' '}
            <mark className="ui-mark">làm ngay Mini-Quiz</mark> để nhớ lâu gấp đôi.
          </div>
        </div>
      </div>

      {/* Interactive 14-Day Roadmap */}
      <RoadmapView />
    </div>
  );
};
