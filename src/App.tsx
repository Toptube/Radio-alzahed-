import { Bookmark, Moon, Search, Sun } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LivePlayerStage } from './components/LivePlayerStage';
import { ActiveTrackInfo, PlayerDock } from './components/PlayerDock';
import { PrayerTimesRibbon } from './components/PrayerTimesRibbon';
import { StationCard } from './components/StationCard';
import { TopBar } from './components/TopBar';
import hisnAzkarTexts from './data/hisnAzkarTexts.json';
import { ALL_STATIONS, RadioStation } from './data/stations';
import {
  LANGUAGES,
  LangCode,
  OriginSchool,
  StationCategory,
  TRANSLATIONS,
} from './i18n/translations';

const STORAGE_FAVS = 'alzahed_favorites_v1';
const STORAGE_LANG = 'alzahed_lang_v1';
const STORAGE_THEME = 'alzahed_theme_v1';

interface PlayTarget {
  station: RadioStation;
}

interface FallbackPlan {
  station: RadioStation;
  urls: string[];
  index: number;
}

interface AzkarChapterEntry {
  arTitle: string;
  enTitle: string;
  items: { ar: string; count: number; en: string }[];
}

const HISN_TEXT_MAP = hisnAzkarTexts as Record<string, AzkarChapterEntry>;

