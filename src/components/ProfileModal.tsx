import {User} from 'firebase/auth';
import {Cloud, CloudOff, LogOut, Moon, Sun, X} from 'lucide-react';
import {useEffect} from 'react';

interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
  user: User | null;
  authReady: boolean;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'error';
  authError: string | null;
  isDark: boolean;
  onToggleTheme: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function ProfileModal({
  open,
  onClose,
  user,
  authReady,
  syncStatus,
  authError,
  isDark,
  onToggleTheme,
  onSignIn,
  onSignOut,
}: ProfileModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#0E222D] border border-[#D4DFE3] dark:border-[#1E3B4A] shadow-[0_20px_50px_-15px_rgba(1,52,70,0.35)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-[#EBF2F4] dark:bg-[#152D39] border-b border-[#D5E2E6] dark:border-[#1E3B4A] flex items-center justify-between gap-3">
          <h2
            id="profile-modal-title"
            className="text-[16px] font-bold text-[#013446] dark:text-[#F0F4F6]"
          >
            Perfil
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#4A727B] dark:text-[#93AEB9] hover:bg-white/70 dark:hover:bg-[#1E3B4A] transition-colors cursor-pointer"
            aria-label="Fechar perfil"
          >
            <X className="w-[18px] h-[18px]" strokeWidth={2.2} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Google Account / Cloud Sync */}
          {authReady && (
            <section className="space-y-3" aria-label="Conta e nuvem">
              {user ? (
                <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[#F6F8F9] dark:bg-[#132A36] border border-[#DCE5E9] dark:border-[#1E3B4A]">
                  <div className="flex items-center gap-3 min-w-0">
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-full object-cover border border-[#CBD8DD] dark:border-[#2B4F61] shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-[#013446] dark:bg-[#80A3AA] text-white dark:text-[#091820] flex items-center justify-center text-sm font-bold shrink-0">
                        {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      {user.displayName && (
                        <p className="text-[13.5px] font-semibold text-[#013446] dark:text-[#F0F4F6] truncate leading-tight">
                          {user.displayName}
                        </p>
                      )}
                      <p className="text-[12px] text-[#5E7B86] dark:text-[#93AEB9] truncate leading-tight mt-0.5">
                        {user.email || 'Conta conectada'}
                      </p>
                      <p className="inline-flex items-center gap-1 text-[11.5px] text-[#4A727B] dark:text-[#93AEB9] leading-none mt-1">
                        {syncStatus === 'error' ? (
                          <>
                            <CloudOff className="w-3.5 h-3.5 text-[#AA3238] dark:text-[#E87A7E]" />
                            <span className="text-[#AA3238] dark:text-[#E87A7E]">
                              Salvo apenas neste aparelho
                            </span>
                          </>
                        ) : (
                          <>
                            <Cloud className="w-3.5 h-3.5 text-[#0D4B61] dark:text-[#80A3AA]" />
                            <span>
                              {syncStatus === 'syncing' ? 'Sincronizando...' : 'Salvo na nuvem'}
                            </span>
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-3.5 rounded-2xl bg-[#F6F8F9] dark:bg-[#132A36] border border-[#DCE5E9] dark:border-[#1E3B4A] space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#E7EFF2] dark:bg-[#1A3746] flex items-center justify-center text-[#013446] dark:text-[#80A3AA] shrink-0">
                      <Cloud className="w-[19px] h-[19px]" strokeWidth={1.9} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[14px] font-semibold text-[#013446] dark:text-[#F0F4F6] leading-tight">
                        Salvar na nuvem
                      </p>
                      <p className="text-[12px] text-[#5E7B86] dark:text-[#93AEB9] mt-0.5 leading-snug">
                        Entre com Google para sincronizar progresso e notas.
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={onSignIn}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#013446] dark:bg-[#80A3AA] text-white dark:text-[#091820] hover:bg-[#0D4B61] dark:hover:bg-[#9BBCC3] px-4 py-2.5 text-[13px] font-semibold transition-colors cursor-pointer"
                  >
                    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
                      <path
                        fill="currentColor"
                        d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
                      />
                    </svg>
                    <span>Entrar com Google</span>
                  </button>
                </div>
              )}

              {authError && (
                <p className="text-[12px] text-[#AA3238] dark:text-[#E87A7E] leading-snug">
                  {authError}
                </p>
              )}
            </section>
          )}

          {/* Theme switch inside Perfil */}
          <button
            onClick={onToggleTheme}
            role="switch"
            aria-checked={isDark}
            className="w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#F6F8F9] dark:bg-[#132A36] border border-[#DCE5E9] dark:border-[#1E3B4A] hover:bg-[#EDF2F4] dark:hover:bg-[#183442] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white dark:bg-[#1A3746] border border-[#D4DFE3] dark:border-[#244455] flex items-center justify-center text-[#013446] dark:text-[#80A3AA] shrink-0">
                {isDark ? (
                  <Moon className="w-[18px] h-[18px]" strokeWidth={2} />
                ) : (
                  <Sun className="w-[18px] h-[18px]" strokeWidth={2} />
                )}
              </div>
              <div className="text-left">
                <p className="text-[13.5px] font-semibold text-[#013446] dark:text-[#F0F4F6] leading-tight">
                  Aparência
                </p>
                <p className="text-[12px] text-[#5E7B86] dark:text-[#93AEB9] mt-0.5 leading-none">
                  {isDark ? 'Tema escuro' : 'Tema claro'}
                </p>
              </div>
            </div>

            <span
              className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors ${
                isDark ? 'bg-[#80A3AA]' : 'bg-[#CBD8DD]'
              }`}
              aria-hidden="true"
            >
              <span
                className={`inline-block h-5 w-5 rounded-full bg-white shadow transform transition-transform mt-0.5 ${
                  isDark ? 'translate-x-[22px]' : 'translate-x-0.5'
                }`}
              />
            </span>
          </button>

          {user && (
            <button
              onClick={onSignOut}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-[#CBD8DD] dark:border-[#2B4F61] px-4 py-2 text-[13px] font-semibold text-[#013446] dark:text-[#F0F4F6] hover:bg-[#E7EFF2] dark:hover:bg-[#193544] transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sair da conta</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
