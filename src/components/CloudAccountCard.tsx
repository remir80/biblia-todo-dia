import {Cloud, CloudOff, LogOut} from 'lucide-react';
import {User} from 'firebase/auth';

interface CloudAccountCardProps {
  user: User | null;
  authReady: boolean;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'error';
  authError: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function CloudAccountCard({
  user,
  authReady,
  syncStatus,
  authError,
  onSignIn,
  onSignOut,
}: CloudAccountCardProps) {
  if (!authReady) {
    return null;
  }

  return (
    <section
      className="surface-card rounded-2xl px-4 py-3 lg:px-5 space-y-2"
      aria-label="Conta e salvamento na nuvem"
    >
      {user ? (
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt=""
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-full object-cover border border-[#CBD8DD] dark:border-[#2B4F61] shrink-0"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-[#013446] dark:bg-[#80A3AA] text-white dark:text-[#091820] flex items-center justify-center text-sm font-bold shrink-0">
                {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-[13.5px] font-semibold text-[#013446] dark:text-[#F0F4F6] truncate">
                {user.email || user.displayName || 'Conta conectada'}
              </p>
              <p className="inline-flex items-center gap-1 text-[11.5px] text-[#4A727B] dark:text-[#93AEB9] leading-none mt-0.5">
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

          <button
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#CBD8DD] dark:border-[#2B4F61] text-[12px] font-semibold text-[#013446] dark:text-[#F0F4F6] hover:bg-[#E7EFF2] dark:hover:bg-[#193544] transition-colors shrink-0 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sair</span>
          </button>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#E7EFF2] dark:bg-[#162E3A] flex items-center justify-center text-[#013446] dark:text-[#80A3AA] shrink-0">
              <Cloud className="w-[18px] h-[18px]" strokeWidth={1.9} />
            </div>
            <div className="min-w-0">
              <p className="text-[13.5px] font-semibold text-[#013446] dark:text-[#F0F4F6] leading-tight">
                Salvar na nuvem
              </p>
              <p className="text-[11.5px] text-[#5E7B86] dark:text-[#93AEB9] mt-0.5 leading-snug">
                Entre com sua conta Google para sincronizar progresso e notas.
              </p>
            </div>
          </div>

          <button
            onClick={onSignIn}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#013446] dark:bg-[#80A3AA] text-white dark:text-[#091820] hover:bg-[#0D4B61] dark:hover:bg-[#9BBCC3] px-4 py-2 text-[12.5px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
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
  );
}
