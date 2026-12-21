const LOGO_SRC = `${import.meta.env.BASE_URL}assets/aistudio/A_Bi_blia_todo_dia_ceef2e22.png`;

interface BrandLogoProps {
  variant?: 'hero' | 'compact' | 'emblem';
  className?: string;
}

/**
 * Renders the user's attached logo image completely untouched.
 * In dark mode, a crisp light plaque preserves full legibility of the original colors without modifying the image.
 */
export function BrandLogo({variant = 'hero', className = ''}: BrandLogoProps) {
  if (variant === 'compact') {
    return (
      <div
        className={`inline-flex items-center justify-center rounded-xl transition-colors dark:bg-[#F6F8F9] dark:px-2.5 dark:py-1 ${className}`}
      >
        <img
          src={LOGO_SRC}
          alt="A Bíblia Todo Dia"
          referrerPolicy="no-referrer"
          className="h-9 w-auto object-contain select-none"
        />
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center justify-center rounded-2xl transition-colors dark:bg-[#F6F8F9] dark:px-3 dark:py-1 ${className}`}
    >
      <img
        src={LOGO_SRC}
        alt="A Bíblia Todo Dia"
        referrerPolicy="no-referrer"
        className="h-[46px] sm:h-[52px] w-auto object-contain select-none"
      />
    </div>
  );
}
