import {User as FirebaseUser} from 'firebase/auth';
import {User} from 'lucide-react';

interface ProfileButtonProps {
  user: FirebaseUser | null;
  onClick: () => void;
  size?: 'sm' | 'md';
}

export function ProfileButton({
  user,
  onClick,
  size = 'sm',
}: ProfileButtonProps) {
  const sizeClass = size === 'md' ? 'w-10 h-10' : 'w-9 h-9';
  const iconClass = size === 'md' ? 'w-[18px] h-[18px]' : 'w-[17px] h-[17px]';
  const initial = (user?.displayName || user?.email || 'U').charAt(0).toUpperCase();

  return (
    <button
      onClick={onClick}
      className={`${sizeClass} rounded-full flex items-center justify-center overflow-hidden bg-[#F6F8F9] dark:bg-[#152D39] border border-[#D4DFE3] dark:border-[#244455] text-[#013446] dark:text-[#80A3AA] hover:bg-[#EBF0F2] dark:hover:bg-[#1C3B4B] transition-colors cursor-pointer shrink-0`}
      aria-label={user ? 'Abrir perfil' : 'Entrar e abrir perfil'}
      title={user ? 'Perfil' : 'Entrar'}
    >
      {user ? (
        user.photoURL ? (
          <img
            src={user.photoURL}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="w-full h-full flex items-center justify-center bg-[#013446] dark:bg-[#80A3AA] text-white dark:text-[#091820] text-[13px] font-bold">
            {initial}
          </span>
        )
      ) : (
        <User className={iconClass} strokeWidth={2} />
      )}
    </button>
  );
}
