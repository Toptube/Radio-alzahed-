import {
  Clock,
  Disc,
  Heart,
  Pause,
  Play,
  RotateCcw,
  Share2,
  SkipBack,
  SkipForward,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { UIStrings } from '../i18n/translations';

export interface ActiveTrackInfo {
  id: string;
  title: string;
  subtitle: string;
  source: string;
  isLive: boolean;
  canFavorite?: boolean;
  isFavorite?: boolean;
}

interface PlayerDockProps {
  track: ActiveTrackInfo | null;
  isPlaying: boolean;
  isBuffering: boolean;
  hasError: boolean;
  isRecording: boolean;
  recordingSec: number;
  volume: number;
  isMuted: boolean;
  sleepRemainingSec: number | null;
  t: UIStrings;
  dir: 'rtl' | 'ltr';
  onTogglePlay: () => void;
  onRetry: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleRecord: () => void;
  onChangeVolume: (v: number) => void;
  onToggleMute: () => void;
  onToggleFavorite?: () => void;
  onShare: () => void;
  onSetSleepTimer: (minutes: number | null) => void;
}

export function PlayerDock({
  track,
  isPlaying,
  isBuffering,
  hasError,
  isRecording,
  recordingSec,
  volume,
  isMuted,
  sleepRemainingSec,
  t,
  dir,
  onTogglePlay,
  onRetry,
  onPrev,
  onNext,
  onToggleRecord,
  onChangeVolume,
  onToggleMute,
  onToggleFavorite,
  onShare,
  onSetSleepTimer,
}: PlayerDockProps) {
  const [timerMenuOpen, setTimerMenuOpen] = useState(false);
  const timerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (timerRef.current && !timerRef.current.contains(e.target as Node)) {
        setTimerMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const formatSec = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (!track) return null;

  return (
    <aside
      aria-label={t.nowPlaying}
      className="fixed bottom-0 inset-x-0 z-40 border-t border-[#E4DFD3] dark:border-[#153947] bg-white/95 dark:bg-[#081F29]/95 backdrop-blur-md"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-[68px] flex items-center justify-between gap-2 sm:gap-5">
        {/* Track Identity */}
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div className="w-10 h-10 rounded-lg bg-[#063B4F] dark:bg-[#0F3140] flex items-center justify-center shrink-0 p-1.5">
            <img
              src="/assets/aistudio/_______788dbfd6.png"
              alt={t.brandName}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain"
            />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-xs sm:text-sm font-semibold text-[#172226] dark:text-[#F5F2EA] line-clamp-1">
              {track.title}
            </p>
            <div className="flex items-center gap-1.5 text-[11px] text-[#5A686E] dark:text-[#9CB3BC] line-clamp-1">
              {hasError ? (
                <span className="text-red-700 dark:text-red-400 font-medium">{t.streamError}</span>
              ) : isBuffering ? (
                <span className="text-[#B8862D] dark:text-[#F0C674]">{t.buffering}</span>
              ) : isPlaying ? (
                <span className="text-[#063B4F] dark:text-[#F0C674] font-medium">
                  {track.isLive ? t.playing : t.nowPlaying}
                </span>
              ) : (
                <span>{t.paused}</span>
              )}
              {isRecording && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-red-600 dark:text-red-400 font-mono-tabular font-semibold">
                    REC {formatSec(recordingSec)}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Transport Controls: Prev / Play-Pause / Next (arrows always point outward) */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            type="button"
            onClick={dir === 'rtl' ? onNext : onPrev}
            aria-label={dir === 'rtl' ? t.nextStation : t.previousStation}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5A686E] dark:text-[#9CB3BC] hover:text-[#172226] dark:hover:text-[#F5F2EA] hover:bg-[#F2EFE7] dark:hover:bg-[#113342] transition-colors"
          >
            {dir === 'rtl' ? (
              <SkipForward className="w-4 h-4" />
            ) : (
              <SkipBack className="w-4 h-4" />
            )}
          </button>

          {hasError ? (
            <button
              type="button"
              onClick={onRetry}
              aria-label={t.retryStream}
              className="w-10 h-10 rounded-full bg-red-700 text-white flex items-center justify-center hover:bg-red-800 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? t.paused : t.playNow}
              className="w-10 h-10 rounded-full bg-[#063B4F] text-[#F5CC7A] dark:bg-[#F0C674] dark:text-[#061820] flex items-center justify-center hover:opacity-90 transition-opacity"
            >
              {isBuffering ? (
                <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              ) : isPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ms-0.5" />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={dir === 'rtl' ? onPrev : onNext}
            aria-label={dir === 'rtl' ? t.previousStation : t.nextStation}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5A686E] dark:text-[#9CB3BC] hover:text-[#172226] dark:hover:text-[#F5F2EA] hover:bg-[#F2EFE7] dark:hover:bg-[#113342] transition-colors"
          >
            {dir === 'rtl' ? (
              <SkipBack className="w-4 h-4" />
            ) : (
              <SkipForward className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Utility Controls */}
        <div className="flex items-center gap-0.5 sm:gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleRecord}
            aria-label={isRecording ? t.recordStopSave : t.recordStart}
            title={isRecording ? t.recordStopSave : t.recordStart}
            className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
              isRecording
                ? 'bg-red-600 text-white'
                : 'text-[#5A686E] dark:text-[#9CB3BC] hover:text-[#172226] dark:hover:text-[#F5F2EA] hover:bg-[#F2EFE7] dark:hover:bg-[#113342]'
            }`}
          >
            {isRecording ? (
              <Square className="w-3.5 h-3.5 fill-current" />
            ) : (
              <Disc className="w-4 h-4" />
            )}
          </button>

          <div className="relative" ref={timerRef}>
            <button
              type="button"
              onClick={() => setTimerMenuOpen((v) => !v)}
              aria-label={t.sleepTimer}
              title={t.sleepTimer}
              className={`h-9 px-2 rounded-lg flex items-center gap-1 text-xs font-mono-tabular transition-colors ${
                sleepRemainingSec !== null
                  ? 'bg-[#063B4F]/10 dark:bg-[#F0C674]/15 text-[#063B4F] dark:text-[#F0C674] font-semibold'
                  : 'text-[#5A686E] dark:text-[#9CB3BC] hover:text-[#172226] dark:hover:text-[#F5F2EA] hover:bg-[#F2EFE7] dark:hover:bg-[#113342]'
              }`}
            >
              <Clock className="w-4 h-4 shrink-0" />
              {sleepRemainingSec !== null && (
                <span className="hidden sm:inline">{formatSec(sleepRemainingSec)}</span>
              )}
            </button>

            {timerMenuOpen && (
              <div className="absolute bottom-11 end-0 w-44 py-1.5 rounded-xl border border-[#E4DFD3] dark:border-[#153947] bg-white dark:bg-[#0B242F] shadow-lg z-50">
                <div className="px-3 py-1.5 text-xs font-semibold text-[#5A686E] dark:text-[#9CB3BC] border-b border-[#E4DFD3] dark:border-[#153947]">
                  {t.sleepTimer}
                </div>
                {[15, 30, 60, 90].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => {
                      onSetSleepTimer(mins);
                      setTimerMenuOpen(false);
                    }}
                    className="w-full text-start px-3 py-2 text-xs text-[#172226] dark:text-[#F5F2EA] hover:bg-[#F2EFE7] dark:hover:bg-[#113342] font-mono-tabular"
                  >
                    {mins} {t.minutes}
                  </button>
                ))}
                {sleepRemainingSec !== null && (
                  <button
                    type="button"
                    onClick={() => {
                      onSetSleepTimer(null);
                      setTimerMenuOpen(false);
                    }}
                    className="w-full text-start px-3 py-2 text-xs text-red-700 dark:text-red-400 hover:bg-[#F2EFE7] dark:hover:bg-[#113342] border-t border-[#E4DFD3] dark:border-[#153947]"
                  >
                    {t.sleepOff}
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="hidden lg:flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={t.volume}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5A686E] dark:text-[#9CB3BC] hover:text-[#172226] dark:hover:text-[#F5F2EA]"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={isMuted ? 0 : volume}
              onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
              aria-label={t.volume}
              className="w-20 accent-[#063B4F] dark:accent-[#F0C674] cursor-pointer"
            />
          </div>

          {track.canFavorite && onToggleFavorite && (
            <button
              type="button"
              onClick={onToggleFavorite}
              aria-label={track.isFavorite ? t.removeFromFavorites : t.addToFavorites}
              className={`hidden sm:flex w-9 h-9 rounded-lg items-center justify-center transition-colors ${
                track.isFavorite
                  ? 'text-[#B8862D] dark:text-[#F0C674]'
                  : 'text-[#5A686E] dark:text-[#9CB3BC] hover:text-[#172226] dark:hover:text-[#F5F2EA]'
              }`}
            >
              <Heart className={`w-4 h-4 ${track.isFavorite ? 'fill-current' : ''}`} />
            </button>
          )}

          <button
            type="button"
            onClick={onShare}
            aria-label={t.shareStation}
            className="hidden sm:flex w-9 h-9 rounded-lg items-center justify-center text-[#5A686E] dark:text-[#9CB3BC] hover:text-[#172226] dark:hover:text-[#F5F2EA] hover:bg-[#F2EFE7] dark:hover:bg-[#113342] transition-colors"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
