import { Bookmark, Check, ChevronDown, Clock, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  LangCode,
  OriginSchool,
  StationCategory,
  UIStrings,
} from '../i18n/translations';

interface PrayerTimings {
  Fajr: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
}

interface PrayerTimesBarProps {
  lang: LangCode;
  t: UIStrings;
  origin: OriginSchool;
  onChangeOrigin: (origin: OriginSchool) => void;
  category: StationCategory;
  onChangeCategory: (category: StationCategory) => void;
  showFavoritesOnly: boolean;
  onToggleFavoritesOnly: () => void;
  favoritesCount: number;
  totalStations: number;
}

export function PrayerTimesRibbon({
  lang,
  t,
  origin,
  onChangeOrigin,
  category,
  onChangeCategory,
  showFavoritesOnly,
  onToggleFavoritesOnly,
  favoritesCount,
  totalStations,
}: PrayerTimesBarProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [city, setCity] = useState<'cairo' | 'makkah'>('cairo');
  const [hijriDateShort, setHijriDateShort] = useState('');
  const [hijriDateFull, setHijriDateFull] = useState('');
  const [timings, setTimings] = useState<PrayerTimings | null>(null);
  const [loading, setLoading] = useState(false);

  const [countryOpen, setCountryOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const filterRowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (
        filterRowRef.current &&
        !filterRowRef.current.contains(e.target as Node)
      ) {
        setCountryOpen(false);
        setCategoryOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // Fetch Hijri date + Cairo/Makkah prayer times
  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const url =
          city === 'cairo'
            ? 'https://api.aladhan.com/v1/timingsByCity?city=Cairo&country=Egypt&method=5'
            : 'https://api.aladhan.com/v1/timingsByCity?city=Makkah&country=Saudi%20Arabia&method=4';
        const res = await fetch(url);
        if (!res.ok) throw new Error('AlAdhan error');
        const json = await res.json();
        const tm = json?.data?.timings;
        const hijri = json?.data?.date?.hijri;
        if (!cancelled) {
          if (hijri) {
            setHijriDateShort(
              lang === 'ar'
                ? `${hijri.day} ${hijri.month?.ar || ''}`
                : `${hijri.day} ${hijri.month?.en || ''}`
            );
            setHijriDateFull(
              lang === 'ar'
                ? `${hijri.day} ${hijri.month?.ar || ''} ${hijri.year} هـ`
                : `${hijri.day} ${hijri.month?.en || ''} ${hijri.year} AH`
            );
          }
          if (tm) {
            setTimings({
              Fajr: tm.Fajr,
              Dhuhr: tm.Dhuhr,
              Asr: tm.Asr,
              Maghrib: tm.Maghrib,
              Isha: tm.Isha,
            });
          }
        }
      } catch {
        // silent fallback
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [city, lang]);

  const origins: { id: OriginSchool; label: string; flag?: string }[] = [
    { id: 'all', label: t.originAll },
    { id: 'egypt', label: t.originEgypt, flag: '🇪🇬' },
    { id: 'saudi', label: t.originSaudi, flag: '🇸🇦' },
  ];

  const categories: { id: StationCategory; label: string }[] = [
    { id: 'all', label: t.allCategories },
    { id: 'official', label: t.catOfficial },
    { id: 'adhan', label: t.catAdhan },
    { id: 'adhkar', label: t.catAdhkar },
    { id: 'tawasheeh', label: t.catTawasheeh },
    { id: 'quran', label: t.catQuran },
    { id: 'hadith', label: t.catHadith },
    { id: 'tafsir', label: t.catTafsir },
    { id: 'seerah', label: t.catSeerah },
  ];

  const activeOrigin = origins.find((o) => o.id === origin);
  const activeCategoryLabel =
    categories.find((c) => c.id === category)?.label || t.allCategories;

  return (
    <>
      <div className="border-b border-[#E4DFD3] dark:border-[#153947] bg-[#F2EFE7]/75 dark:bg-[#081F29]/85">
        <div
          ref={filterRowRef}
          className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 py-1.5 sm:py-2 flex flex-nowrap items-center justify-between gap-1 sm:gap-2.5"
        >
          {/* Start Group: Hijri Date + Prayer Times Icon + Bookmark Favorites Icon + Thin Auto-Updating Station Count */}
          <div className="flex items-center gap-1 sm:gap-2 min-w-0">
            {hijriDateShort && (
              <span className="text-[10px] sm:text-xs font-medium text-[#063B4F] dark:text-[#F0C674] tabular-nums truncate max-w-[74px] sm:max-w-none">
                <span className="sm:hidden">{hijriDateShort}</span>
                <span className="hidden sm:inline">{hijriDateFull}</span>
              </span>
            )}

            {/* Prayer Times Icon Button */}
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              aria-label={t.prayerTimesBtn}
              title={t.prayerTimesBtn}
              className="w-7 h-7 sm:w-8 sm:h-8 lg:w-auto lg:px-2.5 rounded-lg border border-[#E4DFD3] dark:border-[#153947] bg-white dark:bg-[#0B242F] text-[#063B4F] dark:text-[#F0C674] hover:border-[#063B4F]/40 dark:hover:border-[#F0C674]/40 transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 text-xs font-medium"
            >
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden lg:inline">{t.prayerTimesBtn}</span>
            </button>

            {/* Saved Favorites Bookmark ("الشرشوبة") Icon Button */}
            <button
              type="button"
              onClick={onToggleFavoritesOnly}
              aria-pressed={showFavoritesOnly}
              aria-label={t.navFavorites}
              title={`${t.navFavorites} (${favoritesCount})`}
              className={`w-7 h-7 sm:w-8 sm:h-8 lg:w-auto lg:px-2.5 rounded-lg border transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 text-xs font-medium ${
                showFavoritesOnly
                  ? 'border-[#063B4F] bg-[#063B4F] text-[#F5CC7A] dark:border-[#F0C674] dark:bg-[#F0C674] dark:text-[#061820]'
                  : 'border-[#E4DFD3] dark:border-[#153947] bg-white dark:bg-[#0B242F] text-[#063B4F] dark:text-[#F0C674] hover:border-[#063B4F]/40 dark:hover:border-[#F0C674]/40'
              }`}
            >
              <Bookmark
                className={`w-3.5 h-3.5 shrink-0 ${
                  showFavoritesOnly ? 'fill-current' : ''
                }`}
              />
              <span className="hidden lg:inline">{t.navFavorites}</span>
            </button>

            {/* Thin Dynamic Station Count between Favorites & Country */}
            <span className="text-[10px] sm:text-xs font-light text-[#5A686E] dark:text-[#9CB3BC] tabular-nums whitespace-nowrap shrink-0 ps-0.5">
              {totalStations} {t.stationsCountLabel}
            </span>
          </div>

          {/* End Group on SAME SINGLE ROW: Country Dropdown + Station Type Dropdown */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* Dropdown 1: Country (الدولة) */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => {
                  setCountryOpen((v) => !v);
                  setCategoryOpen(false);
                }}
                aria-expanded={countryOpen}
                aria-haspopup="listbox"
                className="h-7 sm:h-8 px-1.5 sm:px-3 rounded-lg border border-[#E4DFD3] dark:border-[#153947] bg-white dark:bg-[#0B242F] text-[10px] sm:text-xs font-medium text-[#172226] dark:text-[#F5F2EA] hover:border-[#063B4F]/40 dark:hover:border-[#F0C674]/40 transition-colors inline-flex items-center gap-0.5 sm:gap-1 whitespace-nowrap shrink-0"
              >
                <span className="sm:hidden">
                  {origin === 'all'
                    ? t.countryLabel
                    : `${activeOrigin?.flag ? activeOrigin.flag + ' ' : ''}${activeOrigin?.label || ''}`}
                </span>
                <span className="hidden sm:inline">
                  <span className="text-[#5A686E] dark:text-[#9CB3BC]">
                    {t.countryLabel}:{' '}
                  </span>
                  <span className="font-semibold text-[#063B4F] dark:text-[#F0C674]">
                    {activeOrigin?.label || t.originAll}
                  </span>
                </span>
                <ChevronDown className="w-3 h-3 text-[#5A686E] dark:text-[#9CB3BC] shrink-0" />
              </button>

              {countryOpen && (
                <div
                  role="listbox"
                  aria-label={t.countryLabel}
                  className="absolute end-0 mt-1.5 w-44 max-w-[calc(100vw-1rem)] py-1.5 rounded-xl border border-[#E4DFD3] dark:border-[#153947] bg-white dark:bg-[#0B242F] shadow-lg z-40"
                >
                  {origins.map((o) => {
                    const selected = origin === o.id;
                    return (
                      <button
                        key={o.id}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => {
                          onChangeOrigin(o.id);
                          setCountryOpen(false);
                        }}
                        className={`w-full text-start px-3.5 py-2 text-xs sm:text-sm flex items-center justify-between gap-2 transition-colors ${
                          selected
                            ? 'bg-[#063B4F]/8 dark:bg-[#F0C674]/12 text-[#063B4F] dark:text-[#F0C674] font-semibold'
                            : 'text-[#172226] dark:text-[#F5F2EA] hover:bg-[#F2EFE7] dark:hover:bg-[#10303E]'
                        }`}
                      >
                        <span className="flex items-center gap-2 truncate">
                          {o.flag && (
                            <span aria-hidden="true" className="text-sm leading-none">
                              {o.flag}
                            </span>
                          )}
                          <span>{o.label}</span>
                        </span>
                        {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Dropdown 2: Station Type (نوع الإذاعة) */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => {
                  setCategoryOpen((v) => !v);
                  setCountryOpen(false);
                }}
                aria-expanded={categoryOpen}
                aria-haspopup="listbox"
                className="h-7 sm:h-8 px-1.5 sm:px-3 rounded-lg border border-[#E4DFD3] dark:border-[#153947] bg-white dark:bg-[#0B242F] text-[10px] sm:text-xs font-medium text-[#172226] dark:text-[#F5F2EA] hover:border-[#063B4F]/40 dark:hover:border-[#F0C674]/40 transition-colors inline-flex items-center gap-0.5 sm:gap-1 whitespace-nowrap shrink-0"
              >
                <span className="sm:hidden">
                  {category === 'all' ? t.stationTypeLabel : activeCategoryLabel}
                </span>
                <span className="hidden sm:inline">
                  <span className="text-[#5A686E] dark:text-[#9CB3BC]">
                    {t.stationTypeLabel}:{' '}
                  </span>
                  <span className="font-semibold text-[#063B4F] dark:text-[#F0C674]">
                    {activeCategoryLabel}
                  </span>
                </span>
                <ChevronDown className="w-3 h-3 text-[#5A686E] dark:text-[#9CB3BC] shrink-0" />
              </button>

              {categoryOpen && (
                <div
                  role="listbox"
                  aria-label={t.stationTypeLabel}
                  className="absolute end-0 mt-1.5 w-48 max-w-[calc(100vw-1rem)] max-h-72 overflow-y-auto py-1.5 rounded-xl border border-[#E4DFD3] dark:border-[#153947] bg-white dark:bg-[#0B242F] shadow-lg z-40"
                >
                  {categories.map((cat) => {
                    const selected = category === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => {
                          onChangeCategory(cat.id);
                          setCategoryOpen(false);
                        }}
                        className={`w-full text-start px-3.5 py-2 text-xs sm:text-sm flex items-center justify-between gap-2 transition-colors ${
                          selected
                            ? 'bg-[#063B4F]/8 dark:bg-[#F0C674]/12 text-[#063B4F] dark:text-[#F0C674] font-semibold'
                            : 'text-[#172226] dark:text-[#F5F2EA] hover:bg-[#F2EFE7] dark:hover:bg-[#10303E]'
                        }`}
                      >
                        <span>{cat.label}</span>
                        {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Prayer Times Popover Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.prayerTimesBtn}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[#E4DFD3] dark:border-[#153947] bg-white dark:bg-[#0B242F] p-5 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-xl font-bold text-[#063B4F] dark:text-[#F0C674]">
                  {t.prayerTimesBtn}
                </h3>
                {hijriDateFull && (
                  <p className="text-xs text-[#5A686E] dark:text-[#9CB3BC] mt-0.5 tabular-nums">
                    {hijriDateFull}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label={t.close}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5A686E] dark:text-[#9CB3BC] hover:bg-[#F2EFE7] dark:hover:bg-[#113342]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* City Tabs inside modal */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F2EFE7] dark:bg-[#061820] border border-[#E4DFD3] dark:border-[#153947]">
              <button
                type="button"
                onClick={() => setCity('cairo')}
                className={`py-2 rounded-lg text-xs font-semibold transition-colors ${
                  city === 'cairo'
                    ? 'bg-white dark:bg-[#0E2D3B] text-[#063B4F] dark:text-[#F0C674] shadow-xs'
                    : 'text-[#5A686E] dark:text-[#9CB3BC]'
                }`}
              >
                🇪🇬 {t.prayerTimesCairo}
              </button>
              <button
                type="button"
                onClick={() => setCity('makkah')}
                className={`py-2 rounded-lg text-xs font-semibold transition-colors ${
                  city === 'makkah'
                    ? 'bg-white dark:bg-[#0E2D3B] text-[#063B4F] dark:text-[#F0C674] shadow-xs'
                    : 'text-[#5A686E] dark:text-[#9CB3BC]'
                }`}
              >
                🇸🇦 {t.prayerTimesMakkah}
              </button>
            </div>

            {loading ? (
              <div className="space-y-2 py-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className="h-9 rounded-lg bg-[#F2EFE7] dark:bg-[#113342] animate-pulse"
                  />
                ))}
              </div>
            ) : timings ? (
              <dl className="divide-y divide-[#E4DFD3] dark:divide-[#153947]">
                {[
                  { label: t.fajr, time: timings.Fajr },
                  { label: t.dhuhr, time: timings.Dhuhr },
                  { label: t.asr, time: timings.Asr },
                  { label: t.maghrib, time: timings.Maghrib },
                  { label: t.isha, time: timings.Isha },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="py-2.5 flex items-center justify-between text-sm"
                  >
                    <dt className="text-[#5A686E] dark:text-[#9CB3BC] font-medium">
                      {row.label}
                    </dt>
                    <dd className="font-mono-tabular font-semibold text-[#172226] dark:text-[#F5F2EA]">
                      {row.time}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>
        </div>
      )}
    </>
  );
}
