import { Heart, Pause, Play, Share2 } from 'lucide-react';
import { RadioStation } from '../data/stations';
import { LangCode, UIStrings } from '../i18n/translations';

interface StationCardProps {
  station: RadioStation;
  lang: LangCode;
  t: UIStrings;
  isCurrent: boolean;
  isPlaying: boolean;
  isBuffering: boolean;
  isFavorite: boolean;
  onSelect: (station: RadioStation) => void;
  onToggleFavorite: (id: string) => void;
  onShare: (station: RadioStation) => void;
}

export function StationCard({
  station,
  lang,
  t,
  isCurrent,
  isPlaying,
  isBuffering,
  isFavorite,
  onSelect,
  onToggleFavorite,
  onShare,
}: StationCardProps) {
  const originText =
    station.origin === 'egypt' ? t.originEgypt : t.originSaudi;

  const isActivePlaying = isCurrent && isPlaying;
  const isActiveBuffering = isCurrent && isBuffering;

  return (
    <article
      className={`group flex items-center justify-between gap-2.5 p-3 sm:p-3.5 rounded-xl border transition-colors duration-150 ${
        isCurrent
          ? 'bg-white dark:bg-[#0E2D3B] border-[#063B4F] dark:border-[#F0C674]'
          : 'bg-white dark:bg-[#0B242F] border-[#E4DFD3] dark:border-[#153947] hover:border-[#063B4F]/45 dark:hover:border-[#F0C674]/45'
      }`}
    >
      {/* Main Clickable Area to Play/Pause */}
      <button
        type="button"
        onClick={() => onSelect(station)}
        className="flex-1 min-w-0 flex items-center gap-3 text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#063B4F] dark:focus-visible:outline-[#F0C674] rounded-lg"
      >
        {/* Play / Active Control */}
        <div
          className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors duration-150 ${
            isCurrent
              ? 'bg-[#063B4F] text-[#F5CC7A] dark:bg-[#F0C674] dark:text-[#061820]'
              : 'bg-[#F2EFE7] text-[#063B4F] dark:bg-[#113342] dark:text-[#F0C674] group-hover:bg-[#063B4F] group-hover:text-[#F5CC7A] dark:group-hover:bg-[#F0C674] dark:group-hover:text-[#061820]'
          }`}
        >
          {isActiveBuffering ? (
            <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
          ) : isActivePlaying ? (
            <Pause className="w-4 h-4 fill-current" />
          ) : (
            <Play className="w-4 h-4 fill-current ms-0.5" />
          )}
        </div>

        {/* Full Readable Station Title (wraps cleanly up to 2 lines on mobile) */}
        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-1.5">
            <h3 className="text-[13px] sm:text-sm font-semibold leading-snug text-[#172226] dark:text-[#F5F2EA] line-clamp-2">
              {station.names[lang] || station.names.ar}
            </h3>
            {isActivePlaying && (
              <span
                aria-hidden="true"
                className="inline-flex items-end gap-0.5 h-3 shrink-0 mt-1"
              >
                <span className="w-0.5 h-full bg-[#B8862D] dark:bg-[#F0C674] eq-bar" />
                <span className="w-0.5 h-full bg-[#B8862D] dark:bg-[#F0C674] eq-bar eq-bar-2" />
                <span className="w-0.5 h-full bg-[#B8862D] dark:bg-[#F0C674] eq-bar eq-bar-3" />
              </span>
            )}
          </div>

          <div className="mt-0.5 flex items-center gap-1.5 text-[11px] sm:text-xs text-[#5A686E] dark:text-[#9CB3BC] line-clamp-1">
            <span className="shrink-0">{originText}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{station.subtitles[lang] || station.subtitles.ar}</span>
          </div>
        </div>
      </button>

      {/* Compact Action Buttons */}
      <div className="flex items-center gap-0.5 shrink-0">
        <button
          type="button"
          onClick={() => onToggleFavorite(station.id)}
          aria-label={isFavorite ? t.removeFromFavorites : t.addToFavorites}
          title={isFavorite ? t.removeFromFavorites : t.addToFavorites}
          className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
            isFavorite
              ? 'text-[#B8862D] dark:text-[#F0C674]'
              : 'text-[#5A686E] dark:text-[#9CB3BC] hover:text-[#172226] dark:hover:text-[#F5F2EA] hover:bg-[#F2EFE7] dark:hover:bg-[#113342]'
          }`}
        >
          <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
        </button>

        <button
          type="button"
          onClick={() => onShare(station)}
          aria-label={t.shareStation}
          title={t.shareStation}
          className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5A686E] dark:text-[#9CB3BC] hover:text-[#172226] dark:hover:text-[#F5F2EA] hover:bg-[#F2EFE7] dark:hover:bg-[#113342] transition-colors"
        >
          <Share2 className="w-4 h-4" />
        </button>
      </div>
    </article>
  );
}
