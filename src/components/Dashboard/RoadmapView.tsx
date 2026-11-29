import React, { useState } from 'react';
import { Check, CheckCircle2, Circle, Clock } from 'lucide-react';
import { ROADMAP_DAYS } from '../../data/roadmapData';
import { useApp } from '../../context/AppContext';
import { RoadmapTask } from '../../types';
import { addDays, formatDisplayDate } from '../../utils/date';
import { CATEGORY_STYLE } from './categoryStyle';

export const RoadmapView: React.FC = () => {
  const {
    state,
    currentRoadmapDay,
    toggleRoadmapTask,
    navigateTo,
    allWords,
    dueWordsToday,
  } = useApp();
  const [selectedDay, setSelectedDay] = useState<number>(currentRoadmapDay);

  const dayPlan = ROADMAP_DAYS.find((d) => d.day === selectedDay) ?? ROADMAP_DAYS[0];
  const dayDateStr = addDays(state.settings.startDate, dayPlan.day - 1);
  const isViewingToday = dayPlan.day === currentRoadmapDay;

  const getTaskLiveHint = (task: RoadmapTask): string | null => {
    const { tab, itemId, mode } = task.targetNav;
    if (tab === 'vocab') {
      if (mode === 'srs') {
        return dueWordsToday.length > 0
          ? `${dueWordsToday.length} từ đến hạn`
          : 'Sạch thẻ đến hạn';
      }
      if (itemId) {
        const topicWords = allWords.filter((w) => w.topicId === itemId);
        const mastered = topicWords.filter(
          (w) => state.vocabProgress[w.id]?.status === 'mastered'
        ).length;
        return `${mastered}/${topicWords.length} từ thuộc`;
      }
    }
    if (tab === 'grammar' && itemId) {
      const gp = state.grammarProgress[itemId];
      if (!gp || gp.attempts === 0) return 'Chưa làm bài tập';
      return `Cao nhất ${gp.bestScore}%${gp.completed ? ' · Đã đạt' : ''}`;
    }
    if (tab === 'skills' && itemId) {
      const sp = state.skillProgress[itemId];
      if (sp?.mastered) return 'Đã nắm vững';
    }
    return null;
  };

  const renderWeekGrid = (week: 1 | 2, title: string) => {
    const days = ROADMAP_DAYS.filter((d) => d.week === week);
    const totalTasksInWeek = days.reduce((acc, d) => acc + d.tasks.length, 0);
    const doneTasksInWeek = days.reduce(
      (acc, d) =>
        acc + d.tasks.filter((t) => state.roadmapCompletedTasks[t.id]).length,
      0
    );

    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="text-xs font-medium text-[var(--text-secondary)]">
            {title}
          </div>
          <span className="ui-chip font-mono tabular-nums">
            {doneTasksInWeek}/{totalTasksInWeek}
          </span>
        </div>
        <div className="grid grid-cols-7 gap-2">
          {days.map((d) => {
            const doneCount = d.tasks.filter(
              (t) => state.roadmapCompletedTasks[t.id]
            ).length;
            const isAllDone = doneCount === d.tasks.length;
            const isStarted = doneCount > 0 && !isAllDone;
            const isSelected = d.day === selectedDay;
            const isToday = d.day === currentRoadmapDay;

            let tileCls =
              'bg-[var(--bg-card)] border-[var(--border-hairline)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]';
            if (isToday) {
              tileCls =
                'bg-[var(--accent)] text-[var(--accent-text)] border-[var(--accent)]';
            } else if (isAllDone) {
              tileCls =
                'bg-[var(--positive-soft)] border-[var(--positive)] text-[var(--positive)]';
            }

            return (
              <button
                key={d.day}
                onClick={() => setSelectedDay(d.day)}
                className={`relative rounded-lg p-2 text-center border transition-colors cursor-pointer ${tileCls} ${
                  isSelected && !isToday ? 'ui-next' : ''
                }`}
              >
                {isStarted && !isToday && (
                  <span
                    title="Đang làm dở"
                    className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[var(--hue-amber)]"
                  />
                )}
                <div className="text-xs font-mono font-semibold tabular-nums">
                  N{d.day}
                </div>
                <div
                  className={`text-xs font-mono tabular-nums mt-0.5 ${
                    isToday
                      ? 'opacity-80'
                      : isAllDone
                      ? 'text-[var(--positive)]'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  {isAllDone ? (
                    <Check className="w-3.5 h-3.5 mx-auto" />
                  ) : (
                    `${doneCount}/${d.tasks.length}`
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const completedInDay = dayPlan.tasks.filter(
    (t) => state.roadmapCompletedTasks[t.id]
  ).length;
  const nextTaskIdx = isViewingToday
    ? dayPlan.tasks.findIndex((t) => !state.roadmapCompletedTasks[t.id])
    : -1;

  return (
    <section className="ui-card rounded-xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            Lộ trình ôn thi 14 ngày
          </h2>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            Chọn từng ngày để xem nhiệm vụ và chuyển thẳng tới bài học tương ứng
          </p>
        </div>
        {!isViewingToday && (
          <button
            onClick={() => setSelectedDay(currentRoadmapDay)}
            className="ui-btn-secondary self-start sm:self-auto h-8 text-xs font-medium px-3 rounded-lg cursor-pointer"
          >
            Về hôm nay (Ngày {currentRoadmapDay})
          </button>
        )}
      </div>

      {/* 14-day selector */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {renderWeekGrid(1, 'Tuần 1 (Ngày 1–7) · Xây nền')}
        {renderWeekGrid(2, 'Tuần 2 (Ngày 8–14) · Bứt tốc')}
      </div>

      {/* Selected Day Card */}
      <div className="ui-raised rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="ui-chip hue-accent font-mono tabular-nums">
                Ngày {dayPlan.day}/14
              </span>
              {isViewingToday && <span className="ui-chip hue-blue">Hôm nay</span>}
              <span className="text-[var(--text-muted)]">
                {formatDisplayDate(dayDateStr)} · {dayPlan.phaseLabel}
              </span>
            </div>
            <h3 className="text-base font-semibold text-[var(--text-primary)] mt-1.5">
              {dayPlan.focusTitle}
            </h3>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-[var(--text-muted)] shrink-0">
            <span className="ui-chip">{dayPlan.totalMinutes}p</span>
            <span className="ui-chip hue-green">
              {completedInDay}/{dayPlan.tasks.length} hoàn thành
            </span>
          </div>
        </div>

        {/* Tasks */}
        <div className="space-y-2.5">
          {dayPlan.tasks.map((task, idx) => {
            const done = Boolean(state.roadmapCompletedTasks[task.id]);
            const isNext = idx === nextTaskIdx;
            const cat = CATEGORY_STYLE[task.category];
            const CatIcon = cat.Icon;
            const liveHint = getTaskLiveHint(task);

            return (
              <div
                key={task.id}
                className={`relative overflow-hidden ui-card rounded-xl p-3.5 pl-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                  isNext ? 'ui-next' : ''
                } ${done ? 'bg-[var(--positive-soft)]' : ''}`}
              >
                <span
                  className={`absolute left-0 inset-y-0 w-1 ${cat.hue} hue-fill`}
                />

                <div className="flex items-start gap-3">
                  <button
                    onClick={() => toggleRoadmapTask(task.id)}
                    aria-label={`Đánh dấu hoàn thành ${task.title}`}
                    className="mt-0.5 text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors cursor-pointer shrink-0"
                  >
                    {done ? (
                      <CheckCircle2 className="w-5 h-5 text-[var(--positive)] ui-pop" />
                    ) : (
                      <Circle className="w-5 h-5" />
                    )}
                  </button>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={`ui-chip ${cat.hue}`}>
                        <CatIcon />
                        {cat.label}
                      </span>
                      <span className="ui-chip font-mono tabular-nums">
                        <Clock />
                        {task.minutes}p
                      </span>
                      {liveHint && <span className="ui-chip">{liveHint}</span>}
                      {isNext && <span className="ui-chip hue-accent">Tiếp theo</span>}
                    </div>
                    <h4
                      className={`text-sm font-semibold ${
                        done
                          ? 'line-through text-[var(--text-muted)]'
                          : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {task.title}
                    </h4>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      {task.description}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => navigateTo(task.targetNav)}
                  className={`${
                    isNext ? 'ui-btn-primary' : 'ui-btn-secondary'
                  } self-end sm:self-center shrink-0 h-8 px-3 rounded-lg text-xs font-medium cursor-pointer`}
                >
                  {isNext ? 'Bắt đầu' : 'Học ngay'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
