import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Cloud,
  Download,
  LogIn,
  Moon,
  RefreshCw,
  RotateCcw,
  Sun,
  Upload,
  Volume2,
  Wind,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { TtsAccent, TtsRate } from '../../types';
import { addDays, getTodayStr } from '../../utils/date';
import { speakText } from '../../utils/tts';

export const SettingsView: React.FC = () => {
  const {
    state,
    currentRoadmapDay,
    daysUntilExam,
    updateSettings,
    exportData,
    importData,
    resetData,
  } = useApp();
  const { user, syncStatus, setAuthModalOpen, syncNow } = useAuth();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMsg, setStatusMsg] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleExport = () => {
    const json = exportData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `atus-coach-backup-${getTodayStr()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg({
      type: 'success',
      text: 'Đã tải xuống tệp sao lưu JSON tiến độ học tập.',
    });
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result ?? '');
      const res = importData(content);
      if (res.ok) {
        setStatusMsg({
          type: 'success',
          text: 'Khôi phục dữ liệu học tập thành công.',
        });
      } else {
        setStatusMsg({
          type: 'error',
          text: res.error ?? 'Tệp không hợp lệ.',
        });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleStartDateChange = (newStart: string) => {
    if (!newStart) return;
    updateSettings({
      startDate: newStart,
      examDate: addDays(newStart, 13),
    });
  };

  return (
    <div className="max-w-3xl space-y-6">
      <header className="pb-5 border-b border-[var(--border-hairline)]">
        <h1 className="text-2xl sm:text-[28px] leading-tight font-medium text-[var(--text-primary)]">
          Cài đặt &amp; Sao lưu tiến độ
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Tùy chỉnh lịch thi 14 ngày, giọng đọc phát âm và sao lưu trạng thái học tập
        </p>
      </header>

      {statusMsg && (
        <div
          className={`rounded-xl p-3.5 text-sm flex items-center gap-2 border ${
            statusMsg.type === 'success'
              ? 'bg-[var(--positive-soft)] border-[var(--border-hairline)] text-[var(--positive)]'
              : 'bg-[var(--negative-soft)] border-[var(--border-hairline)] text-[var(--negative)]'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Cloud Sync & Account */}
      <section className="ui-card rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="font-medium text-base text-[var(--text-primary)] flex items-center gap-2">
              <Cloud className="w-4 h-4 text-[var(--accent)]" />
              Tài khoản &amp; Đồng bộ đám mây (PC ↔ Điện thoại)
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              {user
                ? `Đang đăng nhập: ${user.email} · Trạng thái: ${
                    syncStatus === 'synced'
                      ? 'Đã đồng bộ'
                      : syncStatus === 'syncing'
                      ? 'Đang đồng bộ'
                      : syncStatus === 'error'
                      ? 'Lỗi đồng bộ'
                      : 'Sẵn sàng'
                  }`
                : 'Đăng nhập bằng email để tự động lưu và đồng bộ tiến độ giữa nhiều thiết bị.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {user && (
              <button
                onClick={() => void syncNow()}
                disabled={syncStatus === 'syncing'}
                className="ui-btn-secondary h-9 inline-flex items-center gap-1.5 px-3.5 rounded-lg text-xs font-medium cursor-pointer"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`}
                />
                Đồng bộ ngay
              </button>
            )}
            <button
              onClick={() => setAuthModalOpen(true)}
              className="ui-btn-primary h-9 inline-flex items-center gap-1.5 px-4 rounded-lg text-xs sm:text-sm font-medium cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              {user ? 'Quản lý tài khoản' : 'Đăng nhập / Kết nối Supabase'}
            </button>
          </div>
        </div>
      </section>

      {/* Schedule Settings */}
      <section className="ui-card rounded-xl p-5 sm:p-6 space-y-4">
        <h2 className="font-medium text-base text-[var(--text-primary)] flex items-center gap-2">
          <Calendar className="w-4 h-4 text-[var(--accent)]" />
          Lịch ôn thi 2 tuần (14 ngày)
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Ngày bắt đầu lộ trình (Ngày 1)
            </label>
            <input
              type="date"
              value={state.settings.startDate}
              onChange={(e) => handleStartDateChange(e.target.value)}
              className="ui-input w-full h-9 px-3 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Ngày thi dự kiến
            </label>
            <input
              type="date"
              value={state.settings.examDate}
              onChange={(e) => updateSettings({ examDate: e.target.value })}
              className="ui-input w-full h-9 px-3 text-sm font-mono"
            />
          </div>
        </div>

        <div className="ui-raised text-xs text-[var(--text-secondary)] rounded-lg px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <span>
            Tiến độ theo lịch:{' '}
            <span className="font-mono font-medium tabular-nums text-[var(--text-primary)]">
              Ngày {currentRoadmapDay}/14
            </span>
          </span>
          <span className="font-mono tabular-nums">
            {daysUntilExam >= 0
              ? `Còn ${daysUntilExam} ngày tới ngày thi`
              : 'Đã qua ngày thi dự kiến'}
          </span>
        </div>
      </section>

      {/* TTS & Appearance */}
      <section className="ui-card rounded-xl p-5 sm:p-6 space-y-5">
        <h2 className="font-medium text-base text-[var(--text-primary)] flex items-center gap-2">
          <Volume2 className="w-4 h-4 text-[var(--accent)]" />
          Phát âm tự động (TTS) &amp; Giao diện
        </h2>

        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium text-[var(--text-primary)]">
              Tự động phát âm khi mở thẻ Flashcard mới
            </div>
            <div className="text-xs text-[var(--text-secondary)]">
              Ghi nhớ mặt chữ và cách phát âm cùng lúc.
            </div>
          </div>
          <button
            onClick={() => updateSettings({ autoSpeak: !state.settings.autoSpeak })}
            className={`h-8 px-3.5 rounded-lg text-xs font-medium cursor-pointer border transition-colors shrink-0 ${
              state.settings.autoSpeak
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-raised)] text-[var(--text-secondary)]'
            }`}
          >
            {state.settings.autoSpeak ? 'Đang bật' : 'Đang tắt'}
          </button>
        </div>

        <div className="flex items-center justify-between gap-4 pt-4 border-t border-[var(--border-hairline)]">
          <div>
            <div className="text-sm font-medium text-[var(--text-primary)] flex items-center gap-1.5">
              <Wind className="w-4 h-4 text-[var(--text-muted)]" />
              Nhân vật Shin đồng hành ở nền
            </div>
            <div className="text-xs text-[var(--text-secondary)]">
              Shin 2D cầm gối buồn ngủ tự đi quanh màn hình và đi theo con trỏ chuột khi di chuyển.
            </div>
          </div>
          <button
            onClick={() => updateSettings({ showDragon: !state.settings.showDragon })}
            className={`h-8 px-3.5 rounded-lg text-xs font-medium cursor-pointer border transition-colors shrink-0 ${
              state.settings.showDragon
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-raised)] text-[var(--text-secondary)]'
            }`}
          >
            {state.settings.showDragon ? 'Đang bật' : 'Đang tắt'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[var(--border-hairline)]">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Giọng đọc tiếng Anh
            </label>
            <select
              value={state.settings.ttsAccent}
              onChange={(e) =>
                updateSettings({ ttsAccent: e.target.value as TtsAccent })
              }
              className="ui-input w-full h-9 px-3 text-sm"
            >
              <option value="en-US">Anh – Mỹ (en-US)</option>
              <option value="en-GB">Anh – Anh (en-GB)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Tốc độ đọc
            </label>
            <select
              value={state.settings.ttsRate}
              onChange={(e) =>
                updateSettings({ ttsRate: Number(e.target.value) as TtsRate })
              }
              className="ui-input w-full h-9 px-3 text-sm"
            >
              <option value={0.75}>0.75x (Chậm, rõ từng âm)</option>
              <option value={1}>1.0x (Tốc độ tự nhiên)</option>
              <option value={1.15}>1.15x (Nhanh hơn)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            onClick={() =>
              speakText('Sustainable development is crucial for our future.', {
                accent: state.settings.ttsAccent,
                rate: state.settings.ttsRate,
              })
            }
            className="ui-btn-secondary h-9 inline-flex items-center gap-2 px-4 rounded-lg text-xs font-medium cursor-pointer"
          >
            <Volume2 className="w-4 h-4 text-[var(--accent)]" />
            Nghe thử giọng đọc hiện tại
          </button>

          <button
            onClick={() =>
              updateSettings({
                theme: state.settings.theme === 'dark' ? 'light' : 'dark',
              })
            }
            className="ui-btn-secondary h-9 inline-flex items-center gap-2 px-4 rounded-lg text-xs font-medium cursor-pointer"
          >
            {state.settings.theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4" />
                Chuyển sang giao diện Sáng
              </>
            ) : (
              <>
                <Moon className="w-4 h-4" />
                Chuyển sang giao diện Tối
              </>
            )}
          </button>
        </div>
      </section>

      {/* Backup & Restore */}
      <section className="ui-card rounded-xl p-5 sm:p-6 space-y-4">
        <h2 className="font-medium text-base text-[var(--text-primary)]">
          Sao lưu &amp; Khôi phục dữ liệu cá nhân
        </h2>
        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
          Tiến độ học từ vựng, lịch ôn SRS, điểm bài tập ngữ pháp, ghi chú và từ cá nhân được lưu tự động trên trình duyệt. Xuất tệp JSON để sao lưu hoặc chuyển sang thiết bị khác.
        </p>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleExport}
            className="ui-btn-primary h-9 inline-flex items-center gap-2 px-4 rounded-lg text-xs sm:text-sm font-medium cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Xuất dữ liệu (JSON)
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="ui-btn-secondary h-9 inline-flex items-center gap-2 px-4 rounded-lg text-xs sm:text-sm font-medium cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            Nhập dữ liệu từ JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>

        {/* Reset Danger Zone */}
        <div className="pt-4 mt-2 border-t border-[var(--border-hairline)]">
          {!confirmReset ? (
            <button
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--negative)] hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Đặt lại toàn bộ tiến độ về ban đầu
            </button>
          ) : (
            <div className="rounded-xl border border-[var(--negative)] bg-[var(--negative-soft)] p-3.5 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-medium text-[var(--negative)]">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                Xóa toàn bộ tiến độ và từ cá nhân? Hành động này không thể hoàn tác.
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    resetData();
                    setConfirmReset(false);
                    setStatusMsg({
                      type: 'success',
                      text: 'Đã đặt lại toàn bộ dữ liệu về mặc định.',
                    });
                  }}
                  className="h-8 px-3.5 rounded-lg bg-[var(--negative)] text-white text-xs font-medium cursor-pointer"
                >
                  Xác nhận xóa
                </button>
                <button
                  onClick={() => setConfirmReset(false)}
                  className="ui-btn-secondary h-8 px-3.5 rounded-lg text-xs font-medium cursor-pointer"
                >
                  Hủy
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
