"use client";

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Volume2, 
  VolumeX, 
  Play, 
  Pause, 
  Maximize2, 
  Minimize2, 
  Sparkles, 
  Film, 
  Zap, 
  ShieldCheck, 
  Sliders, 
  CheckCircle2,
  RotateCcw
} from 'lucide-react';
import clsx from 'clsx';

export default function PromoSection() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState('00:00');
  const [duration, setDuration] = useState('00:00');
  const [isLoaded, setIsLoaded] = useState(false);
  const [showMuteHint, setShowMuteHint] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [showControlsTemporarily, setShowControlsTemporarily] = useState(false);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleVideoContainerClick = (e: React.MouseEvent) => {
    if (e.target === videoRef.current || (e.target as HTMLElement).classList.contains('video-overlay-click')) {
      togglePlay();
    }
    setShowControlsTemporarily(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      setShowControlsTemporarily(false);
    }, 3500);
  };

  const playPromiseRef = useRef<Promise<void> | null>(null);

  const safePlay = async () => {
    if (videoRef.current && videoRef.current.paused) {
      try {
        const promise = videoRef.current.play();
        playPromiseRef.current = promise;
        await promise;
        setIsPlaying(true);
      } catch (err: any) {
        // Silently catch AbortError when play() is interrupted by pause() or autoplay policy
        if (err.name !== 'AbortError') {
          console.warn("Playback notice:", err?.message || err);
        }
      } finally {
        playPromiseRef.current = null;
      }
    }
  };

  const safePause = async () => {
    if (videoRef.current) {
      // If play promise is still pending, wait for it to settle before calling pause()
      if (playPromiseRef.current) {
        try {
          await playPromiseRef.current;
        } catch (_) {}
      }
      if (!videoRef.current.paused) {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    }
  };

  // Sync muted state to video DOM element
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = isMuted;
    }
  }, [isMuted]);

  // Hide mute hint after 6 seconds or when user unmutes
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowMuteHint(false);
    }, 6000);
    return () => clearTimeout(timer);
  }, []);

  // Pause video when out of viewport or when tab is hidden to optimize scroll performance
  useEffect(() => {
    const videoElem = videoRef.current;
    const containerElem = containerRef.current;
    if (!videoElem || !containerElem) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            safePlay();
          } else {
            safePause();
          }
        });
      },
      { threshold: 0.15 }
    );

    observer.observe(containerElem);

    const handleVisibilityChange = () => {
      if (document.hidden) {
        safePause();
      } else {
        const rect = containerElem.getBoundingClientRect();
        const inView = rect.top < window.innerHeight && rect.bottom > 0;
        if (inView) {
          safePlay();
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const togglePlay = () => {
    if (isPlaying) {
      safePause();
    } else {
      safePlay();
    }
  };

  const formatTime = (timeInSeconds: number) => {
    if (isNaN(timeInSeconds)) return '00:00';
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = Math.floor(timeInSeconds % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const toggleMute = () => {
    if (videoRef.current) {
      const nextMutedState = !isMuted;
      videoRef.current.muted = nextMutedState;
      setIsMuted(nextMutedState);
      setShowMuteHint(false);
    }
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().then(() => {
        setIsFullscreen(true);
      }).catch((err) => console.error("Fullscreen error:", err));
    } else {
      document.exitFullscreen().then(() => {
        setIsFullscreen(false);
      }).catch((err) => console.error("Exit fullscreen error:", err));
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const current = videoRef.current.currentTime;
      const total = videoRef.current.duration;
      if (total && !isNaN(total) && total > 0) {
        setProgress((current / total) * 100);
        setCurrentTime(formatTime(current));
        setDuration(formatTime(total));
      }
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current && videoRef.current.duration && !isNaN(videoRef.current.duration)) {
      setDuration(formatTime(videoRef.current.duration));
      setIsLoaded(true);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const seekPercentage = parseFloat(e.target.value);
    if (videoRef.current && videoRef.current.duration) {
      const newTime = (seekPercentage / 100) * videoRef.current.duration;
      videoRef.current.currentTime = newTime;
      setProgress(seekPercentage);
    }
  };

  const videoFeatures = [
    { title: "Ultra-Fast Matching", desc: "Swipe through verified creative profiles instant & local." },
    { title: "Dynamic Portfolios", desc: "Showcase high-resolution photos and video showreels." },
    { title: "Direct Negotiations", desc: "Keep 100% of your earnings with custom direct contracts." },
  ];

  return (
    <section id="promo" className="py-20 px-4 sm:px-6 bg-[#09090C] relative overflow-hidden z-20">
      {/* Background Lighting Gradients */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-gradient-to-r from-purple-600/15 via-pink-600/10 to-purple-800/15 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-purple-500/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Scaled Down Container (max-w-4xl instead of max-w-6xl) */}
      <div className="max-w-4xl mx-auto relative z-10">
        {/* Header Typography */}
        <div className="text-center mb-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-purple-500/15 to-pink-500/15 border border-purple-500/30 text-purple-300 text-xs font-bold uppercase tracking-wider mb-4 shadow-lg shadow-purple-500/5 backdrop-blur-md"
          >
            <Film className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
            App Preview & Promo
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight mb-4 leading-tight"
          >
            See Modelstry <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-rose-400">In Motion</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-gray-300 max-w-xl mx-auto text-sm sm:text-base font-light leading-relaxed"
          >
            Get an exclusive look inside the app. Designed for models, photographers, videographers, and agencies to match, book, and build extraordinary projects.
          </motion.p>
        </div>

        {/* Video Player Card Frame - Scaled Down */}
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="relative"
        >
          {/* Outer Glowing Border */}
          <div className="absolute -inset-[1px] bg-gradient-to-r from-purple-500/40 via-pink-500/40 to-purple-600/40 rounded-3xl blur-[8px] opacity-70 group-hover:opacity-100 transition duration-500" />

          {/* Window Container */}
          <div 
            ref={containerRef}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onClick={handleVideoContainerClick}
            className="relative bg-[#111116] border border-white/15 rounded-3xl overflow-hidden shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] backdrop-blur-2xl group cursor-pointer"
          >
            {/* Window Top Title Bar */}
            <div className="px-4 py-3 bg-[#17171E] border-b border-white/10 flex items-center justify-between z-20 relative select-none">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500/80 inline-block" />
                <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80 inline-block" />
                <span className="w-2.5 h-2.5 rounded-full bg-green-500/80 inline-block" />
              </div>
              
              <div className="flex items-center gap-2 text-[11px] font-mono text-gray-400 bg-black/40 px-3 py-0.5 rounded-full border border-white/5">
                <Sparkles className="w-3 h-3 text-purple-400" />
                <span>Modelstry_Official_Promo.mp4</span>
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  4K Ultra HD
                </span>
              </div>
            </div>

            {/* Video Container Area */}
            <div className="relative aspect-video bg-black flex items-center justify-center overflow-hidden">
              {/* Loading Skeleton */}
              {!isLoaded && (
                <div className="absolute inset-0 bg-[#0F0F14] flex flex-col items-center justify-center gap-3 z-10">
                  <div className="w-10 h-10 rounded-full border-2 border-purple-500 border-t-transparent animate-spin" />
                  <span className="text-xs text-gray-400 font-mono tracking-wider">LOADING PROMO VIDEO...</span>
                </div>
              )}

              {/* HTML5 Video Tag with Optimizations */}
              <video
                ref={videoRef}
                className="w-full h-full object-cover transform-gpu will-change-transform"
                autoPlay
                loop
                muted={isMuted}
                playsInline
                preload="metadata"
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                onCanPlay={() => setIsLoaded(true)}
              >
                <source src="/promo.MP4" type="video/mp4" />
                Your browser does not support the video tag.
              </video>

              {/* Floating Mute Prompt Toast */}
              <AnimatePresence>
                {showMuteHint && isMuted && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute top-3 right-3 z-30 pointer-events-none"
                  >
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/80 backdrop-blur-md border border-purple-500/40 text-white text-[11px] font-medium shadow-xl">
                      <VolumeX className="w-3.5 h-3.5 text-purple-400 animate-bounce" />
                      <span>Video is muted. Tap to unmute!</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Central Play/Pause Overlay Flash on Pause */}
              {!isPlaying && isLoaded && (
                <div 
                  className="video-overlay-click absolute inset-0 bg-black/50 backdrop-blur-[2px] flex items-center justify-center z-20 transition-all duration-300"
                >
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="w-16 h-16 rounded-full bg-purple-600/90 text-white flex items-center justify-center shadow-[0_0_30px_rgba(168,85,247,0.6)] border border-white/20 hover:scale-110 transition-transform pointer-events-none"
                  >
                    <Play className="w-7 h-7 fill-current ml-1" />
                  </motion.div>
                </div>
              )}

              {/* Bottom Video Controls Overlay - Hidden naturally, shown ONLY on hover/click/paused */}
              <div 
                className={clsx(
                  "absolute bottom-0 left-0 right-0 p-3 sm:p-4 bg-gradient-to-t from-black/95 via-black/70 to-transparent z-30 transition-all duration-300",
                  (!isPlaying || isHovered || showControlsTemporarily)
                    ? "opacity-100 pointer-events-auto"
                    : "opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto"
                )}
              >
                {/* Progress Bar Slider */}
                <div className="mb-3 relative flex items-center group/slider">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="0.1"
                    value={progress}
                    onChange={handleSeek}
                    className="w-full h-1.5 bg-white/20 rounded-lg appearance-none cursor-pointer accent-purple-500 hover:h-2 transition-all"
                  />
                  <div 
                    className="absolute left-0 h-1.5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg pointer-events-none group-hover/slider:h-2 transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                {/* Controls Bar */}
                <div className="flex items-center justify-between gap-4">
                  {/* Left Controls: Play/Pause & Time */}
                  <div className="flex items-center gap-3">
                    <button
                      onClick={togglePlay}
                      className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors border border-white/10"
                      title={isPlaying ? "Pause" : "Play"}
                      aria-label={isPlaying ? "Pause video" : "Play video"}
                    >
                      {isPlaying ? (
                        <Pause className="w-4 h-4 text-white" />
                      ) : (
                        <Play className="w-4 h-4 text-white fill-current" />
                      )}
                    </button>

                    <div className="text-xs font-mono text-gray-300 tracking-wide">
                      <span>{currentTime}</span>
                      <span className="text-gray-500 mx-1">/</span>
                      <span className="text-gray-400">{duration}</span>
                    </div>
                  </div>

                  {/* Right Controls: Sound Toggle Icon & Fullscreen */}
                  <div className="flex items-center gap-2 sm:gap-3">
                    {/* Primary Mute / Unmute Button */}
                    <button
                      onClick={toggleMute}
                      className={clsx(
                        "flex items-center gap-2 px-3.5 py-2 rounded-xl transition-all duration-300 border font-medium text-xs shadow-lg",
                        isMuted
                          ? "bg-purple-600/30 hover:bg-purple-600/50 text-purple-200 border-purple-500/40 animate-pulse"
                          : "bg-white/15 hover:bg-white/25 text-white border-white/20"
                      )}
                      title={isMuted ? "Click to Unmute" : "Click to Mute"}
                      aria-label={isMuted ? "Unmute audio" : "Mute audio"}
                    >
                      {isMuted ? (
                        <>
                          <VolumeX className="w-4 h-4 text-purple-400" />
                          <span className="hidden sm:inline-block">Unmute</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-4 h-4 text-green-400" />
                          {/* Audio Wave animation when unmuted */}
                          <div className="flex items-center gap-0.5 h-3">
                            <span className="w-0.5 h-full bg-green-400 animate-[bounce_1s_infinite_100ms]" />
                            <span className="w-0.5 h-2/3 bg-green-400 animate-[bounce_1s_infinite_300ms]" />
                            <span className="w-0.5 h-full bg-green-400 animate-[bounce_1s_infinite_200ms]" />
                          </div>
                          <span className="hidden sm:inline-block text-green-300">Sound On</span>
                        </>
                      )}
                    </button>

                    {/* Fullscreen Button */}
                    <button
                      onClick={toggleFullscreen}
                      className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors border border-white/10"
                      title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
                      aria-label="Toggle Fullscreen"
                    >
                      {isFullscreen ? (
                        <Minimize2 className="w-4 h-4" />
                      ) : (
                        <Maximize2 className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Features Highlights Below Video */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
          {videoFeatures.map((feat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 + index * 0.1 }}
              className="p-6 rounded-2xl bg-white/[0.02] border border-white/10 backdrop-blur-xl flex items-start gap-4 hover:border-purple-500/30 transition-colors"
            >
              <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-white font-bold text-base mb-1">{feat.title}</h4>
                <p className="text-gray-400 text-sm font-light leading-relaxed">{feat.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
