import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Circle } from 'lucide-react';
import { ROADMAP_DAYS } from '../../data/roadmapData';
import { useApp } from '../../context/AppContext';
import { RoadmapCategory, RoadmapTask } from '../../types';
import { addDays, formatDisplayDate } from '../../utils/date';

const CATEGORY_META: Record<RoadmapCategory, { label: string; dotColor: string }> = {
  vocab: {
    label: 'Từ vựng',
    dotColor: 'var(--accent)',
  },
  grammar: {
    label: 'Ngữ pháp',
    dotColor: 'var(--positive)',
  },
  skills: {
    label: '4 Kỹ năng',
    dotColor: 'var(--warning)',
  },
  review: {
    label: 'Ôn tập SRS',
    dotColor: 'var(--text-muted)',
  },
};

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

  const getTaskLiveHint = (task: RoadmapTask): string | null => {
    const { tab, itemId, mode } = task.targetNav;
    if (tab === 'vocab') {
      if (mode === 'srs') {
        return dueWordsToday.length > 0
          ? `${dueWordsToday.length} từ đến hạn ôn`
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
    return (
      <div className="space-y-2">
        <div className="text-xs font-medium text-[var(--text-secondary)]">{title}</div>
        <div className="grid grid-cols-7 gap-2">
          {days.map((d) => {
            const doneCount = d.tasks.filter(
              (t) => state.roadmapCompletedTasks[t.id]
            ).length;
            const isAllDone = doneCount === d.tasks.length;
            const isSelected = d.day === selectedDay;
            const isToday = d.day === currentRoadmapDay;

            return (
              <button
                key={d.day}
                onClick={() => setSelectedDay(d.day)}
                className={`relative rounded-lg p-2 text-center border transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                    : isAllDone
                    ? 'border-[var(--border-hairline)] bg-[var(--positive-soft)] text-[var(--text-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-card)] hover:border-[var(--border-strong)] text-[var(--text-secondary)]'
                }`}
              >
                {isToday && (
                  <span
                    title="Ngày hôm nay"
                    className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[var(--accent)]"
                  />
                )}
                <div className="text-xs font-mono font-medium tabular-nums">N{d.day}</div>
                <div
                  className={`text-xs font-mono tabular-nums mt-0.5 ${
                    isSelected
                      ? 'text-[var(--accent)]'
                      : isAllDone
                      ? 'text-[var(--positive)]'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  {doneCount}/{d.tasks.length}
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

  return (
    <section className="ui-card rounded-xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-medium text-[var(--text-primary)]">
            Lộ trình ôn thi 14 ngày
          </h2>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            Chọn từng ngày để xem nhiệm vụ và chuyển thẳng tới bài học tương ứng
          </p>
        </div>
        {selectedDay !== currentRoadmapDay && (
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
        {renderWeekGrid(1, 'Tuần 1 (Ngày 1–7) · Xây nền Từ vựng, Ngữ pháp & Nghe/Đọc')}
        {renderWeekGrid(2, 'Tuần 2 (Ngày 8–14) · Bứt tốc Writing, Speaking & Tổng duyệt')}
      </div>

      {/* Selected Day Card */}
      <div className="ui-raised rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono font-medium tabular-nums text-[var(--accent)]">
                Ngày {dayPlan.day}/14
              </span>
              {dayPlan.day === currentRoadmapDay && (
                <span className="text-[var(--text-primary)] font-medium">· Hôm nay</span>
              )}
              <span className="text-[var(--text-muted)]">
                · {formatDisplayDate(dayDateStr)} · {dayPlan.phaseLabel}
              </span>
            </div>
            <h3 className="text-base font-medium text-[var(--text-primary)] mt-1">
              {dayPlan.focusTitle}
            </h3>
          </div>
          <div className="flex items-center gap-3 text-xs font-mono tabular-nums text-[var(--text-muted)] shrink-0">
            <span>{dayPlan.totalMinutes}p</span>
            <span className="text-[var(--text-primary)] font-medium">
              {completedInDay}/{dayPlan.tasks.length} hoàn thành
            </span>
          </div>
        </div>

        {/* Tasks */}
        <div className="space-y-2">
          {dayPlan.tasks.map((task) => {
            const done = Boolean(state.roadmapCompletedTasks[task.id]);
            const cat = CATEGORY_META[task.category];
            const liveHint = getTaskLiveHint(task);

            return (
              <div
                key={task.id}
                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-lg border transition-colors ${
                  done
                    ? 'bg-[var(--positive-soft)] border-[var(--border-hairline)]'
                    : 'bg-[var(--bg-card)] border-[var(--border-hairline)]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => toggleRoadmapTask(task.id)}
                    aria-label={`Đánh dấu hoàn thành ${task.title}`}
                    className="mt-0.5 text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors cursor-pointer shrink-0"
                  >
                    {done ? (
                      <CheckCircle2 className="w-4 h-4 text-[var(--positive)]" />
                    ) : (
                      <Circle className="w-4 h-4" />
                    )}
                  </button>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text-secondary)]">
                        <span
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: cat.dotColor }}
                        />
                        {cat.label}
                      </span>
                      <span className="font-mono tabular-nums text-[var(--text-muted)]">
                        {task.minutes}p
                      </span>
                      {liveHint && (
                        <span className="font-mono text-[var(--text-muted)]">
                          · {liveHint}
                        </span>
                      )}
                    </div>
                    <h4
                      className={`text-sm font-medium ${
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
                  className="ui-btn-secondary self-end sm:self-center shrink-0 h-8 inline-flex items-center gap-1.5 px-3 rounded-lg text-xs font-medium cursor-pointer"
                >
                  Học ngay
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
