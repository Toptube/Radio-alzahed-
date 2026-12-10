import {
  Captions,
  Disc,
  Heart,
  Pause,
  Play,
  RotateCcw,
  Share2,
  SkipBack,
  SkipForward,
  Square,
} from 'lucide-react';
import { useEffect, useRef } from 'react';
import { LangCode, UIStrings } from '../i18n/translations';
import { ActiveTrackInfo } from './PlayerDock';

interface LivePlayerStageProps {
  track: ActiveTrackInfo;
  isPlaying: boolean;
  isBuffering: boolean;
  hasError: boolean;
  isRecording: boolean;
  recordingSec: number;
  liveMetaTitle: string;
  liveMetaNext: string;
  captionsActive: boolean;
  captionsLoading: boolean;
  captionHeader: string;
  captionText: string;
  captionError: string;
  analyser: AnalyserNode | null;
  lang: LangCode;
  t: UIStrings;
  dir: 'rtl' | 'ltr';
  totalStations: number;
  onTogglePlay: () => void;
  onRetry: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleRecord: () => void;
  onToggleCaptions: () => void;
  onToggleFavorite?: () => void;
  onShare: () => void;
}

export function LivePlayerStage({
  track,
  isPlaying,
  isBuffering,
  hasError,
  isRecording,
  recordingSec,
  liveMetaTitle,
  liveMetaNext,
  captionsActive,
  captionsLoading,
  captionHeader,
  captionText,
  captionError,
  analyser,
  t,
  dir,
  totalStations,
  onTogglePlay,
  onRetry,
  onPrev,
  onNext,
  onToggleRecord,
  onToggleCaptions,
  onToggleFavorite,
  onShare,
}: LivePlayerStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const bars = 48;
    const dataArray = analyser ? new Uint8Array(analyser.frequencyBinCount) : null;
    let phase = 0;
    const activeAudio = isPlaying && !isBuffering && !hasError;

    const render = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      if (analyser && dataArray && activeAudio) {
        analyser.getByteFrequencyData(dataArray);
      }

      const gap = 3;
      const barWidth = Math.max(2, (w - gap * (bars - 1)) / bars);
      phase += activeAudio ? 0.09 : 0.015;

      for (let i = 0; i < bars; i++) {
        let norm = isBuffering ? 0.14 : 0.08;
        if (activeAudio) {
          if (analyser && dataArray) {
            const idx = Math.min(dataArray.length - 1, Math.floor((i / bars) * (dataArray.length * 0.65)));
            const sample = dataArray[idx] / 255;
            const fallbackWave = 0.14 + 0.16 * Math.abs(Math.sin(phase + i * 0.35));
            norm = Math.max(sample, fallbackWave * 0.75);
          } else {
            norm =
              0.22 +
              0.55 *
                Math.abs(Math.sin(phase + i * 0.28)) *
                Math.abs(Math.cos(phase * 0.6 + i * 0.15));
          }
        }

        const barH = Math.max(3, norm * (h - 4));
        const x = i * (barWidth + gap);
        const y = (h - barH) / 2;

        ctx.fillStyle = activeAudio
          ? i % 3 === 0
            ? '#F5CC7A'
            : 'rgba(245, 204, 122, 0.68)'
          : 'rgba(245, 204, 122, 0.24)';
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barH, 2);
        ctx.fill();
      }

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [analyser, isPlaying, isBuffering, hasError]);

  const formatDuration = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <section
      aria-label={t.nowPlaying}
      className="rounded-2xl border border-[#153947] bg-[#063B4F] dark:bg-[#0B242F] text-[#FAF8F3] p-4 sm:p-8 space-y-5 shadow-sm"
    >
      {/* Main Stage Body */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-5 sm:gap-7">
        <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 min-w-0 flex-1">
          <div className="w-16 h-16 sm:w-24 sm:h-24 rounded-2xl bg-[#042B3A] dark:bg-[#061820] border border-[#F5CC7A]/25 flex items-center justify-center p-2.5 sm:p-3 shrink-0">
            <img
              src="/assets/aistudio/_______788dbfd6.png"
              alt={t.brandName}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain"
            />
          </div>

          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#F5CC7A]">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-semibold shrink-0">
                  {hasError
                    ? t.streamError
                    : isBuffering
                    ? t.buffering
                    : isPlaying
                    ? track.isLive
                      ? t.playing
                      : t.nowPlaying
                    : t.paused}
                </span>
                <span aria-hidden="true">·</span>
                <span className="truncate text-[#DDE6EA]">{track.subtitle}</span>
              </div>
              <span className="text-[#DDE6EA]/80 tabular-nums shrink-0">
                {totalStations} {t.stationsCountLabel}
              </span>
            </div>

            <h1 className="font-display text-xl sm:text-3xl font-bold leading-snug text-white">
              {track.title}
            </h1>

            {liveMetaTitle && (
              <p className="text-xs sm:text-sm text-[#DDE6EA] leading-relaxed">
                <span className="text-[#F5CC7A] font-medium">{t.liveStreamProgram}: </span>
                {liveMetaTitle}
                {liveMetaNext ? ` · ${t.nextProgram}: ${liveMetaNext}` : ''}
              </p>
            )}
          </div>
        </div>

        {/* Transport Controls: Prev / Play-Pause / Next (arrows always point outward) */}
        <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/10">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={dir === 'rtl' ? onNext : onPrev}
              aria-label={dir === 'rtl' ? t.nextStation : t.previousStation}
              title={dir === 'rtl' ? t.nextStation : t.previousStation}
              className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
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
                className="w-12 h-12 rounded-full bg-red-600 hover:bg-red-500 text-white flex items-center justify-center transition-colors"
              >
                <RotateCcw className="w-5 h-5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onTogglePlay}
                aria-label={isPlaying ? t.paused : t.playNow}
                className="w-12 h-12 rounded-full bg-[#F5CC7A] hover:bg-[#F8D896] text-[#063B4F] flex items-center justify-center transition-colors shadow-sm"
              >
                {isBuffering ? (
                  <span className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                ) : isPlaying ? (
                  <Pause className="w-5 h-5 fill-current" />
                ) : (
                  <Play className="w-5 h-5 fill-current ms-0.5" />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={dir === 'rtl' ? onPrev : onNext}
              aria-label={dir === 'rtl' ? t.previousStation : t.nextStation}
              title={dir === 'rtl' ? t.previousStation : t.nextStation}
              className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
            >
              {dir === 'rtl' ? (
                <SkipBack className="w-4 h-4" />
              ) : (
                <SkipForward className="w-4 h-4" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {track.canFavorite && onToggleFavorite && (
              <button
                type="button"
                onClick={onToggleFavorite}
                aria-label={track.isFavorite ? t.removeFromFavorites : t.addToFavorites}
                className={`w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors ${
                  track.isFavorite ? 'text-[#F5CC7A]' : 'text-white'
                }`}
              >
                <Heart className={`w-4 h-4 ${track.isFavorite ? 'fill-current' : ''}`} />
              </button>
            )}
            <button
              type="button"
              onClick={onShare}
              aria-label={t.shareStation}
              className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Audio Frequency Visualizer Canvas */}
      <div className="pt-1">
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="w-full h-14 sm:h-16 block"
        />
      </div>

      {/* Bottom Utility Strip: Internal MP3 Stream Recording + Microphone-Free Audio Transcription */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-white/10">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleRecord}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              isRecording
                ? 'bg-red-600 text-white hover:bg-red-700'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            {isRecording ? (
              <>
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>
                  {t.recordStopSave} ({formatDuration(recordingSec)})
                </span>
              </>
            ) : (
              <>
                <Disc className="w-3.5 h-3.5 text-[#F5CC7A]" />
                <span>{t.recordStart}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleCaptions}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              captionsActive
                ? 'bg-[#F5CC7A] text-[#063B4F] font-semibold'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <Captions className="w-3.5 h-3.5" />
            <span>{captionsActive ? t.liveCaptionStop : t.liveCaptionBtn}</span>
          </button>
        </div>
      </div>

      {/* Microphone-Free Internal Stream Transcription Box */}
      {captionsActive && (
        <div className="p-3.5 rounded-xl bg-[#042B3A] dark:bg-[#061820] border border-[#F5CC7A]/25 text-xs sm:text-sm leading-relaxed text-[#FAF8F3] space-y-2">
          {captionError ? (
            <p className="text-amber-300 font-medium">{captionError}</p>
          ) : (
            <>
              <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-[#F5CC7A]">
                <span>{captionHeader || t.liveCaptionListening}</span>
                {captionsLoading && (
                  <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin shrink-0" />
                )}
              </div>
              <p className="max-h-48 overflow-y-auto whitespace-pre-wrap leading-loose">
                {captionText || t.liveCaptionEmpty}
              </p>
            </>
          )}
        </div>
      )}
    </section>
  );
}
