import React from 'react';
import { ArrowRight, CheckCircle2, Circle, RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ROADMAP_DAYS } from '../../data/roadmapData';
import { GRAMMAR_TOPICS } from '../../data/grammarData';
import { SKILL_GUIDES } from '../../data/skillsData';
import { RoadmapView } from './RoadmapView';
import { StudyFocusBar } from './StudyFocusBar';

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

  return (
    <div className="space-y-6">
      {/* Quiet Header */}
      <header className="pb-6 border-b border-[var(--border-hairline)] flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-xs font-mono tabular-nums text-[var(--text-muted)]">
            Ngày {currentRoadmapDay}/14 · {countdownLabel}
          </div>
          <h1 className="text-2xl sm:text-[28px] leading-tight font-medium text-[var(--text-primary)]">
            Kế hoạch ôn thi VSTEP hôm nay
          </h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-2xl">
            {todayPlan.focusTitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {dueWordsToday.length > 0 && (
            <button
              onClick={() => navigateTo({ tab: 'vocab', mode: 'srs' })}
              className="ui-btn-secondary h-9 inline-flex items-center gap-2 px-4 rounded-lg text-sm font-medium cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-[var(--text-muted)]" />
              <span className="font-mono tabular-nums">Ôn {dueWordsToday.length} từ SRS</span>
            </button>
          )}
          <button
            onClick={() => navigateTo(todayPlan.tasks[0].targetNav)}
            className="ui-btn-primary h-9 inline-flex items-center gap-2 px-4 rounded-lg text-sm font-medium cursor-pointer"
          >
            <span>Bắt đầu học hôm nay</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* 2-hour Focus Timer & Today's Time Progress */}
      <StudyFocusBar
        dayNumber={todayPlan.day}
        doneMinutes={todayDoneMinutes}
        totalMinutes={todayPlan.totalMinutes}
      />

      {/* 4 Stat Cards (numbers only, uniform height, 1 accent highlight) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="ui-card rounded-xl p-5 flex flex-col justify-between gap-2">
          <div className="text-xs text-[var(--text-secondary)]">Từ vựng đã thuộc</div>
          <div className="text-[28px] leading-none font-medium font-mono tabular-nums text-[var(--text-primary)]">
            {masteredWordsCount}
            <span className="text-sm text-[var(--text-muted)]">/{allWords.length}</span>
          </div>
          <div className="text-xs text-[var(--text-muted)] font-mono tabular-nums">
            Đang học {learningWordsCount} từ
          </div>
        </div>

        <div className="ui-card rounded-xl p-5 flex flex-col justify-between gap-2">
          <div className="text-xs text-[var(--text-secondary)]">Cần ôn hôm nay (SRS)</div>
          <div
            className={`text-[28px] leading-none font-medium font-mono tabular-nums ${
              dueWordsToday.length > 0
                ? 'text-[var(--accent)]'
                : 'text-[var(--text-primary)]'
            }`}
          >
            {dueWordsToday.length}
          </div>
          <div className="text-xs">
            {dueWordsToday.length > 0 ? (
              <button
                onClick={() => navigateTo({ tab: 'vocab', mode: 'srs' })}
                className="font-medium text-[var(--accent)] hover:underline cursor-pointer"
              >
                Ôn ngay đến hạn
              </button>
            ) : (
              <span className="text-[var(--positive)]">Sạch thẻ đến hạn</span>
            )}
          </div>
        </div>

        <div className="ui-card rounded-xl p-5 flex flex-col justify-between gap-2">
          <div className="text-xs text-[var(--text-secondary)]">Chuỗi ngày học</div>
          <div className="text-[28px] leading-none font-medium font-mono tabular-nums text-[var(--text-primary)]">
            {streak}
            <span className="text-sm text-[var(--text-muted)]"> ngày</span>
          </div>
          <div className="text-xs text-[var(--text-muted)]">
            {streak > 0 ? 'Duy trì nhịp học ổn định' : 'Học 1 thẻ để mở chuỗi'}
          </div>
        </div>

        <div className="ui-card rounded-xl p-5 flex flex-col justify-between gap-2">
          <div className="text-xs text-[var(--text-secondary)]">Tiến độ 14 ngày</div>
          <div className="text-[28px] leading-none font-medium font-mono tabular-nums text-[var(--text-primary)]">
            {roadmapCompletionPercent}%
          </div>
          <div className="text-xs text-[var(--text-muted)] font-mono tabular-nums">
            Ngày {currentRoadmapDay}/14 lộ trình
          </div>
        </div>
      </div>

      {/* Today's Checklist & Module Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 ui-card rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-medium text-[var(--text-primary)]">
                Việc cần hoàn thành hôm nay (Ngày {todayPlan.day}/14)
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {todayAllDone
                  ? 'Đã hoàn thành toàn bộ mục tiêu hôm nay'
                  : `Đã xong ${todayDoneCount}/${todayPlan.tasks.length} đầu việc · Ước tính ${todayPlan.totalMinutes} phút`}
              </p>
            </div>
            <span
              className={`font-mono text-xs tabular-nums ${
                todayAllDone ? 'text-[var(--positive)]' : 'text-[var(--text-muted)]'
              }`}
            >
              {todayDoneCount}/{todayPlan.tasks.length} xong
            </span>
          </div>

          <div className="space-y-2">
            {todayPlan.tasks.map((task) => {
              const done = Boolean(state.roadmapCompletedTasks[task.id]);
              return (
                <div
                  key={task.id}
                  className={`flex items-center justify-between gap-3 p-3 rounded-lg border transition-colors ${
                    done
                      ? 'bg-[var(--positive-soft)] border-[var(--border-hairline)]'
                      : 'bg-[var(--bg-raised)] border-[var(--border-hairline)]'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <button
                      onClick={() => toggleRoadmapTask(task.id)}
                      aria-label={`Đánh dấu hoàn thành ${task.title}`}
                      className="mt-0.5 text-[var(--text-muted)] hover:text-[var(--accent)] cursor-pointer shrink-0"
                    >
                      {done ? (
                        <CheckCircle2 className="w-4 h-4 text-[var(--positive)]" />
                      ) : (
                        <Circle className="w-4 h-4" />
                      )}
                    </button>
                    <div className="min-w-0">
                      <div
                        className={`text-sm font-medium ${
                          done
                            ? 'line-through text-[var(--text-muted)]'
                            : 'text-[var(--text-primary)]'
                        }`}
                      >
                        {task.title}
                      </div>
                      <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                        <span className="font-mono tabular-nums">{task.minutes}p</span> ·{' '}
                        {task.description}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => navigateTo(task.targetNav)}
                    className="ui-btn-secondary shrink-0 h-8 px-3 rounded-lg text-xs font-medium cursor-pointer"
                  >
                    Mở bài
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Module Progress Snapshot */}
        <div className="lg:col-span-4 ui-card rounded-xl p-5 flex flex-col justify-between space-y-5">
          <div className="space-y-5">
            <h2 className="text-base font-medium text-[var(--text-primary)]">
              Tổng quan kỹ năng
            </h2>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[var(--text-secondary)]">
                  Ngữ pháp B1–B2
                </span>
                <span className="font-mono font-medium tabular-nums text-[var(--text-primary)]">
                  {grammarCompletionPercent}%
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[var(--bg-raised)] overflow-hidden">
                <div
                  className="h-full w-full bg-[var(--accent)] transition-transform duration-300 ease-[var(--ease-out)] origin-left"
                  style={{ transform: `scaleX(${grammarCompletionPercent / 100})` }}
                />
              </div>
              {nextUnfinishedGrammar && (
                <button
                  onClick={() =>
                    navigateTo({ tab: 'grammar', itemId: nextUnfinishedGrammar.id })
                  }
                  className="text-xs text-[var(--accent)] hover:underline cursor-pointer text-left"
                >
                  Tiếp theo: {nextUnfinishedGrammar.title}
                </button>
              )}
            </div>

            <div className="space-y-2 pt-4 border-t border-[var(--border-hairline)]">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[var(--text-secondary)]">
                  4 Kỹ năng VSTEP
                </span>
                <span className="font-mono font-medium tabular-nums text-[var(--text-primary)]">
                  {skillsCompletionPercent}%
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[var(--bg-raised)] overflow-hidden">
                <div
                  className="h-full w-full bg-[var(--accent)] transition-transform duration-300 ease-[var(--ease-out)] origin-left"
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
                  className="text-xs text-[var(--accent)] hover:underline cursor-pointer text-left"
                >
                  Tiếp theo: {nextUnfinishedSkill.partLabel}
                </button>
              )}
            </div>
          </div>

          <div className="ui-raised rounded-lg p-3 text-xs text-[var(--text-secondary)] leading-relaxed">
            <span className="font-medium text-[var(--text-primary)]">Mẹo nhớ lâu:</span> Sau
            khi hoàn thành mỗi chặng 10 thẻ Flashcard, làm ngay Mini-Quiz để củng cố trí nhớ.
          </div>
        </div>
      </div>

      {/* Interactive 14-Day Roadmap */}
      <RoadmapView />
    </div>
  );
};