export default function App() {
  const [lang, setLang] = useState<LangCode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LANG) as LangCode | null;
      if (saved && LANGUAGES.some((l) => l.code === saved)) return saved;
    } catch {
      // ignore
    }
    return 'ar';
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_THEME) === 'dark';
    } catch {
      return false;
    }
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_FAVS);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [category, setCategory] = useState<StationCategory>('all');
  const [origin, setOrigin] = useState<OriginSchool>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Mounted <audio> element + attempt/fallback guard + failed-host proxy routing
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const attemptIdRef = useRef(0);
  const fallbackPlanRef = useRef<FallbackPlan | null>(null);
  const bufferTimeoutRef = useRef<number | null>(null);
  const playbackStartedForAttemptRef = useRef(false);
  const isSwitchingSourceRef = useRef(false);
  const failedDirectHostsRef = useRef<Set<string>>(new Set());
  const volumeRef = useRef(0.85);
  const isMutedRef = useRef(false);

  const [playTarget, setPlayTarget] = useState<PlayTarget>(() => {
    const params = new URLSearchParams(window.location.search);
    const stationId = params.get('station');
    const matched = stationId
      ? ALL_STATIONS.find((s) => s.id === stationId)
      : undefined;
    return { station: matched || ALL_STATIONS[0] };
  });

  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [volume, setVolume] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);
  const [sleepRemainingSec, setSleepRemainingSec] = useState<number | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Live ICY Stream Program Info
  const [liveMetaTitle, setLiveMetaTitle] = useState('');
  const [liveMetaNext, setLiveMetaNext] = useState('');

  // Live MP3 Recording State (direct internal stream, no microphone)
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSec, setRecordingSec] = useState(0);
  const recordAbortRef = useRef<AbortController | null>(null);
  const recordedChunksRef = useRef<Uint8Array[]>([]);
  const recordTargetTitleRef = useRef<string>('recording');

  // Microphone-Free Internal Audio Transcription State
  const [captionsActive, setCaptionsActive] = useState(false);
  const [captionsLoading, setCaptionsLoading] = useState(false);
  const [captionHeader, setCaptionHeader] = useState('');
  const [captionText, setCaptionText] = useState('');
  const [captionError, setCaptionError] = useState('');

  const t = TRANSLATIONS[lang];
  const dir = LANGUAGES.find((l) => l.code === lang)?.dir || 'rtl';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    document.title = `${t.brandName} — ${t.brandSubtitle}`;
    try {
      localStorage.setItem(STORAGE_LANG, lang);
    } catch {
      // ignore
    }
  }, [lang, dir, t.brandName, t.brandSubtitle]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem(STORAGE_THEME, darkMode ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_FAVS, JSON.stringify(favorites));
    } catch {
      // ignore
    }
  }, [favorites]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2800);
  }, []);

  const filteredStations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_STATIONS.filter((st) => {
      if (showFavoritesOnly && !favorites.includes(st.id)) return false;
      if (category !== 'all' && st.category !== category) return false;
      if (origin !== 'all' && st.origin !== origin) return false;
      if (!q) return true;
      const allNames = Object.values(st.names).join(' ').toLowerCase();
      const allSubtitles = Object.values(st.subtitles).join(' ').toLowerCase();
      return allNames.includes(q) || allSubtitles.includes(q);
    });
  }, [showFavoritesOnly, category, origin, searchQuery, favorites]);

  const clearBufferTimeout = useCallback(() => {
    if (bufferTimeoutRef.current !== null) {
      window.clearTimeout(bufferTimeoutRef.current);
      bufferTimeoutRef.current = null;
    }
  }, []);

  const advanceFallbackRef = useRef<((expectedAttempt: number) => void) | null>(null);

  const tryCurrentCandidate = useCallback(
    (myAttempt: number) => {
      if (myAttempt !== attemptIdRef.current) return;
      const plan = fallbackPlanRef.current;
      const audio = audioRef.current;
      if (!audio || !plan || plan.index >= plan.urls.length) {
        clearBufferTimeout();
        isSwitchingSourceRef.current = false;
        setIsBuffering(false);
        setIsPlaying(false);
        setHasError(true);
        return;
      }

      const candidateUrl = plan.urls[plan.index];

      clearBufferTimeout();
      playbackStartedForAttemptRef.current = false;
      isSwitchingSourceRef.current = true;
      setHasError(false);
      setIsBuffering(true);

      // Watchdog: if candidate hasn't started playing within 9s, jump to next candidate (or proxy)
      bufferTimeoutRef.current = window.setTimeout(() => {
        if (
          myAttempt === attemptIdRef.current &&
          !playbackStartedForAttemptRef.current
        ) {
          if (!candidateUrl.startsWith('/api/')) {
            try {
              failedDirectHostsRef.current.add(new URL(candidateUrl).host);
            } catch {
              // ignore
            }
          }
          advanceFallbackRef.current?.(myAttempt);
        }
      }, 9000);

      audio.volume = isMutedRef.current ? 0 : volumeRef.current;
      audio.src = candidateUrl;
      audio.load();
      audio.play().catch((err: unknown) => {
        if (myAttempt !== attemptIdRef.current) return;
        const name = (err as { name?: string })?.name || '';
        if (name === 'AbortError') return;
        if (name === 'NotAllowedError') {
          clearBufferTimeout();
          isSwitchingSourceRef.current = false;
          setIsBuffering(false);
          setIsPlaying(false);
          setHasError(false);
          return;
        }
        advanceFallbackRef.current?.(myAttempt);
      });
    },
    [clearBufferTimeout]
  );

  advanceFallbackRef.current = (expectedAttempt: number) => {
    if (expectedAttempt !== attemptIdRef.current) return;
    const plan = fallbackPlanRef.current;
    if (!plan) return;
    const failedUrl = plan.urls[plan.index];
    if (failedUrl && !failedUrl.startsWith('/api/')) {
      try {
        failedDirectHostsRef.current.add(new URL(failedUrl).host);
      } catch {
        // ignore
      }
    }
    if (plan.index + 1 < plan.urls.length) {
      plan.index += 1;
      tryCurrentCandidate(expectedAttempt);
    } else {
      clearBufferTimeout();
      isSwitchingSourceRef.current = false;
      setIsBuffering(false);
      setIsPlaying(false);
      setHasError(true);
    }
  };

  useEffect(() => {
    return () => {
      attemptIdRef.current += 1;
      clearBufferTimeout();
      audioRef.current?.pause();
      recordAbortRef.current?.abort();
    };
  }, [clearBufferTimeout]);

  useEffect(() => {
    volumeRef.current = volume;
    isMutedRef.current = isMuted;
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const buildCandidateUrls = useCallback((station: RadioStation): string[] => {
    const proxyPrimary = `/api/stream-proxy?url=${encodeURIComponent(station.url)}`;
    const proxyBackup = station.backupUrl
      ? `/api/stream-proxy?url=${encodeURIComponent(station.backupUrl)}`
      : null;

    const shouldPreferProxy = (rawUrl: string): boolean => {
      try {
        const u = new URL(rawUrl);
        // Radiojar 302s to plain http:// (mixed-content blocked in HTTPS iframes); non-443 ports are often blocked on mobile carriers
        if (u.hostname.includes('radiojar.com')) return true;
        if (u.port && u.port !== '443') return true;
        if (failedDirectHostsRef.current.has(u.host)) return true;
        return false;
      } catch {
        return true;
      }
    };

    const list: string[] = [];
    const addUnique = (u: string | null | undefined) => {
      if (u && !list.includes(u)) list.push(u);
    };

    if (shouldPreferProxy(station.url) || !station.supportsCors) {
      // Same-origin HTTPS proxy on candidate #0 plays synchronously inside user click without mixed-content or port blocks
      addUnique(proxyPrimary);
      if (proxyBackup) addUnique(proxyBackup);
      addUnique(station.url);
      addUnique(station.backupUrl);
    } else {
      addUnique(station.url);
      if (station.backupUrl && !shouldPreferProxy(station.backupUrl)) {
        addUnique(station.backupUrl);
      }
      addUnique(proxyPrimary);
      if (proxyBackup) addUnique(proxyBackup);
    }

    return list;
  }, []);

  const startPlayback = useCallback(
    (target: PlayTarget) => {
      const urls = buildCandidateUrls(target.station);
      setPlayTarget(target);
      fallbackPlanRef.current = {
        station: target.station,
        urls,
        index: 0,
      };
      const myAttempt = ++attemptIdRef.current;
      tryCurrentCandidate(myAttempt);
    },
    [buildCandidateUrls, tryCurrentCandidate]
  );

  // Fetch Live ICY Program Title for current station
  useEffect(() => {
    const streamUrl = playTarget.station.url;
    let cancelled = false;

    const loadMeta = async () => {
      try {
        const res = await fetch(
          `/api/stream-meta?url=${encodeURIComponent(streamUrl)}`
        );
        if (!res.ok) return;
        const data = (await res.json()) as { title?: string; next?: string };
        if (!cancelled) {
          setLiveMetaTitle(data.title || '');
          setLiveMetaNext(data.next || '');
        }
      } catch {
        // silent fallback
      }
    };

    loadMeta();
    const interval = window.setInterval(loadMeta, 30000);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [playTarget]);

  // Microphone-Free Internal Audio Transcription Effect
  useEffect(() => {
    if (!captionsActive) return;

    const azkarKey = playTarget.station.azkarTextKey;
    if (azkarKey && HISN_TEXT_MAP[azkarKey]) {
      const entry = HISN_TEXT_MAP[azkarKey];
      setCaptionHeader(t.liveCaptionAzkarSource);
      setCaptionError('');
      setCaptionsLoading(false);
      const formatted = entry.items
        .map((item) => {
          const countTag = item.count > 1 ? ` (×${item.count})` : '';
          const base = `${item.ar}${countTag}`;
          return lang !== 'ar' && item.en ? `${base}\n${item.en}` : base;
        })
        .join('\n\n');
      setCaptionText(formatted);
      return;
    }

    const streamUrl = playTarget.station.url;
    let cancelled = false;
    const ac = new AbortController();
    setCaptionHeader(t.liveCaptionListening);
    setCaptionError('');
    setCaptionText('');

    const runLoop = async () => {
      let rolling = '';
      let failCount = 0;

      while (!cancelled) {
        setCaptionsLoading(true);
        try {
          const offset =
            !playTarget.station.isLive && audioRef.current
              ? Math.floor(audioRef.current.currentTime || 0)
              : 0;

          const res = await fetch(
            `/api/transcribe-stream?url=${encodeURIComponent(streamUrl)}&offset=${offset}`,
            { signal: ac.signal }
          );
          if (!res.ok) throw new Error('Transcribe error');
          const data = (await res.json()) as { text?: string; silent?: boolean };
          if (cancelled) break;
          failCount = 0;
          setCaptionError('');

          const piece = (data.text || '').trim();
          if (piece) {
            const combined = `${rolling} ${piece}`.trim();
            rolling =
              combined.length > 700
                ? combined.slice(-700).replace(/^\S+\s*/, '')
                : combined;
            setCaptionText(rolling);
          }
        } catch {
          if (cancelled) break;
          failCount += 1;
          if (failCount >= 2 && !rolling) {
            setCaptionError(t.liveCaptionErrorStream);
            break;
          }
        } finally {
          if (!cancelled) setCaptionsLoading(false);
        }

        if (cancelled) break;
        await new Promise((r) => window.setTimeout(r, 1200));
      }
    };

    runLoop();

    return () => {
      cancelled = true;
      ac.abort();
      setCaptionsLoading(false);
    };
  }, [
    captionsActive,
    playTarget,
    lang,
    t.liveCaptionAzkarSource,
    t.liveCaptionListening,
    t.liveCaptionErrorStream,
  ]);

  // MediaSession integration
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    const st = playTarget.station;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: st.names[lang] || st.names.ar,
      artist: st.subtitles[lang] || t.brandName,
      album: t.brandName,
      artwork: [
        {
          src: '/assets/aistudio/_______788dbfd6.png',
          sizes: '512x512',
          type: 'image/png',
        },
      ],
    });
  }, [playTarget, lang, t.brandName]);

  // Sleep Timer Countdown
  useEffect(() => {
    if (sleepRemainingSec === null) return;
    if (sleepRemainingSec <= 0) {
      attemptIdRef.current += 1;
      clearBufferTimeout();
      audioRef.current?.pause();
      setSleepRemainingSec(null);
      return;
    }
    const timer = window.setInterval(() => {
      setSleepRemainingSec((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [sleepRemainingSec, clearBufferTimeout]);

  // Recording Timer
  useEffect(() => {
    if (!isRecording) return;
    const interval = window.setInterval(() => {
      setRecordingSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isRecording]);

  const stopAndSaveRecording = useCallback(() => {
    recordAbortRef.current?.abort();
    recordAbortRef.current = null;
    setIsRecording(false);

    const chunks = recordedChunksRef.current;
    recordedChunksRef.current = [];
    setRecordingSec(0);

    if (chunks.length === 0) {
      showToast(t.recordingFailed);
      return;
    }

    const totalLen = chunks.reduce((acc, c) => acc + c.byteLength, 0);
    const merged = new Uint8Array(totalLen);
    let offset = 0;
    for (const c of chunks) {
      merged.set(c, offset);
      offset += c.byteLength;
    }

    const blob = new Blob([merged], { type: 'audio/mpeg' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeTitle = recordTargetTitleRef.current
      .replace(/[^\w\u0600-\u06FF-]+/g, '_')
      .slice(0, 40);
    a.href = url;
    a.download = `alzahed_${safeTitle || 'radio'}.mp3`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    showToast(t.recordingSaved);
  }, [showToast, t.recordingFailed, t.recordingSaved]);

  const handleToggleRecord = useCallback(async () => {
    if (isRecording) {
      stopAndSaveRecording();
      return;
    }

    const streamUrl = playTarget.station.url;
    recordTargetTitleRef.current = playTarget.station.names.en;

    const ac = new AbortController();
    recordAbortRef.current = ac;
    recordedChunksRef.current = [];
    setRecordingSec(0);
    setIsRecording(true);

    try {
      const response = await fetch(
        `/api/record-stream?url=${encodeURIComponent(streamUrl)}`,
        { signal: ac.signal }
      );
      if (!response.ok || !response.body) {
        throw new Error('Stream unavailable');
      }
      const reader = response.body.getReader();
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        if (value) recordedChunksRef.current.push(value);
      }
    } catch {
      if (!ac.signal.aborted) {
        setIsRecording(false);
        setRecordingSec(0);
        showToast(t.recordingFailed);
      }
    }
  }, [isRecording, playTarget, stopAndSaveRecording, showToast, t.recordingFailed]);

  const handleToggleCaptions = useCallback(() => {
    setCaptionsActive((prev) => {
      const next = !prev;
      if (next && !isPlaying && !isBuffering) {
        startPlayback(playTarget);
      }
      if (!next) {
        setCaptionError('');
      }
      return next;
    });
  }, [isPlaying, isBuffering, startPlayback, playTarget]);

  const stopPlayback = useCallback(() => {
    attemptIdRef.current += 1;
    clearBufferTimeout();
    isSwitchingSourceRef.current = false;
    playbackStartedForAttemptRef.current = false;
    audioRef.current?.pause();
    setIsPlaying(false);
    setIsBuffering(false);
  }, [clearBufferTimeout]);

  const handleSelectStation = useCallback(
    (station: RadioStation) => {
      if (playTarget.station.id === station.id) {
        if (isPlaying || isBuffering) {
          stopPlayback();
        } else {
          startPlayback({ station });
        }
        return;
      }
      startPlayback({ station });
    },
    [playTarget, isPlaying, isBuffering, startPlayback, stopPlayback]
  );

  const handleTogglePlay = useCallback(() => {
    if (isPlaying || isBuffering) {
      stopPlayback();
    } else {
      startPlayback(playTarget);
    }
  }, [playTarget, isPlaying, isBuffering, startPlayback, stopPlayback]);

  const handlePrevNext = useCallback(
    (delta: number) => {
      const list = filteredStations.length > 0 ? filteredStations : ALL_STATIONS;
      const idx = list.findIndex((s) => s.id === playTarget.station.id);
      const nextIdx =
        idx === -1 ? 0 : (idx + delta + list.length) % list.length;
      startPlayback({ station: list[nextIdx] });
    },
    [playTarget, filteredStations, startPlayback]
  );

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const handleShare = useCallback(
    async (station?: RadioStation) => {
      const targetStation = station || playTarget.station;
      const url = new URL(window.location.href);
      url.searchParams.set('station', targetStation.id);
      const shareUrl = url.toString();
      const shareTitle = `${targetStation.names[lang] || targetStation.names.ar} — ${t.brandName}`;

      if (navigator.share) {
        try {
          await navigator.share({
            title: shareTitle,
            text: t.brandSubtitle,
            url: shareUrl,
          });
          return;
        } catch {
          // fallback to clipboard
        }
      }
      try {
        await navigator.clipboard.writeText(shareUrl);
        showToast(t.copiedLink);
      } catch {
        showToast(t.copiedLink);
      }
    },
    [playTarget, lang, t.brandName, t.brandSubtitle, t.copiedLink, showToast]
  );

  const activeTrackInfo: ActiveTrackInfo = useMemo(() => {
    const st = playTarget.station;
    return {
      id: st.id,
      title: st.names[lang] || st.names.ar,
      subtitle: st.subtitles[lang] || st.subtitles.ar,
      source: st.source,
      isLive: st.isLive,
      canFavorite: true,
      isFavorite: favorites.includes(st.id),
    };
  }, [playTarget, lang, favorites]);

  const categoryGroups: { id: Exclude<StationCategory, 'all'>; title: string }[] = [
    { id: 'official', title: t.groupOfficial },
    { id: 'adhan', title: t.groupAdhan },
    { id: 'adhkar', title: t.groupAdhkar },
    { id: 'tawasheeh', title: t.groupTawasheeh },
    { id: 'hadith', title: t.groupHadith },
    { id: 'tafsir', title: t.groupTafsir },
    { id: 'seerah', title: t.groupSeerah },
    { id: 'quran', title: t.groupQuran },
  ];

  const showGroupedByCategory =
    !showFavoritesOnly && category === 'all' && !searchQuery.trim();

  return (
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col bg-[#FAF8F3] dark:bg-[#061820] text-[#172226] dark:text-[#F5F2EA] bg-islamic-lattice pb-24">
      <TopBar
        lang={lang}
        onChangeLang={setLang}
        onResetHome={() => {
          setShowFavoritesOnly(false);
          setCategory('all');
          setOrigin('all');
          setSearchQuery('');
        }}
        t={t}
      />

      <PrayerTimesRibbon
        lang={lang}
        t={t}
        origin={origin}
        onChangeOrigin={setOrigin}
        category={category}
        onChangeCategory={setCategory}
        showFavoritesOnly={showFavoritesOnly}
        onToggleFavoritesOnly={() => setShowFavoritesOnly((v) => !v)}
        favoritesCount={favorites.length}
        totalStations={filteredStations.length}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8">
        <div className="py-5 sm:py-7 space-y-6">
          {/* Always-Visible Prominent Live Player Stage */}
          <LivePlayerStage
            track={activeTrackInfo}
            isPlaying={isPlaying}
            isBuffering={isBuffering}
            hasError={hasError}
            isRecording={isRecording}
            recordingSec={recordingSec}
            liveMetaTitle={liveMetaTitle}
            liveMetaNext={liveMetaNext}
            captionsActive={captionsActive}
            captionsLoading={captionsLoading}
            captionHeader={captionHeader}
            captionText={captionText}
            captionError={captionError}
            analyser={null}
            lang={lang}
            t={t}
            dir={dir}
            totalStations={filteredStations.length}
            onTogglePlay={handleTogglePlay}
            onRetry={() => startPlayback(playTarget)}
            onPrev={() => handlePrevNext(-1)}
            onNext={() => handlePrevNext(1)}
            onToggleRecord={handleToggleRecord}
            onToggleCaptions={handleToggleCaptions}
            onToggleFavorite={() => toggleFavorite(playTarget.station.id)}
            onShare={() => handleShare()}
          />

          {/* Workspace Toolbar: Search & Theme Toggle */}
          <section className="flex items-center justify-between gap-2.5">
            <div className="relative flex-1 max-w-lg min-w-0">
              <Search className="w-4 h-4 text-[#5A686E] dark:text-[#9CB3BC] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full h-10 ps-10 pe-4 rounded-xl border border-[#E4DFD3] dark:border-[#153947] bg-white dark:bg-[#0B242F] text-sm text-[#172226] dark:text-[#F5F2EA] placeholder:text-[#5A686E] dark:placeholder:text-[#9CB3BC] focus:outline-none focus:border-[#063B4F] dark:focus:border-[#F0C674]"
              />
            </div>

            <button
              type="button"
              onClick={() => setDarkMode((v) => !v)}
              aria-label={darkMode ? t.lightMode : t.darkMode}
              title={darkMode ? t.lightMode : t.darkMode}
              className="h-10 px-3 rounded-xl border border-[#E4DFD3] dark:border-[#153947] bg-white dark:bg-[#0B242F] text-xs font-medium text-[#172226] dark:text-[#F5F2EA] inline-flex items-center gap-1.5 hover:border-[#063B4F]/40 dark:hover:border-[#F0C674]/40 transition-colors whitespace-nowrap shrink-0"
            >
              {darkMode ? (
                <Sun className="w-4 h-4 text-[#F0C674]" />
              ) : (
                <Moon className="w-4 h-4 text-[#063B4F]" />
              )}
              <span className="hidden sm:inline">
                {darkMode ? t.lightMode : t.darkMode}
              </span>
            </button>
          </section>

          {/* Stations Grid / Grouped Sections / Empty States */}
          {showFavoritesOnly && favorites.length === 0 ? (
            <div className="py-16 px-4 text-center rounded-2xl border border-[#E4DFD3] dark:border-[#153947] bg-white dark:bg-[#0B242F] space-y-3">
              <Bookmark className="w-8 h-8 mx-auto text-[#B8862D] dark:text-[#F0C674]" />
              <h3 className="font-display text-xl font-bold">{t.noFavoritesTitle}</h3>
              <p className="text-sm text-[#5A686E] dark:text-[#9CB3BC] max-w-md mx-auto">
                {t.noFavoritesDesc}
              </p>
              <button
                type="button"
                onClick={() => setShowFavoritesOnly(false)}
                className="mt-2 px-4 py-2 rounded-lg bg-[#063B4F] text-[#F5CC7A] dark:bg-[#F0C674] dark:text-[#061820] text-sm font-medium"
              >
                {t.browseStations}
              </button>
            </div>
          ) : filteredStations.length === 0 ? (
            <div className="py-16 px-4 text-center rounded-2xl border border-[#E4DFD3] dark:border-[#153947] bg-white dark:bg-[#0B242F] space-y-3">
              <h3 className="font-display text-xl font-bold">{t.noResultsTitle}</h3>
              <p className="text-sm text-[#5A686E] dark:text-[#9CB3BC] max-w-md mx-auto">
                {t.noResultsDesc}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setCategory('all');
                  setOrigin('all');
                  setShowFavoritesOnly(false);
                }}
                className="mt-2 px-4 py-2 rounded-lg bg-[#063B4F] text-[#F5CC7A] dark:bg-[#F0C674] dark:text-[#061820] text-sm font-medium"
              >
                {t.resetFilters}
              </button>
            </div>
          ) : showGroupedByCategory ? (
            <div className="space-y-8">
              {categoryGroups.map((group) => {
                const items = filteredStations.filter(
                  (st) => st.category === group.id
                );
                if (items.length === 0) return null;
                return (
                  <section key={group.id} className="space-y-3">
                    <div className="flex items-baseline justify-between gap-3 border-b border-[#E4DFD3] dark:border-[#153947] pb-2">
                      <h2 className="font-display text-lg sm:text-xl font-bold text-[#063B4F] dark:text-[#F0C674]">
                        {group.title}
                      </h2>
                      <span className="text-xs text-[#5A686E] dark:text-[#9CB3BC] tabular-nums shrink-0">
                        {items.length} {t.stationsCountLabel}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {items.map((station) => (
                        <StationCard
                          key={station.id}
                          station={station}
                          lang={lang}
                          t={t}
                          isCurrent={playTarget.station.id === station.id}
                          isPlaying={isPlaying}
                          isBuffering={isBuffering}
                          isFavorite={favorites.includes(station.id)}
                          onSelect={handleSelectStation}
                          onToggleFavorite={toggleFavorite}
                          onShare={handleShare}
                        />
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          ) : (
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredStations.map((station) => (
                <StationCard
                  key={station.id}
                  station={station}
                  lang={lang}
                  t={t}
                  isCurrent={playTarget.station.id === station.id}
                  isPlaying={isPlaying}
                  isBuffering={isBuffering}
                  isFavorite={favorites.includes(station.id)}
                  onSelect={handleSelectStation}
                  onToggleFavorite={toggleFavorite}
                  onShare={handleShare}
                />
              ))}
            </section>
          )}
        </div>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#E4DFD3] dark:border-[#153947] py-5 px-4 sm:px-6 lg:px-8 text-xs text-[#5A686E] dark:text-[#9CB3BC]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            {t.brandName} · {t.brandSubtitle}
          </span>
          <span className="tabular-nums">
            {ALL_STATIONS.length} {t.stationsCountLabel}
          </span>
        </div>
      </footer>

      {/* Toast Feedback */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[#063B4F] text-[#F5CC7A] dark:bg-[#F0C674] dark:text-[#061820] text-xs sm:text-sm font-medium shadow-lg whitespace-nowrap"
        >
          {toastMsg}
        </div>
      )}

      {/* Compact Sticky Bottom Dock */}
      <PlayerDock
        track={activeTrackInfo}
        isPlaying={isPlaying}
        isBuffering={isBuffering}
        hasError={hasError}
        isRecording={isRecording}
        recordingSec={recordingSec}
        volume={volume}
        isMuted={isMuted}
        sleepRemainingSec={sleepRemainingSec}
        t={t}
        dir={dir}
        onTogglePlay={handleTogglePlay}
        onRetry={() => startPlayback(playTarget)}
        onPrev={() => handlePrevNext(-1)}
        onNext={() => handlePrevNext(1)}
        onToggleRecord={handleToggleRecord}
        onChangeVolume={(v) => {
          setVolume(v);
          if (v > 0 && isMuted) setIsMuted(false);
        }}
        onToggleMute={() => setIsMuted((m) => !m)}
        onToggleFavorite={() => toggleFavorite(playTarget.station.id)}
        onShare={() => handleShare()}
        onSetSleepTimer={(mins) =>
          setSleepRemainingSec(mins === null ? null : mins * 60)
        }
      />
      {/* Persistent DOM Audio Element for Reliable Mobile & Iframe Playback */}
      <audio
        ref={audioRef}
        playsInline
        preload="none"
        className="hidden"
        onPlaying={() => {
          clearBufferTimeout();
          isSwitchingSourceRef.current = false;
          playbackStartedForAttemptRef.current = true;
          setIsPlaying(true);
          setIsBuffering(false);
          setHasError(false);
        }}
        onWaiting={() => {
          const audio = audioRef.current;
          if (audio && !audio.paused) {
            setIsBuffering(true);
          }
        }}
        onStalled={() => {
          const audio = audioRef.current;
          if (audio && !audio.paused && playbackStartedForAttemptRef.current) {
            setIsBuffering(true);
          }
        }}
        onPause={() => {
          if (isSwitchingSourceRef.current) return;
          clearBufferTimeout();
          setIsPlaying(false);
          setIsBuffering(false);
        }}
        onEnded={() => {
          clearBufferTimeout();
          isSwitchingSourceRef.current = false;
          setIsPlaying(false);
          setIsBuffering(false);
        }}
        onError={() => {
          clearBufferTimeout();
          advanceFallbackRef.current?.(attemptIdRef.current);
        }}
      />
    </div>
  );
}
