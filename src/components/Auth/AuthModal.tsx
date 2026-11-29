import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Cloud,
  CloudOff,
  Copy,
  KeyRound,
  LogIn,
  LogOut,
  RefreshCw,
  UserPlus,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getSupabaseConfig, SUPABASE_SETUP_SQL } from '../../utils/supabaseClient';

function translateAuthError(msg: string): string {
  const lower = msg.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'Sai email hoặc mật khẩu. Vui lòng kiểm tra lại.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Email chưa được xác nhận. Vui lòng kiểm tra hộp thư đến (hoặc tắt Confirm email trong Supabase Auth).';
  }
  if (lower.includes('user already registered')) {
    return 'Email này đã được đăng ký trước đó. Hãy chuyển sang tab Đăng nhập.';
  }
  if (lower.includes('password should be at least')) {
    return 'Mật khẩu cần tối thiểu 6 ký tự.';
  }
  if (lower.includes('signups are disabled') || lower.includes('signup is disabled')) {
    return 'Đăng ký bằng Email đang bị tắt trên Supabase. Hãy vào Authentication → Providers → bật Email provider và Allow new users to sign up rồi bấm Save.';
  }
  return msg;
}

export const AuthModal: React.FC = () => {
  const {
    user,
    supabaseConfigured,
    syncStatus,
    lastSyncedAt,
    syncError,
    authModalOpen,
    setAuthModalOpen,
    signInWithEmail,
    signUpWithEmail,
    signOut,
    syncNow,
    saveCloudConfig,
    clearCloudConfig,
  } = useAuth();

  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'error' | 'success';
    text: string;
  } | null>(null);

  const [showConfigEditor, setShowConfigEditor] = useState(!supabaseConfigured);
  const [cfgUrl, setCfgUrl] = useState(() => getSupabaseConfig().url);
  const [cfgKey, setCfgKey] = useState(() => getSupabaseConfig().anonKey);
  const [copiedSql, setCopiedSql] = useState(false);

  useEffect(() => {
    if (!authModalOpen) return;
    const latestCfg = getSupabaseConfig();
    setCfgUrl(latestCfg.url);
    setCfgKey(latestCfg.anonKey);
    setShowConfigEditor(!supabaseConfigured);
    setFeedback(null);
    setPassword('');
  }, [authModalOpen, supabaseConfigured]);

  useEffect(() => {
    if (!authModalOpen) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAuthModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [authModalOpen, setAuthModalOpen]);

  if (!authModalOpen) return null;

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || password.length < 6) {
      setFeedback({
        type: 'error',
        text: 'Vui lòng nhập email hợp lệ và mật khẩu ít nhất 6 ký tự.',
      });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    if (authMode === 'login') {
      const res = await signInWithEmail(email, password);
      setSubmitting(false);
      if (!res.ok) {
        setFeedback({
          type: 'error',
          text: translateAuthError(res.error ?? 'Đăng nhập thất bại.'),
        });
      } else {
        setFeedback({
          type: 'success',
          text: 'Đăng nhập thành công. Đang đồng bộ tiến độ học tập.',
        });
      }
    } else {
      const res = await signUpWithEmail(email, password);
      setSubmitting(false);
      if (!res.ok) {
        setFeedback({
          type: 'error',
          text: translateAuthError(res.error ?? 'Đăng ký thất bại.'),
        });
      } else if (res.needsVerify) {
        setFeedback({
          type: 'success',
          text: 'Đăng ký thành công. Mở email bấm link xác nhận rồi quay lại Đăng nhập.',
        });
      } else {
        setFeedback({
          type: 'success',
          text: 'Tạo tài khoản và đăng nhập thành công. Tiến độ đang được lưu lên đám mây.',
        });
      }
    }
  };

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cfgUrl.trim().startsWith('http') || cfgKey.trim().length <= 20) {
      setFeedback({
        type: 'error',
        text: 'Project URL (https://...) hoặc Anon Key chưa hợp lệ.',
      });
      return;
    }
    saveCloudConfig(cfgUrl, cfgKey);
    setShowConfigEditor(false);
    setFeedback({
      type: 'success',
      text: 'Đã lưu kết nối Supabase. Bây giờ bạn có thể đăng ký hoặc đăng nhập.',
    });
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_SETUP_SQL);
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div
      onClick={() => setAuthModalOpen(false)}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="ui-card w-full max-w-lg rounded-2xl overflow-hidden"
        style={{ boxShadow: 'var(--shadow-float)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-hairline)]">
          <div className="flex items-center gap-2">
            <Cloud className="w-4 h-4 text-[var(--accent)]" />
            <h3 className="font-medium text-[var(--text-primary)] text-base">
              Tài khoản &amp; Đồng bộ đa thiết bị
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <kbd className="ui-keycap hidden sm:inline-flex">Esc</kbd>
            <button
              onClick={() => setAuthModalOpen(false)}
              aria-label="Đóng"
              className="w-8 h-8 rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)] inline-flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-4 max-h-[82vh] overflow-y-auto">
          {feedback && (
            <div
              className={`rounded-xl p-3 text-xs sm:text-sm flex items-start gap-2 border ${
                feedback.type === 'success'
                  ? 'bg-[var(--positive-soft)] border-[var(--border-hairline)] text-[var(--positive)]'
                  : 'bg-[var(--negative-soft)] border-[var(--border-hairline)] text-[var(--negative)]'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          {/* Logged-in Dashboard */}
          {user && !showConfigEditor && (
            <div className="space-y-4">
              <div className="ui-raised rounded-xl p-4 space-y-2">
                <div className="text-xs text-[var(--text-muted)]">
                  Đang đăng nhập với tài khoản
                </div>
                <div className="font-medium text-sm text-[var(--text-primary)] break-all">
                  {user.email}
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                  <span
                    className={`inline-flex items-center gap-1.5 font-medium ${
                      syncStatus === 'synced'
                        ? 'text-[var(--positive)]'
                        : syncStatus === 'syncing'
                        ? 'text-[var(--warning)]'
                        : syncStatus === 'error'
                        ? 'text-[var(--negative)]'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        syncStatus === 'synced'
                          ? 'bg-[var(--positive)]'
                          : syncStatus === 'syncing'
                          ? 'bg-[var(--warning)]'
                          : syncStatus === 'error'
                          ? 'bg-[var(--negative)]'
                          : 'bg-[var(--text-muted)]'
                      }`}
                    />
                    {syncStatus === 'synced'
                      ? 'Đã đồng bộ Cloud'
                      : syncStatus === 'syncing'
                      ? 'Đang đồng bộ'
                      : syncStatus === 'error'
                      ? 'Lỗi đồng bộ'
                      : 'Sẵn sàng đồng bộ'}
                  </span>
                  {lastSyncedAt && (
                    <span className="font-mono text-[var(--text-muted)]">
                      · {new Date(lastSyncedAt).toLocaleTimeString('vi-VN')}
                    </span>
                  )}
                </div>
                {syncError && (
                  <p className="text-xs text-[var(--negative)] pt-1">
                    Chi tiết: {syncError}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => void syncNow()}
                  disabled={syncStatus === 'syncing'}
                  className="ui-btn-primary h-9 inline-flex items-center gap-1.5 px-4 rounded-lg disabled:opacity-50 text-xs sm:text-sm font-medium cursor-pointer"
                >
                  <RefreshCw
                    className={`w-4 h-4 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`}
                  />
                  Đồng bộ ngay
                </button>

                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="h-9 inline-flex items-center gap-1.5 px-4 rounded-lg border border-[var(--negative)] text-[var(--negative)] hover:bg-[var(--negative-soft)] text-xs sm:text-sm font-medium cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Đăng xuất
                </button>
              </div>
            </div>
          )}

          {/* Sign In / Sign Up Form when configured */}
          {supabaseConfigured && !user && !showConfigEditor && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[var(--bg-raised)] border border-[var(--border-hairline)]">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setFeedback(null);
                  }}
                  className={`h-8 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                    authMode === 'login'
                      ? 'bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-hairline)]'
                      : 'text-[var(--text-secondary)] border border-transparent'
                  }`}
                >
                  Đăng nhập
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('signup');
                    setFeedback(null);
                  }}
                  className={`h-8 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                    authMode === 'signup'
                      ? 'bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-hairline)]'
                      : 'text-[var(--text-secondary)] border border-transparent'
                  }`}
                >
                  Đăng ký tài khoản mới
                </button>
              </div>

              <form onSubmit={handleAuthSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="anhtu@gmail.com"
                    className="ui-input w-full h-10 px-3.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    Mật khẩu (tối thiểu 6 ký tự)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="ui-input w-full h-10 px-3.5 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="ui-btn-primary w-full h-10 inline-flex items-center justify-center gap-2 rounded-lg disabled:opacity-50 text-sm font-medium cursor-pointer"
                >
                  {authMode === 'login' ? (
                    <>
                      <LogIn className="w-4 h-4" />
                      {submitting ? 'Đang đăng nhập' : 'Đăng nhập & Đồng bộ'}
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" />
                      {submitting ? 'Đang tạo tài khoản' : 'Tạo tài khoản'}
                    </>
                  )}
                </button>
              </form>

              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                Tiến độ bạn đã học trên máy hiện tại sẽ tự động gộp và đẩy lên tài khoản khi đăng nhập thành công.
              </p>
            </div>
          )}

          {/* Setup Supabase Config View */}
          {(!supabaseConfigured || showConfigEditor) && (
            <div className="space-y-3.5">
              {!supabaseConfigured && (
                <div className="rounded-xl bg-[var(--warning-soft)] border border-[var(--border-hairline)] p-3 text-xs text-[var(--warning)] flex items-start gap-2">
                  <CloudOff className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Chưa kết nối Supabase Cloud. Làm nhanh 3 bước dưới đây (~2 phút, miễn phí) để bật đăng nhập và đồng bộ giữa máy tính ↔ điện thoại.
                  </span>
                </div>
              )}

              <div className="ui-raised rounded-xl p-3.5 space-y-2 text-xs text-[var(--text-secondary)]">
                <div>
                  <span className="font-medium text-[var(--text-primary)]">Bước 1:</span>{' '}
                  Tạo 1 project miễn phí tại{' '}
                  <a
                    href="https://supabase.com"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[var(--accent)] font-medium underline"
                  >
                    supabase.com
                  </a>{' '}
                  (vào Authentication → Providers → Email tắt Confirm email để đăng ký dùng ngay).
                </div>
                <div>
                  <span className="font-medium text-[var(--text-primary)]">Bước 2:</span>{' '}
                  Mở mục SQL Editor trên Supabase, dán đoạn SQL sau rồi bấm Run:
                </div>
                <div className="relative">
                  <pre className="p-2.5 rounded-lg bg-[#0f0f10] text-[#ededed] border border-[var(--border-hairline)] font-mono text-xs overflow-x-auto max-h-32">
                    {SUPABASE_SETUP_SQL}
                  </pre>
                  <button
                    type="button"
                    onClick={handleCopySql}
                    className="absolute top-2 right-2 inline-flex items-center gap-1 px-2 py-1 rounded bg-[#232325] hover:bg-[#323236] text-[#ededed] text-xs font-medium cursor-pointer"
                  >
                    {copiedSql ? (
                      <Check className="w-3.5 h-3.5 text-[#4cc38a]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    {copiedSql ? 'Đã chép' : 'Copy SQL'}
                  </button>
                </div>
                <div>
                  <span className="font-medium text-[var(--text-primary)]">Bước 3:</span>{' '}
                  Vào Project Settings → Data API / API Keys, dán 2 mã vào dưới đây:
                </div>
              </div>

              <form onSubmit={handleSaveConfig} className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    Project URL
                  </label>
                  <input
                    type="url"
                    required
                    value={cfgUrl}
                    onChange={(e) => setCfgUrl(e.target.value)}
                    placeholder="https://xxxxxxxxxxxx.supabase.co"
                    className="ui-input w-full h-9 px-3 text-xs sm:text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    Anon / Publishable Key
                  </label>
                  <input
                    type="text"
                    required
                    value={cfgKey}
                    onChange={(e) => setCfgKey(e.target.value)}
                    placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                    className="ui-input w-full h-9 px-3 text-xs sm:text-sm font-mono"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  {supabaseConfigured && (
                    <button
                      type="button"
                      onClick={() => {
                        clearCloudConfig();
                        setCfgUrl('');
                        setCfgKey('');
                      }}
                      className="text-xs font-medium text-[var(--negative)] hover:underline cursor-pointer"
                    >
                      Ngắt kết nối hiện tại
                    </button>
                  )}
                  <div className="flex items-center gap-2 ml-auto">
                    {supabaseConfigured && (
                      <button
                        type="button"
                        onClick={() => setShowConfigEditor(false)}
                        className="ui-btn-secondary h-9 px-3 rounded-lg text-xs font-medium cursor-pointer"
                      >
                        Quay lại
                      </button>
                    )}
                    <button
                      type="submit"
                      className="ui-btn-primary h-9 inline-flex items-center gap-1.5 px-4 rounded-lg text-xs sm:text-sm font-medium cursor-pointer"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      Lưu kết nối
                    </button>
                  </div>
                </div>
              </form>
            </div>
          )}

          {/* Footer link to change Supabase config */}
          {supabaseConfigured && !showConfigEditor && (
            <div className="pt-2 border-t border-[var(--border-hairline)] flex justify-end">
              <button
                type="button"
                onClick={() => setShowConfigEditor(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--accent)] cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5" />
                Cấu hình máy chủ Supabase
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
