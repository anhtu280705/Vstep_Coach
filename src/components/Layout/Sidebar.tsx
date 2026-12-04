import React, { useState } from 'react';
import {
  BookOpen,
  Cloud,
  Compass,
  Flame,
  GraduationCap,
  Layers,
  LogIn,
  Menu,
  Moon,
  Settings,
  Sun,
  Wind,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { TabId } from '../../types';
import { FocusMusicControl } from './FocusMusicControl';

const NAV_ITEMS: { id: TabId; label: string; shortLabel: string; icon: React.ReactNode }[] = [
  {
    id: 'dashboard',
    label: 'Lộ trình 14 ngày',
    shortLabel: 'Lộ trình',
    icon: <Compass className="w-4 h-4 shrink-0" />,
  },
  {
    id: 'vocab',
    label: 'Từ vựng Flashcard',
    shortLabel: 'Từ vựng',
    icon: <Layers className="w-4 h-4 shrink-0" />,
  },
  {
    id: 'grammar',
    label: 'Ngữ pháp B1–B2',
    shortLabel: 'Ngữ pháp',
    icon: <BookOpen className="w-4 h-4 shrink-0" />,
  },
  {
    id: 'skills',
    label: '4 Kỹ năng VSTEP',
    shortLabel: '4 Kỹ năng',
    icon: <GraduationCap className="w-4 h-4 shrink-0" />,
  },
  {
    id: 'settings',
    label: 'Cài đặt & Sao lưu',
    shortLabel: 'Cài đặt',
    icon: <Settings className="w-4 h-4 shrink-0" />,
  },
];

export const Sidebar: React.FC = () => {
  const {
    state,
    activeTab,
    setActiveTab,
    updateSettings,
    dueWordsToday,
    streak,
    currentRoadmapDay,
    daysUntilExam,
    roadmapCompletionPercent,
  } = useApp();
  const { user, syncStatus, setAuthModalOpen } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isDark = state.settings.theme === 'dark';

  const toggleTheme = () => {
    updateSettings({ theme: isDark ? 'light' : 'dark' });
  };

  const handleSelect = (id: TabId) => {
    setActiveTab(id);
    setMobileOpen(false);
  };

  const renderSidebarBody = () => (
    <div className="flex flex-col h-full justify-between p-4">
      <div className="space-y-5">
        {/* Brand */}
        <div className="flex items-center gap-3 px-2 pt-1">
          <div className="w-8 h-8 rounded-lg bg-[var(--accent)] text-[var(--accent-text)] flex items-center justify-center font-semibold text-sm shrink-0">
            T
          </div>
          <div className="min-w-0">
            <div className="font-semibold text-[var(--text-primary)] leading-tight text-base">
              ATUS Coach
            </div>
            <p className="text-xs text-[var(--text-muted)]">Mục tiêu B1–B2 · 14 ngày</p>
          </div>
        </div>

        {/* Countdown Hero Card */}
        <div className="ui-hero hue-accent rounded-xl p-3 space-y-2">
          <div className="flex items-baseline gap-1.5">
            {daysUntilExam > 0 ? (
              <>
                <span className="text-2xl font-semibold font-mono tabular-nums text-[var(--accent)] leading-none">
                  {daysUntilExam}
                </span>
                <span className="text-xs text-[var(--text-secondary)]">
                  ngày đến kỳ thi
                </span>
              </>
            ) : (
              <span className="text-sm font-semibold text-[var(--accent)]">
                {daysUntilExam === 0 ? 'Hôm nay thi' : 'Đã qua ngày thi'}
              </span>
            )}
          </div>

          <div className="w-full h-1 rounded-full bg-[var(--bg-raised)] overflow-hidden">
            <div
              className="h-full w-full bg-[var(--accent)] transition-transform duration-300 ease-[var(--ease-out)] origin-left"
              style={{ transform: `scaleX(${roadmapCompletionPercent / 100})` }}
            />
          </div>

          <div className="flex items-center justify-between text-xs font-mono tabular-nums text-[var(--text-muted)]">
            <span>Ngày {currentRoadmapDay}/14</span>
            <span>{roadmapCompletionPercent}%</span>
          </div>

          {streak > 0 && (
            <div className="flex items-center gap-1.5 hue-orange hue-text text-xs font-medium pt-0.5">
              <Flame className="w-3.5 h-3.5 shrink-0" />
              <span className="font-mono tabular-nums">{streak} ngày liên tiếp</span>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`relative w-full h-9 flex items-center justify-between gap-3 px-3 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)] border border-transparent'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)] border border-transparent'
                }`}
              >
                {active && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r bg-[var(--accent)]" />
                )}
                <span className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={
                      active ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                    }
                  >
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'vocab' && dueWordsToday.length > 0 && (
                  <span className="ui-chip hue-pink font-mono tabular-nums shrink-0">
                    {dueWordsToday.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom utility toggles */}
      <div className="pt-3 border-t border-[var(--border-hairline)] space-y-1">
        <button
          onClick={() => {
            setAuthModalOpen(true);
            setMobileOpen(false);
          }}
          className="w-full h-9 flex items-center justify-between px-3 rounded-lg text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2.5 min-w-0">
            {user ? (
              <Cloud className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
            ) : (
              <LogIn className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
            )}
            <span className="truncate">
              {user ? user.email?.split('@')[0] : 'Đăng nhập / Đồng bộ'}
            </span>
          </span>
          <span className="flex items-center gap-1.5 text-xs font-mono text-[var(--text-muted)] shrink-0">
            {user && (
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  syncStatus === 'error'
                    ? 'bg-[var(--negative)]'
                    : 'bg-[var(--positive)]'
                }`}
              />
            )}
            <span>{user ? (syncStatus === 'syncing' ? 'Sync' : 'Cloud') : 'Mở'}</span>
          </span>
        </button>

        <button
          onClick={() => updateSettings({ showDragon: !state.settings.showDragon })}
          className="w-full h-9 flex items-center justify-between px-3 rounded-lg text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2.5">
            <Wind className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
            <span>Shin đồng hành</span>
          </span>
          <span
            className={`text-xs font-mono ${
              state.settings.showDragon
                ? 'text-[var(--accent)]'
                : 'text-[var(--text-muted)]'
            }`}
          >
            {state.settings.showDragon ? 'Bật' : 'Tắt'}
          </span>
        </button>

        <FocusMusicControl />

        <button
          onClick={toggleTheme}
          className="w-full h-9 flex items-center justify-between px-3 rounded-lg text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2.5">
            {isDark ? (
              <Sun className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
            ) : (
              <Moon className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
            )}
            <span>Giao diện</span>
          </span>
          <span className="text-xs font-mono text-[var(--text-muted)]">
            {isDark ? 'Tối' : 'Sáng'}
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block relative z-20 w-64 shrink-0 border-r border-[var(--border-hairline)] bg-[var(--bg-sidebar)] sticky top-0 h-screen">
        {renderSidebarBody()}
      </aside>

      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-30 bg-[var(--bg-sidebar)] border-b border-[var(--border-hairline)] px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[var(--accent)] text-[var(--accent-text)] flex items-center justify-center font-semibold text-xs">
            T
          </div>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-[var(--text-primary)] text-sm">
              ATUS Coach
            </span>
            <span className="ui-chip hue-blue font-mono tabular-nums">
              Ngày {currentRoadmapDay}/14
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setAuthModalOpen(true)}
            aria-label="Tài khoản và đồng bộ"
            className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] cursor-pointer"
          >
            {user ? (
              <Cloud className="w-4 h-4 text-[var(--positive)]" />
            ) : (
              <LogIn className="w-4 h-4" />
            )}
          </button>
          <button
            onClick={toggleTheme}
            aria-label="Đổi giao diện Sáng/Tối"
            className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Mở menu"
            className="p-2 rounded-lg text-[var(--text-primary)] hover:bg-[var(--bg-raised)] cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <div
            className="relative w-64 max-w-[85vw] bg-[var(--bg-sidebar)] border-r border-[var(--border-hairline)] h-full z-50"
            style={{ boxShadow: 'var(--shadow-float)' }}
          >
            {renderSidebarBody()}
          </div>
        </div>
      )}

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[var(--bg-sidebar)] border-t border-[var(--border-hairline)] grid grid-cols-5 px-1 py-1.5">
        {NAV_ITEMS.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleSelect(item.id)}
              className={`relative flex flex-col items-center justify-center py-1 rounded-lg text-xs font-medium cursor-pointer ${
                active ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
              }`}
            >
              {item.icon}
              <span className="mt-0.5 truncate max-w-full px-1">{item.shortLabel}</span>
              {item.id === 'vocab' && dueWordsToday.length > 0 && (
                <span className="absolute top-1 right-3 w-1.5 h-1.5 rounded-full bg-[var(--hue-pink)]" />
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
};
