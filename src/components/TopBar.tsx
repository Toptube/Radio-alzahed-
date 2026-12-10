import { Globe } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { LANGUAGES, LangCode, UIStrings } from '../i18n/translations';

interface TopBarProps {
  lang: LangCode;
  onChangeLang: (lang: LangCode) => void;
  onResetHome: () => void;
  t: UIStrings;
}

export function TopBar({
  lang,
  onChangeLang,
  onResetHome,
  t,
}: TopBarProps) {
  const [langOpen, setLangOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-[#E4DFD3] dark:border-[#153947] bg-[#FAF8F3]/95 dark:bg-[#061820]/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-3">
        {/* Brand Wordmark */}
        <button
          type="button"
          onClick={onResetHome}
          className="flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#063B4F] dark:focus-visible:outline-[#F0C674] rounded-md"
        >
          <img
            src="/assets/aistudio/_______788dbfd6.png"
            alt={t.brandName}
            referrerPolicy="no-referrer"
            className="w-8 h-8 sm:w-9 sm:h-9 object-contain shrink-0"
          />
          <span className="font-display text-lg sm:text-2xl font-bold tracking-tight text-[#063B4F] dark:text-[#F0C674] whitespace-nowrap">
            {t.brandName}
          </span>
        </button>

        {/* Language Switcher (Icon-only trigger, Flag + Name dropdown) */}
        <div className="relative shrink-0" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setLangOpen((v) => !v)}
            aria-expanded={langOpen}
            aria-haspopup="listbox"
            aria-label={t.languageLabel}
            title={t.languageLabel}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg border border-[#E4DFD3] dark:border-[#153947] bg-white dark:bg-[#0B242F] flex items-center justify-center text-[#063B4F] dark:text-[#F0C674] hover:border-[#063B4F]/40 dark:hover:border-[#F0C674]/40 transition-colors shrink-0"
          >
            <Globe className="w-4 h-4 shrink-0" />
          </button>

          {langOpen && (
            <div
              role="listbox"
              aria-label={t.languageLabel}
              className="absolute end-0 mt-2 w-56 max-w-[calc(100vw-1.5rem)] py-1.5 rounded-xl border border-[#E4DFD3] dark:border-[#153947] bg-white dark:bg-[#0B242F] shadow-lg z-50"
            >
              {LANGUAGES.map((l) => {
                const selected = l.code === lang;
                return (
                  <button
                    key={l.code}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => {
                      onChangeLang(l.code);
                      setLangOpen(false);
                    }}
                    className={`w-full text-start px-3.5 py-2 text-sm transition-colors flex items-center justify-between gap-2 ${
                      selected
                        ? 'bg-[#063B4F]/8 dark:bg-[#F0C674]/12 text-[#063B4F] dark:text-[#F0C674] font-semibold'
                        : 'text-[#172226] dark:text-[#F5F2EA] hover:bg-[#F2EFE7] dark:hover:bg-[#10303E]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <span aria-hidden="true" className="text-base leading-none shrink-0">
                        {l.flag}
                      </span>
                      <span className="truncate">{l.nativeName}</span>
                    </span>
                    <span className="text-xs font-mono-tabular uppercase text-[#5A686E] dark:text-[#9CB3BC] shrink-0">
                      {l.code}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
