/*
MIT License

Copyright (c) 2023 Jordan-Gilliam

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
*/
import React from "react";
("use client");
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
const Image = "img";
import {
  Maximize,
  Minimize,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "../../_shared/cn.js";
const Button = "button";
const Slider = ({ value, onValueChange, max, step }) => (
  <input
    type="range"
    value={value[0]}
    max={max}
    step={step}
    onChange={(e) => onValueChange([+e.target.value])}
  />
);
const hoverTransition = {
  duration: 0.18,
  ease: [0.2, 0, 0, 1],
};
const hoverSpring = {
  type: "spring",
  duration: 0.3,
  bounce: 0,
};
const HoverVideoPlayerContext = createContext(null);
const useHoverVideoPlayer = () => {
  const context = useContext(HoverVideoPlayerContext);
  if (!context) {
    throw new Error(
      "useHoverVideoPlayer must be used within a HoverVideoPlayer",
    );
  }
  return context;
};
function debounce(func, wait) {
  let timeoutId = null;
  const debouncedFn = (...args) => {
    if (timeoutId) clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), wait);
  };
  debouncedFn.cancel = () => {
    if (timeoutId) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
  };
  return debouncedFn;
}
function isVimeoUrl(url) {
  return url.includes("player.vimeo.com/video/") || url.includes("vimeo.com/");
}
const HoverVideoPlayer = ({
  videoSrc,
  thumbnailSrc,
  hoverOverlay,
  pausedOverlay,
  loadingOverlay,
  playbackStartDelay = 0,
  restartOnPaused = false,
  unloadVideoOnPaused = false,
  playbackRangeStart,
  playbackRangeEnd,
  muted: initialMuted = false,
  loop = true,
  preload = "metadata",
  className,
  style,
  onHoverStart,
  onHoverEnd,
  enableControls = false,
  cropTop = 0,
  cropBottom = 0,
  isVimeo = false,
}) => {
  const isVimeoVideo = isVimeo || isVimeoUrl(videoSrc);
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const playbackTimeoutRef = useRef(null);
  const lastPlayAttemptRef = useRef(0);
  const seekProgressHandlerRef = useRef(null);
  const [state, setState] = useState({
    isHovering: false,
    isPlaying: false,
    isLoading: false,
    progress: 0,
    muted: initialMuted,
    volume: 1,
    isPiP: false,
    isMobile: false,
    controlsVisible: false,
    showThumbnail: true,
    isInView: false,
  });
  const checkMobile = useMemo(
    () =>
      debounce(() => {
        setState((prev) => ({ ...prev, isMobile: window.innerWidth <= 768 }));
      }, 200),
    [],
  );
  const handleTouchStart = useCallback(() => {
    if (state.isMobile) {
      setState((prev) => ({ ...prev, controlsVisible: !prev.controlsVisible }));
    }
  }, [state.isMobile]);
  const handleHoverStart = useCallback(() => {
    if (!state.isMobile) {
      console.log("Hover start");
      setState((prev) => ({ ...prev, isHovering: true }));
      onHoverStart?.();
    }
  }, [state.isMobile, onHoverStart]);
  const handleHoverEnd = useCallback(() => {
    if (!state.isMobile) {
      console.log("Hover end");
      setState((prev) => ({ ...prev, isHovering: false }));
      onHoverEnd?.();
    }
  }, [state.isMobile, onHoverEnd]);
  const playVideo = useCallback(() => {
    if (!videoRef.current || !state.isInView) {
      console.log("PlayVideo blocked:", {
        hasVideo: !!videoRef.current,
        isInView: state.isInView,
      });
      return;
    }
    const video = videoRef.current;
    console.log("Attempting to play video:", {
      readyState: video.readyState,
      paused: video.paused,
      currentSrc: video.currentSrc,
    });
    setState((prev) => ({ ...prev, isLoading: true }));
    const attemptPlay = () => {
      video
        .play()
        .then(() => {
          console.log("Video play success");
          setState((prev) => ({
            ...prev,
            isLoading: false,
            isPlaying: true,
            showThumbnail: false,
          }));
        })
        .catch((error) => {
          console.log("Video play error:", error.name);
          if (error.name === "NotAllowedError") {
            setState((prev) => ({
              ...prev,
              isLoading: false,
              showThumbnail: true,
            }));
          } else if (error.name !== "AbortError") {
            console.error("HoverVideoPlayer: Playback error:", error);
            setState((prev) => ({
              ...prev,
              isLoading: false,
              showThumbnail: true,
            }));
          }
        });
    };
    if (video.readyState >= 3) {
      console.log("Video ready, attempting immediate play");
      attemptPlay();
    } else {
      console.log("Video not ready, waiting for canplay event");
      const handleCanPlay = () => {
        console.log("Canplay event fired");
        video.removeEventListener("canplay", handleCanPlay);
        attemptPlay();
      };
      video.addEventListener("canplay", handleCanPlay);
    }
  }, [state.isInView]);
  const pauseVideo = useCallback(() => {
    if (!videoRef.current) return;
    videoRef.current.pause();
    setState((prev) => ({
      ...prev,
      isPlaying: false,
      showThumbnail: true,
    }));
    if (restartOnPaused) {
      videoRef.current.currentTime = playbackRangeStart || 0;
    }
  }, [restartOnPaused, playbackRangeStart]);
  useEffect(() => {
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => {
      window.removeEventListener("resize", checkMobile);
      checkMobile.cancel();
    };
  }, [checkMobile]);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const isNowInView = entry.isIntersecting;
          setState((prev) => ({ ...prev, isInView: isNowInView }));
          if (!isNowInView) {
            pauseVideo();
          }
        });
      },
      {
        root: null,
        rootMargin: "50px",
        threshold: 0.1,
      },
    );
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    return () => observer.disconnect();
  }, [pauseVideo]);
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !state.isInView) return;
    const handlers = {
      loadstart: () => {
        console.log("Video loadstart");
        setState((prev) => ({ ...prev, isLoading: true }));
      },
      loadeddata: () => {
        console.log("Video loadeddata", {
          readyState: video.readyState,
          duration: video.duration,
          paused: video.paused,
          isHovering: state.isHovering,
          controlsVisible: state.controlsVisible,
        });
        setState((prev) => ({ ...prev, isLoading: false }));
        if (state.isHovering || state.controlsVisible) {
          console.log(
            "Video loaded and hover/controls active, attempting play",
          );
          playVideo();
        }
      },
      timeupdate: () => {
        if (!Number.isFinite(video.duration) || video.duration <= 0) return;
        const nextProgress = (video.currentTime / video.duration) * 100;
        setState((prev) => ({ ...prev, progress: nextProgress }));
      },
      canplay: () => {
        console.log("Video canplay event");
      },
      playing: () => {
        console.log("Video playing");
        setState((prev) => ({
          ...prev,
          isLoading: false,
          isPlaying: true,
          showThumbnail: false,
        }));
      },
      pause: () => {
        console.log("Video paused");
        setState((prev) => ({
          ...prev,
          isPlaying: false,
          showThumbnail: true,
        }));
      },
      error: (e) => {
        const videoError = e.target.error;
        console.error("Video error:", {
          code: videoError?.code,
          message: videoError?.message,
          currentSrc: video.currentSrc,
        });
        setState((prev) => ({
          ...prev,
          isLoading: false,
          showThumbnail: true,
        }));
      },
    };
    Object.entries(handlers).forEach(([event, handler]) => {
      video.addEventListener(event, handler);
    });
    if (!video.src) {
      console.log("Setting video source:", videoSrc);
      video.src = videoSrc;
      video.load();
    }
    return () => {
      Object.entries(handlers).forEach(([event, handler]) => {
        video.removeEventListener(event, handler);
      });
    };
  }, [
    state.isInView,
    state.isHovering,
    state.controlsVisible,
    playVideo,
    videoSrc,
  ]);
  useEffect(() => {
    console.log("Playback control effect:", {
      isInView: state.isInView,
      isMobile: state.isMobile,
      controlsVisible: state.controlsVisible,
      isHovering: state.isHovering,
    });
    if (!state.isInView) {
      console.log("Not in view, skipping playback");
      return;
    }
    if (isVimeoVideo) {
      return;
    }
    let playbackTimeout;
    if (state.isMobile) {
      if (state.controlsVisible) {
        console.log("Mobile controls visible, playing");
        playVideo();
      } else {
        console.log("Mobile controls hidden, pausing");
        pauseVideo();
      }
    } else if (state.isHovering) {
      console.log(
        "Hovering, scheduling playback with delay:",
        playbackStartDelay,
      );
      playbackTimeout = setTimeout(() => {
        console.log("Playback delay completed, attempting to play");
        playVideo();
      }, playbackStartDelay);
    } else {
      console.log("Not hovering, pausing");
      pauseVideo();
    }
    return () => {
      if (playbackTimeout) {
        console.log("Clearing playback timeout");
        clearTimeout(playbackTimeout);
      }
    };
  }, [
    state.isInView,
    state.isMobile,
    state.controlsVisible,
    state.isHovering,
    playVideo,
    pauseVideo,
    playbackStartDelay,
    isVimeoVideo,
  ]);
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = state.muted;
    video.volume = state.volume;
  }, [state.muted, state.volume]);
  const togglePlayPause = useCallback(() => {
    if (state.isPlaying) {
      pauseVideo();
    } else {
      playVideo();
    }
  }, [state.isPlaying, pauseVideo, playVideo]);
  const toggleMute = useCallback(() => {
    setState((prev) => ({ ...prev, muted: !prev.muted }));
  }, []);
  const togglePiP = useCallback(async () => {
    if (!document.pictureInPictureEnabled) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
        setState((prev) => ({ ...prev, isPiP: false }));
      } else if (videoRef.current) {
        await videoRef.current.requestPictureInPicture();
        setState((prev) => ({ ...prev, isPiP: true }));
      }
    } catch (error) {
      console.error("PiP error:", error);
    }
  }, []);
  const setSeekProgressHandler = useCallback((handler) => {
    seekProgressHandlerRef.current = handler;
  }, []);
  const seekProgress = useCallback((value) => {
    const nextProgress = Math.min(100, Math.max(0, value));
    setState((prev) => ({ ...prev, progress: nextProgress }));
    if (seekProgressHandlerRef.current) {
      void seekProgressHandlerRef.current(nextProgress);
      return;
    }
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0) {
      return;
    }
    video.currentTime = (nextProgress / 100) * video.duration;
  }, []);
  const setProgress = useCallback((value) => {
    setState((prev) => ({ ...prev, progress: value }));
  }, []);
  const setVolume = useCallback((value) => {
    setState((prev) => ({ ...prev, volume: value }));
  }, []);
  const setVideoLoading = useCallback((isLoading) => {
    setState((prev) => ({ ...prev, isLoading }));
  }, []);
  const setVideoPlaying = useCallback((isPlaying) => {
    setState((prev) => ({
      ...prev,
      isPlaying,
      showThumbnail: !isPlaying,
    }));
  }, []);
  const contextValue = useMemo(
    () => ({
      isPlaying: state.isPlaying,
      isHovering: state.isHovering,
      isLoading: state.isLoading,
      progress: state.progress,
      volume: state.volume,
      muted: state.muted,
      isPiP: state.isPiP,
      isMobile: state.isMobile,
      controlsVisible: state.controlsVisible,
      videoRef,
      togglePlay: togglePlayPause,
      toggleMute,
      togglePiP,
      setVolume,
      setProgress,
      seekProgress,
      setSeekProgressHandler,
      setVideoLoading,
      setVideoPlaying,
      cropTop,
      cropBottom,
      thumbnailSrc,
    }),
    [
      state,
      togglePlayPause,
      toggleMute,
      togglePiP,
      setVolume,
      setProgress,
      seekProgress,
      setSeekProgressHandler,
      setVideoLoading,
      setVideoPlaying,
      cropTop,
      cropBottom,
      thumbnailSrc,
    ],
  );
  return (
    <HoverVideoPlayerContext.Provider value={contextValue}>
      <motion.div
        ref={containerRef}
        className={cn(
          "group relative cursor-pointer overflow-hidden",
          className,
        )}
        style={{
          ...style,
          paddingTop: `${cropTop}%`,
          paddingBottom: `${cropBottom}%`,
        }}
        onHoverStart={handleHoverStart}
        onHoverEnd={handleHoverEnd}
        onTouchStart={handleTouchStart}
      >
        {/* Video Element */}
        {state.isInView && (
          <HoverVideoPlayerVideo
            src={videoSrc}
            unloadVideoOnPaused={unloadVideoOnPaused}
            loop={loop}
            preload={preload}
          />
        )}

        {/* Thumbnail */}
        {thumbnailSrc && <HoverVideoPlayerThumbnail src={thumbnailSrc} />}

        {/* Overlays */}
        {pausedOverlay && (
          <HoverVideoPlayerPausedOverlay>
            {pausedOverlay}
          </HoverVideoPlayerPausedOverlay>
        )}
        {loadingOverlay && (
          <HoverVideoPlayerLoadingOverlay>
            {loadingOverlay}
          </HoverVideoPlayerLoadingOverlay>
        )}
        {hoverOverlay && !state.isMobile && (
          <HoverVideoPlayerHoverOverlay>
            {hoverOverlay}
          </HoverVideoPlayerHoverOverlay>
        )}

        {/* Controls */}
        {enableControls && (
          <HoverVideoPlayerControls>
            <div className="flex items-center space-x-2">
              <HoverVideoPlayerPlayPauseButton />
              <HoverVideoPlayerVolumeControl />
              <HoverVideoPlayerPiPButton />
            </div>
            <HoverVideoPlayerProgressBar />
          </HoverVideoPlayerControls>
        )}
      </motion.div>
    </HoverVideoPlayerContext.Provider>
  );
};
const HoverVideoPlayerVideo = ({ src, loop, preload }) => {
  const {
    videoRef,
    muted,
    cropTop,
    cropBottom,
    isHovering,
    isMobile,
    controlsVisible,
    setProgress,
    setSeekProgressHandler,
    setVideoLoading,
    setVideoPlaying,
  } = useHoverVideoPlayer();
  return (
    <video
      ref={videoRef}
      className={cn("absolute inset-0 h-full w-full object-cover")}
      style={{
        top: `-${cropTop}%`,
        bottom: `-${cropBottom}%`,
        height: `calc(100% + ${cropTop + cropBottom}%)`,
      }}
      muted={muted}
      loop={loop}
      preload={preload}
      playsInline
      crossOrigin="anonymous"
      aria-label="Video player"
    />
  );
};
const HoverVideoPlayerThumbnail = ({ src }) => {
  const { cropTop, cropBottom, isLoading, isPlaying } = useHoverVideoPlayer();
  const shouldReduceMotion = useReducedMotion();
  const shouldShowThumbnail = !isPlaying || isLoading;
  return (
    <motion.div
      className={cn(
        "pointer-events-none absolute inset-0 z-1 h-full w-full transform-gpu",
      )}
      style={{
        top: `-${cropTop}%`,
        bottom: `-${cropBottom}%`,
        height: `calc(100% + ${cropTop + cropBottom}%)`,
      }}
      animate={{
        opacity: shouldShowThumbnail ? 1 : 0,
        scale: shouldShowThumbnail ? 1 : 1.01,
      }}
      initial={false}
      transition={shouldReduceMotion ? { duration: 0 } : hoverTransition}
    >
      <Image
        src={src}
        alt="Video thumbnail"
        fill
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        className="object-cover"
        priority
      />
    </motion.div>
  );
};
const HoverVideoPlayerControls = ({ children }) => {
  const { isHovering, isMobile, controlsVisible } = useHoverVideoPlayer();
  const shouldReduceMotion = useReducedMotion();
  const shouldShowControls = isMobile ? controlsVisible : isHovering;
  return (
    <AnimatePresence initial={false}>
      {shouldShowControls && (
        <motion.div
          className="absolute right-0 bottom-0 left-0 z-40 bg-linear-to-t from-black to-transparent p-4"
          initial={
            shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }
          }
          animate={{ opacity: 1, y: 0 }}
          exit={
            shouldReduceMotion ? { opacity: 0, y: 0 } : { opacity: 0, y: 8 }
          }
          transition={shouldReduceMotion ? { duration: 0 } : hoverSpring}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
const HoverVideoPlayerHoverOverlay = ({ children }) => {
  const { isHovering, isLoading } = useHoverVideoPlayer();
  const shouldReduceMotion = useReducedMotion();
  return (
    <AnimatePresence initial={false}>
      {isHovering && !isLoading && (
        <motion.div
          className="absolute inset-0 z-30 flex items-center justify-center"
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={shouldReduceMotion ? { duration: 0 } : hoverTransition}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
const HoverVideoPlayerPausedOverlay = ({ children }) => {
  const { isPlaying, isLoading, isHovering } = useHoverVideoPlayer();
  const shouldReduceMotion = useReducedMotion();
  return (
    <AnimatePresence initial={false}>
      {!isPlaying && !isLoading && !isHovering && (
        <motion.div
          className="bg-opacity-50 absolute inset-0 z-10 flex items-center justify-center bg-black"
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={shouldReduceMotion ? { duration: 0 } : hoverTransition}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
const HoverVideoPlayerLoadingOverlay = ({ children }) => {
  const { isLoading } = useHoverVideoPlayer();
  const shouldReduceMotion = useReducedMotion();
  return (
    <AnimatePresence initial={false} mode="wait">
      {isLoading && (
        <motion.div
          className="bg-opacity-50 absolute inset-0 z-20 flex items-center justify-center bg-black"
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={shouldReduceMotion ? { duration: 0 } : hoverTransition}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
const HoverVideoPlayerPlayPauseButton = () => {
  const { isPlaying, togglePlay } = useHoverVideoPlayer();
  return (
    <Button
      size="icon"
      variant="ghost"
      onClick={togglePlay}
      className="hover:text-primary-foreground text-white"
      aria-label={isPlaying ? "Pause video" : "Play video"}
    >
      {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
    </Button>
  );
};
const HoverVideoPlayerVolumeControl = () => {
  const { muted, toggleMute, volume, setVolume } = useHoverVideoPlayer();
  return (
    <div className="flex items-center space-x-2">
      <Button
        size="icon"
        variant="ghost"
        onClick={toggleMute}
        className="hover:text-primary-foreground text-white"
        aria-label={muted ? "Unmute" : "Mute"}
      >
        {muted ? (
          <VolumeX className="h-6 w-6" />
        ) : (
          <Volume2 className="h-6 w-6" />
        )}
      </Button>
      <Slider
        className="w-24"
        value={[muted ? 0 : volume * 100]}
        min={0}
        max={100}
        step={1}
        onValueChange={(value) => setVolume(value[0] / 100)}
        aria-label="Volume"
      />
    </div>
  );
};
const HoverVideoPlayerProgressBar = () => {
  const { progress, seekProgress } = useHoverVideoPlayer();
  return (
    <Slider
      className="mt-2"
      value={[progress]}
      min={0}
      max={100}
      step={0.1}
      onValueChange={(value) => {
        seekProgress(value[0]);
      }}
      aria-label="Video progress"
    />
  );
};
const HoverVideoPlayerPiPButton = () => {
  const { isPiP, togglePiP } = useHoverVideoPlayer();
  return (
    <Button
      size="icon"
      variant="ghost"
      onClick={togglePiP}
      className="hover:text-primary-foreground text-white"
      aria-label={
        isPiP ? "Exit picture in picture" : "Enter picture in picture"
      }
    >
      {isPiP ? (
        <Minimize className="h-6 w-6" />
      ) : (
        <Maximize className="h-6 w-6" />
      )}
    </Button>
  );
};
const HoverVideoPaddingWrapper = ({ width, height, className, children }) => {
  return (
    <div
      style={{ "--width": width, "--height": height }}
      className={cn(
        className,
        "relative aspect-[var(--width)/var(--height)] [--radius:theme(borderRadius.xl)]",
      )}
    >
      <div className="absolute -inset-[var(--padding)] rounded-[calc(var(--radius)+var(--padding))] shadow-sm ring-1 ring-black/5 [--padding:theme(spacing.2)]" />
      {children}
    </div>
  );
};
HoverVideoPlayerControls.displayName = "HoverVideoPlayerControls";
HoverVideoPaddingWrapper.displayName = "HoverVideoPaddingWrapper";
HoverVideoPlayerHoverOverlay.displayName = "HoverVideoPlayerHoverOverlay";
HoverVideoPlayerPausedOverlay.displayName = "HoverVideoPlayerPausedOverlay";
HoverVideoPlayerLoadingOverlay.displayName = "HoverVideoPlayerLoadingOverlay";
HoverVideoPlayerPlayPauseButton.displayName = "HoverVideoPlayerPlayPauseButton";
HoverVideoPlayerVolumeControl.displayName = "HoverVideoPlayerVolumeControl";
HoverVideoPlayerProgressBar.displayName = "HoverVideoPlayerProgressBar";
HoverVideoPlayerPiPButton.displayName = "HoverVideoPlayerPiPButton";
export {
  HoverVideoPlayer,
  HoverVideoPlayerControls,
  HoverVideoPlayerHoverOverlay,
  HoverVideoPlayerPausedOverlay,
  HoverVideoPlayerLoadingOverlay,
  HoverVideoPlayerPlayPauseButton,
  HoverVideoPlayerVolumeControl,
  HoverVideoPlayerProgressBar,
  HoverVideoPlayerPiPButton,
  HoverVideoPaddingWrapper,
};
const movie =
  "data:video/webm;base64,GkXfo59ChoEBQveBAULygQRC84EIQoKEd2VibUKHgQJChYECGFOAZwEAAAAAAEdBEU2bdLpNu4tTq4QVSalmU6yBoU27i1OrhBZUrmtTrIHWTbuMU6uEElTDZ1OsggE0TbuMU6uEHFO7a1Osgkcr7AEAAAAAAABZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVSalmsCrXsYMPQkBNgIxMYXZmNjMuMS4xMDJXQYxMYXZmNjMuMS4xMDJEiYhAp3AAAAAAABZUrmvZrgEAAAAAAABQ14EBc8WIpFVzVSsqg2mcgQAitZyDdW5kiIEAhoVWX1ZQOYOBASPjg4QC+vCA4JKwggH0uoIBGJqBAlWwhFW5gQFV7oEA7AEAAAAAAAACAAASVMNn/nNzn2PAgGfImUWjh0VOQ09ERVJEh4xMYXZmNjMuMS4xMDJzc9ljwItjxYikVXNVKyqDaWfIpEWjh0VOQ09ERVJEh5dMYXZjNjMuMS4xMDIgbGlidnB4LXZwOWfIoUWjiERVUkFUSU9ORIeTMDA6MDA6MDMuMDAwMDAwMDAwAB9DtnUgRW3ngQCjRPWBAACAgkmDQgAfMBF2GDgkHBjaEAFof43iuze1/l9LwjNgSVe9RV1nk+yAWt8zmBipHeQl0ewCd4rvrvryr+pLCYAAAAAB0l6r//3hNOnLNb/93g40H9w6xJT40+7KlEyX4hTItxXUYKiK6PojnVDv95ZDhGx1a8OuDXQuvsp+lQyq2AnQljFkLK5UK5pvo98VLraMWRNGHINiK7a65rxf1QrYSRex94bXc2XJsDY1NmkC8z0eepj56vafvUL8xccB6U9QD6H5kdW1kFT7fh2d5UjEud0fu0NbuJcAuq2GYWCpGdvTiiOyauColQhIY3EvVxDezEzWBAV+Z8DjtZHXKU9L9ZnGJofjoBoHcZ6VkkONbqzYZo0GUbbMzJxh88AVfh1jg0QXed4zv9BFzqC8/0y2WnxFV4jn9pwx/8DopIPaZOKzEn+I1dLBagk5qWypBVrV95E/qp+VxPH3SaRFRjO6A3Ctv87VIqF9ltQiaGvrPVs9GWY4RbVa/GNPwMt0z1sJ6erZoKJ4R7S2459J5LuF3RNJjox6YXYrUcD8U03xgq+TCFNpA74pRIlC4GZMv6hjCLTmm2hSWyIm+92gRcJ3/DQtMKd3dyY90SDoAntI/qpJyV4VlqZQp6nCxATs7NPynW01Ls/nH5FGLnmzsqoHdYE7YGs90ZvuS49CBBhoZfGd+qikd63QAg3QlPXicbnKhiDQnYAnS//963AKssU0FEa3utZawvAPIybCFCLWVroBdMWeuSOuDrLiKLGNQRZz6Et6MxDP0AqrRGAIEEBUce36hYikg2zN9esjERSdHteOVaz7DCWwPq4BgkXUY4qCHPjBiFKNXTJ2m6pZtsRoETtZN4FFgZ5X6wi/hyOw6z+uiyG+KV+Mif/1EVOYV3+0xhHjfc0aQbjN9SFOUQi0bf6iXKPjFneFG4HPA1eezoE3ylWjLtOQzd7IU5QUQA+1dqO+ScNSlAt2YGk/FDw5gUzgV0W8qKu74jlCpAhcYCpHOkxQmd3B9ELx4BZa5Nba9zeNI+FTT0DCcwpRRyiyhKwtuQwz4aFGEYQ+YZHj5yFoRGRCWp+KLIA1fFCQDvysJFpltZcNU6r0s6VXYyx67+Pt2cR0n3FkUX6emeOP1qfOHrYrupqLK2HRis/IHPtiTqSYwWVfpHaafoPfBXpduKkzi2CezcmFwZfeVhcPMsi1N2FvWpAeghXPdBz0Y1fpcyEEGwJqBaUcE0ZD8oxuf7oycGTNkDNlDOL2YT5ND6tfgGFYQpIO49Not2eP7S94fzhk7zQ/69qGEapT0RDLLEy0rJRRQHg/gskjNsn92kUpGEgCmhkzPNTOghe++uwfQACyM8jfVNaC6X+oNwoutzABzAP2WhBmN43d/dm56XWiWyU9YFoN8MgbJLSp+ZVrv4ffaJzsSIFQqn85OGRCRUyPUsjI/gDIsTYtzwhA/aB9fbPpxXXxW8EbEe0WwJD7db/TFurTFLIINA/mhQB4zztRyyFiNQqJZ+16c2HBHYfnusMwqOob3ymh5TNfOaYQVbcHsAI9ouwPhXLqAExEF+xsZuB4xndufjJQWzSdECeGIxGt0gbOInlJtm6TDAo/OQFHrzAX0kN3L40jhkQHJOvGxx2a/uIvEB2pem5aLrf/SHiVjr3sKE9JkVxtZPDSCYP7dlpMFtxc8X1WI36MMQCjsIEAMgCGAECSHDhbQQADACfRfoAAAAAAAAlV4AgWR6jZBwBWaY2QPVo6+ABciYR7EKOtgQBkAIYAQJIcQFwhAAGAIAAAAAAAClXfQzP2t/RA2gBWdzw6LebC5cMAj9UGo8CBAJYAhgBAkpwgVuEAAYAgAAAAAAANVeEDuiRWm3FS2q1UoFZ75fn9YN6WBj48iUvjveNXRee0vbLN2TurldtAo+WBAMgAhgBAkpwwUwEAAYBgAAAAAAATVeAPPWX9KEPcD6DRnLimMlf5gFapKonQzgd6KLVObrHRhMwoAV4HE4Cl3Sbb2iaP1h1/n9/9sbKNQlAnWeSwNothBHuIkCy+pwVp4B+cAKPWgQD6AIYAQJKcWFHBAAGAYAAAAAAAFFXjTFqToSqUdrBcmIhlovwDpMQAVpumxw9rJwFVnmhLrUaB6ondueSoSrrxk05FBqnJC42vPezEiyCX2wPur2Cj4oEBLACGAECSnDBRAQABgGAAAAAAABNV41oKoZtmYQDy+IS4ng1JoM4AVqHLTE8aY0MgawmSJhD8Zy2IEe9bl//cPNC7uh+QblOf1YjMLhY8mYxwVnyWwviz88prq0P83CsAo9iBAV4AhgBAkpxgUEEAAYBgAAAAAAAMVeAODCk/zpa5y3+IVqHNv3RTisTKZe5Vm1jgAokhaS48GyPPxYk5WgZvggVZFhsQY/IL38zhjqrsep0qkfEcEjIAo+OBAZAAhgBAkpwkT4EAAYBwAAAAAAAWVd+EV2aahuzeu4xxS3u4V9NQ6lbbHlaem/W8k4yS0rB+oJBzh4pwkTf6NC/9axIDa+QffSbbDeGxzYaZeHY2uiuNKDHQ7DKsyosu5ACjQIKBAcIAhgBAkvDhO4QABmAAAAAAABRVP/Xe0ZvrjOEgD/54Z7+l88frAFWVJeyOduumdY2jScP2dHyZEHdzEbsVGacdzXGW6heY+4YOO376SV0JN1radUxcuY9+gr6XLoVM7Ti3QH33dcFGnlVHEejByKxBbMgrc7YFQK2OonMfIUWAo0F0gQH0AIYAwJLwoSeEABJwyEPf4gFwbAAAAABfVhgyWLBHHVq8G/7bAAIYpqE9PehZGVp9rCu4cTKISYbLdPcw7DMYcjLJcIPhR5pk18NpE+Z4fOI6zOjRGp45GQzCwkP4IDdhLjkvL+6HWRbUCpRyw/Sf2Yl5OVs4FgBWIV1KwqHoCAvBltZgmmUWJ3LjynMbnHuJvzujObV2weh8X5jbYbVTRrPxfoAbQ20aB0ZoxHfpauYMAZwVgPcGMYV2abVJw3lVzwtkeEd3BZGoVVvi4/oDaai/3K34ZDAFtJpEzL9u9OGu9N5TeCndYZaH/SLWeufx+mgu5IKSgFkDXwcvYQGp+/gvxQ4NRis8AlH4lDvLS1bvxbTGPXaKs3YPy436/oQwbwHTAzFVrioduNt7Tqw2bA7xKA0KHnavuiK8dp3DTDkjTLoV85Nn6U6qFqBq5iqkGuJgm/nns/KHsBbChHl153kxxrjJe0OzGWGnG/2/t8AAo9qBAiYAhgBAkvCxOAQABmAAAAAAAAxV6WtYtrrPBkUXigBWIVuyxR7uQfs07brTSRQ0BoLrwRlX+5VwNJTcBAkYB+70fy8Fr/x0e7H6YD69H0t/qtfICldXeQCj/IECWACGAECS8JE1BAAGIAAAAAAADVXpC2XHg4JyySwTDeBWIV0XoFabhuHjdA5tlbi+Hk5hjlB6ubUvNt40ofuNm2KRNRkArkPGbTu9bR3F8n53VVmVKyPkjyyecnDWcL8rNxCQHjBMYX48b5gCxiGdeQdQuVHEQ5OW/yCjQJmBAooAhgBAkvDBMgQACn+jAAAAAAAAFFXpAgSsA2Tj5O7Z1acVbgpYZ0qwViDbFtZERJx5vypgH2SEQhMZwlZd848i0wyRvhl9mqn9IL6jR7vUOCFFcswIu4e6ypjugLlV26PS9p6bUufyCYDVsXdjovZuaLP4kgoelzuTKEraT5aHm33t3FeceOvzXCPvkbLi1qZKp2ahYACjQIGBArwAhgBAkvBxLwQACA1MAAAAAAATVqJAecdrbEjRgNWvDvSThc81YFchVLACK7A0QBnxV9/Es8KSq85GsLxwpAe6PjQQprhhNSSsx0PtyGer1oK6UsuP6ckO/H3J2GICbPT8gjRakcrFpQQqqPVY/Klja/xEeNG0oMcNHlkefACj6oEC7gCGAECSnBxKwQABgHAAAAAAAB5Za9fahq0ig4AAwWZ2Vrimq/QkihFslGatIypijfBZjzBLohVQE4SVLo/XZ/jnqZox/1S2pUze66KMKKjF6B+Qw4HfN/Hl5eOEaoHUHnmK5TO/6wCjQIqBAyAAhgBAkpwkScEAAYBwAAAAAAAIWWu4Xnq11WBZlL9rgfmZ7YbDIgVWJhI3JWBdi4qSh/fVFM7WRUYF+1wypBalaNCyIL5gYwBMFWt08WG+3MqoX+cZzbMVwQ9cVmsT/k4iPlFo1Y4iouVgBcl59GXO+iTK75uZeNyBUUFj25YYos9Gjaa0PxajQPOBA1IAhgBAkpwYSKEAAYBwAAAAAAAyWWvXHK4Rwx7u+PzcKEq5gkbEQbOWBEn/UAG+FxELBwwJ+XfiE3bD0pnQToM+siZKAEJejq6f7kOpMipEGzZqU5riPdIOS0XnLiO3gqVQOBIrF3SKb7LrJUKBmcRXadi27hmrHnV81DiP5G+opv4aph7Ii9YaqJ0ZxToZ4bPqRD2YdwxufDUILybtZ4WauR0Cp0qPhdhSjoyRzdLL94m9P37y87pk8natmIltaxJyM9X022dNnCboGLfyVJ/vQfn2lZyW7MEJcJ7JS2plYQA38KtRzKmnihGMsN9QwACjQayBA4QAhgBAkpwoR4EABIB/jBmHVapkAAAAAABtWWvqoEgfoO5TFUFmpZRSEwkwwKznCffx5mJsn42jMfu64Tz97tmypM9pQKv1nnivMAswEzuDYRZBOX2yHe8dti5hFEe1+prsor0+T6EgZJ/vh9/hP4pZoMQzOKASNhsI9RWZb5DPIOTosOVcAFmVD6R2ssFIoswg19QCUVd887Z+oRHctZ5N+dH1YMDHdflgAozqc6F3Hpna40pvUGOtG8VTVMWcbVGoDpdpkCOo+Zar9zjNem+LZulKHO2cVTzOS5sWFH+PDj1p0uXNHTMek0uIVJxfkaC8NL1tCSoKbS801uWO+max/PUKI5qRYE8UK15R4ZPYtt9Ef+baPVKXvDIGStaxHC2LtZTxbEfhVK/BYKfwGGsNOFqjRsI2H061aH4LkDuzbl3DxAhgiou6q4Tg4YMIUvdF3SMrI82TnKvpJsufyleOoz/yUK6LBXt1hAH4PnpKrlOawqw6uO2mTKQM6vN1+EauzJc/GWSb1zEtkdUTnzaDtcYzhCxsHZ/zI9z0JMaIsVjeuGM1X6bAAKNArIEDtgCGAECS8IEkhAAGcAAAAAAAGVcP+oWHHdpcT8/Odh4FMSbPGgpQlR49QhBXIVjIZMdg2VgRW5/ExLGRXkVEnKQYrPqbMW/dkAlMF5GNOTHWcV1BzgkceOXIQVBJCwAAJ5dRKP01NUzEtW84jWfRkIRzXi8lAHFjMryTuBX6fU4ywJl9PIjzXh2XC0saf4exhFnWa1p9ho136ZTES8K211q5ACqmkN05VOCjROWBA+gAhgDAkvBxE4QAdHdnVFpZha6mK8bQi11JZhRzpElX8+8rxiejn+znh/R/shqtrHGQ/Cg5r+O+HAAUtQv49Gdul1/SAAAAAAGMWavD1Xn7sLm2AkN3vDSgzzaqszyk7fa4h8xYgwa73mnfMBrcD35yUKb8eCxxuXJb3nhLHgVodMr/MPpt126TTaEBBPVHNTeMFE9Vjd/FyNPYvIhHR4zAIjPuoYrplB2lO7QFlsNBU15e6EwDKoq3vBhcioVzidELqPrskcYp5TsPY2OWCETKFgkiZ5S58eLn7lBFCGAqqAN64843aA6gUMn45bCrVGIsg7SVJI7ZP/MPnnuPd1dFwIVIMpT9uqgtjMArv1IkM5tdkVB5xtIeJJ6mS9yDnRCSSC7V1Zx+XVcVcQC7RENKe+uhCQxdqXEbZ3o3/DMtIymDZ/NgEe2/u73OAbW40zxUQ1RRwRcRAPFC023eZA/QlJpsSdKQTfR4xyO7aFCa3SaPwsx98L/aF0ddfgHAa51uT8bu7Fglw8GZYEtDUA3NHvcc0QiswVv/A2j3PjUrL7GtIq5vcUMJfxeb+LbcotP8nJSbNoEvnn7K0BkYlRmBTz0nPR+OIbcLA3BSjEDjRYntM5dAdeaDrB9ORnaGWjk56riKoQdYPpyM7QpGEsGBL1EHWD6cjO0KRhLBgG0gJs+nIztCkYSwYCUkOGq+nIztCkYSwYBtICbPpyM7QpGEsGAlJDhqvpyM7QpGEsGBK/EQgXVMtfKyP4rwU+0ytoghV3ARrpuE9cRLtqrx4yTt578cykz3wk+11bCpNC6arNB77sdIH0DwYo0GGUHlO082EOD+GzMjesv4YDvyIuBjD6VngJ/oTqwj/Au0Vw/eUJZjhegvBsgLnvwGAwUjR4lb/s6obnQaPveS+WAq7/7kWHdR1EZZS+rNN7mKVluANK6A69UVXX+85JRx/8W5+63B9XDDhJPjh7Er2zqIKUc4udmAfz4HEs7JXXx3tYuvpn6cqxLi4mq6+O9rFde6iDvXib0IW6+O9rFc1wieJZv8T62N3AHZD6iwP6ktj4Wx467BkH/thXWbNE5svRHi7Qxht28d1BrtYlouEje4GamEGdIy1bKeNTxJjijtUhsQVhhgkh6eXpeZkQQdAUKcMHQWd+OZKn9MvcprqQiYtPShHYe7OFyforR5e6ROTT6akSzjALowVfexerdgLzJhEhknnkF+/hM+lBTmyQh98GB2hJ/iNbyDhqFZNn7Bj7JzDM8heuF7oQl4BRq+n85begA3LaZdjbdyDqV85cBdac+h1iRwznzvRmMCXeIX32WBxVHwCpIr+6kkvANSCjc3B4PVyECu12A/Nb8HIyAv+84tcGXs5xzP4SGrjRzLenzE+QiqkiqXELZtOCHiPjZYr2Z4FWyZqCYHj1qUtf2wBT9D5oCVLnNCbJ+LYcJUDJWZ9eTxlIut32ZIfrIQd4ecG5947i1IItPf1dqDNTkaVJEEZVSb8DyVLJ75AXnciYRHVsI78faDU7ocqk1R0JUpIFHAga7729HR6PQAnie8ClDsKMKjGadaUh0tYcztl6urQZj9BIy5kkChjLWgG+EGFJns77I7eUPTNg70ZbynwAv5GjEP31MxORAFWAhpUtqF34VI7CidXms3I12u7tYrrwA4IKNA9IEEGgCGAECS8IEgBAAGcAAAAAAAKVl5ojmn0Ciu4FNIMTYp5jPQd2N2CLLU4W3zFNfzJNPRxSJalMKP2GMAWbZtxpNroX17j/qo97ngX2CIHNCjfvdjGbwu44PvEQwNHf5yldx2qyqUNg8aXC8A3EJKS6UZQzNuTUpHOrpyjCIcH2QXizEPVNDAcvm04wfd2pKxxdh8norMFsvmDxcN3zUy8cgxg0nsPc+/QJ4Gtb2K9OlsQMw1YXipH6Gadc6shTUFmcbQgZqbTIGJGzVdPU/XTOJLsLLMklyOIVO7j/KTLnquNrOjtc9C3FVKJWKxg8jp2DijQPOBBEwAhgBAkvCBH4QABnAAAAAAAClZsDyqLF1ACF2RkCM70wN4KoSZLiMSW6vI9uJZ3mHaPYsdFLZ+TtxW8FmIxairtBOwj6aiG36ivH+2JEO49AzWUoYygjJK0RcbIoHY4/zt13gjc+Z1w7R4YyvYh26bA/mXrNBGnxCW3BXuMZsIiV/J287Ej7UqTZtilhoEmTgsgIxFUzbrxb6WJdGojiDZ7E7ryf7oAkZ9l/O63WeetRsMbi1Ha6TqioUrm8zPtyrok0+omllWGa4X4WnKir7MGKnEegYd4gnP3CzDAwSZUYURmKaU2nJKn74ApMUy+aCjQLuBBH4AhgBAkvBhHwQABgAAAAAAACpZeaZtbkmsPVb0iDqn5ornrZyqFtdAm38LeR2A//cu228mZp0MMLvBNwBZiMo8s/UPpKRzRM2xr0QVcUALjmUSadGtS2fWmP9VEz1jLrqqCaowmI3NTd34QhD9T3SptsG7Gnc5wxyBgwBPOW3pJHS5SLgFH9d76Du2yBBQaIJhfgKIWgNoZfUMlmY1Y3lut8fPkkBba9aZPRiUmlQ9fs8loA+1qo1Ao0EmgQSwAIYAQJLwkRuEAApwxIAAAAAAADVaYHRAbXWCDH2E66p24BaoajBKuP38OCzHvlgaJ9EurRHmX/D+2rUUH0FIzTTY9yBSP7v2UGXbP6RixbGRs7NigDt32NwxJ4aCFwMGK0UeiJDU3xlg2P5JYQhIyJbxC9kBF2OLinMhWsnyQUX423IGOgD4BlLEtjbj47W5anVJ4g4d6Pow9aYmO8K0UTujtUAb/qMBOlsjoYTcwVvKgrNPvAMaIXW6/zI9tlM5uGOFALUmCy+adFgHsNWGtqTJLfCtjSTWp56YkIuBOTKCWlbkLksZCQu87rrTCPVoe3lH2JZZwO2fbdUaqdb4k19ukcCaHmTe82+YPm8coE0+QhZEvCcO8RPjSn7JZC1daR0Ao0EBgQTiAIYAQJLwoR0EAAxwHGGjEAAAAAA9WmCy6xgWwK4gRyCHB4r/UTb7OLanmQt69rH6Zv74cc/QeGV50LQw4YwY476EoRq/evyZ7qGqUxao2gi5AFnPTwmMpjf5QpQFgrOR4FKnbg/FqB5HKi39QNb+d9N3qp5Amf60nbxUoyD0HR9592sB/8qJGizrXDSBWPIEnIaxRojjX7wQPLHRGmg12mX4IINXLNwPksMKXxTjZ8m115+km5Z1pfF7t5mqWqNu6m9iJyGvMKfJS+lvMbMsg00uAcdgfJfxPXWlPXFyHGxHhvpX7EZFafiv4GaYJHfCtDpXCOtXRSBTZz5aFRCjQSaBBRQAhgBAkvCBHQQABnAAAAAAADpcGLs0LU/ZzqR3P1LfiJW1cHJzWa9nLcfpVuCTd58MyExea991IrZwHhJ1VhgNIwcgsHNPb0P37Z8gZZV5AK/tGQgLJjNeO4egwQV/Ypp9uXwtS5oMesyYcovZ82b1NMndV2/oMPIqPtwlnQ17OMH3BvSDrXriVAlXtirdfUHgGbb08/XGOw/WxpWGARpjvC3AcMWWTSItm82yT8Xy03esNm0FDhpG1k+p3ZDwORF0/NDnMOFN5crKoK9FNHuR6Cz4ZjtasN5au56A3xJKmzcMaA3bH/D0HuLtCngtEF4HdJDot7YfT2qahatiqGmCLm7FNSPCaXl1LFHVwZ+4hjFZ47kqkKH1NTDM7NLjLRfbu4CjQS+BBUYAhgBAkpwoR6EAAYBwAAAAAAA3YXVJWaurx3S4Jo4+s7R9hq/2IYsIlm+OJLFNA1cycW1omcVzAmaPyldeXVk+pkPnd5M3QSkxgFrvXIn3XDKVeMs5G0Edlfh0czgTe74/XC1lYQjxJDcWdriL2/B0a1jzRUQ4Y30ApexHwJJDug9kRhyij6kSQBUEVPUp5R8HNZTmwG0PhXWJcwP80JuXFxlwSIbkf8pJ7fYtZTJe+nljjQjHFghoBCDEhVgRtpAzfKo5DbWe16/gu9skIXxfLglyAgjxlFBd93ZvMWGwDW5TDh5D7y48F52zHADWENqwsQyV9eBudg2NsGrAlcFXk5tCBSqoL7SQ6FLQ+L6z0T6mDwe4jH1mPionoKhA++IFyV3fqBexaPSWxgCjQN2BBXgAhgBAkvChIIQABnAAAAAAAClal3dGMfzErnXNx4gOnm9jfoQ1RwOw38zXv5dQ/jLh5AG2F4s5K78NAFmMKF8Y0KNklMwKc3pOl/vXFEn2hIjzLeuoaXEx40qxkIahruuBoy+d0WPURSVpAAkDlWOaMB34NMGeWrCscjcc7wLu5TB/T8VOpuIoFfZPM9ZOPC9lMZw6C20gp/JtSFGz3hqMNrQkybi/apWfde5rfVSEwVAvT9GrXOLT3eWmpqiXFm4nnXthHRscJzrBf8s2fKnxLBJk8c/ncHJTgKNA0oEFqgCGAECS8HEfBAAGcAAAAAAAPVmpmcsfv1tAfklchpGWXFEbZApF5FMoiY3KiSg31vyHTb3Sz0Rfo8TF0STSGm+dbb/1UWPoV6H/KPVJq4BZjAZV+t/c/4YqlGosqGgu6I6/XAf2D+QveL/cPnrPU7Um+DE/iDhq+GLSo1k4jrN9YNtahZk3kTbRT9kfN61QRkarpdE5zMNFSO5AZ4zKwhhGwvym0HXCO5B5ds618epOfVETqFikXt7ojNMu0qK95oaeKt6rtUsC4lnBjMrrgKNC2oEF3ACGAMCS8HEQhAAOcM3kSVKFAAAAAOtEYjgkUnz2yqldGcJdI5sd+hmwtZ9GaZBfAmGOqPr9re5sB6k5r6CSIKQrorIQpvtYkvpmJLfBfHN+lO0wJpFkM6VHlKbdYY233GinuWHjHAVrnDPpS+ArxNoMfDmMVcSMX7N3aZbYYbhsJIArPkWbc4wRLf8Ztdo/C7ii2gnHlAKiIZJw2A04fhEwAgnEhu+SGsH1PDLZkLJ5ew6HW4ZUX46pVDZYgCU9ydcz/HeTK4IF1WaFUUUa1hHAR+fOWPdKpmsJdtyJHIR75Jtdt9gYZurxobEHjyrldYtGNDGdEQDmzD3QUuc2jR5Aer1nybL3RwLwpeMOpifQYAWDa2hvFTqs7vYDBWed0S3MmtE5wka23mAx6pjBUOS8RikhXzBHA7JPmiItJ47Y9DRaCR7c5q7PQMSBFXWBT7abPKCtNa4+oy0JpBL4kR+lMWds+jDLWGEpy9NskSbm3OzQDvefg6i4Kz+Oa+SPT1Z5nH3gvVKg46Ekh2XyEr0qoaza44a+r7mJe1gghAQcCISSpEMbt7ZWUGPFSeRLfK2/y2cVYUrU7h88GBPhCXsn9MtWhw4E2529LxWtF2Ljbi0mh76UQDrfiGY8kZYLVCcylFsSr7iW07nQI/tounotm5BPBPP7vkAYnFRCO2pnxtgTtgVmFjxt1+ZiUn+JkNKRzmvTOW4mMxXCrePdNdOnLHVHo46fE/gt4HUuCFZchmNt5QwH0sE66vgGDIwIMX9G6igmhxchxjKQWCfPnRsci4rgqXAtuTK1sHaKxpEBzq0E35a9TyCAR/iuu/9RNPXG5/GD97cmQbgfXwrtpfHe/6EJMkc7RLusoVBn6JLXgCunZGN139+h5V/0oOFjBwQqoUUX0Dt0kKksmUnC9mnGbuDZ1uOnidhBTIc+nqlYvgg6297usIJjsbrF6rlCiYr3+iaOwACjQQWBBg4AhgBAkvBxHQQABnAAAAAAADormv+20usjiweb4aFPRh/U50JBprEgG3Ty38oqR5y9A+o4Btr1sJwYfFDUEEQvSMw9lMwBasy4qv+ARjsgT09+ueylG0oAxEoFQn8bKH+dZuWB6MrEUcTUE/QvxIswJxyfTfTtudOHO5f4v93rGX18KkvfIT7rRoDg8Nk7iFpwHynID5YhSjHx5Os7WQUjS2RlWrsUoeDpnTPK0CWaaHrGmpL++uTADgW6A1tckLc4r67SqtmGRKHpheZ4WCkZD+wyO+Gzcn7e08mETffdeQvma+p81Kjt/OBO9BZUF+zg0RPb/KAa+QcBmlaLbQA5TRCjQOeBBkAAhgBAkvBhHQQACnAGXUAAAAAANyuL4Npqeqc/01rC/L/uQsR90sAIGiEChAFBudn/4lJxJiWdLuKTX+krzFlnhCYL9RvPmfrSq6hSPA4qeCLeFZ8AOc7KSsZjqJt+Qu/1DOFJVYHr6WOK2bptdzVmzswp9QDTkJvOSxbEwsdjGMxu7cfREMbCByyQt1iZ75x82bmKGaP6Ynt/szBmWir5K1jh2wGCdYEfmt1fWrg8AMU/TfGQLqtnZ14yvjJt72zS55Q0mAcF+8bcsgAh41q3XGZxnOA2MimDKhMdGawJMJeB2RCjQSGBBnIAhgBAkvChHAQABnAAAAAAAD4rC5z0nW7rx+ce8BUWB+QoL3d1ypn7RMTwmJZTZXl1VQO6l3AggBsJZJm3P49htohRkXYc91SfGk4hX2w6oFI8Dj3gcPcfKZAdx6xzuqdzamjczkuUfAsXj03NjQla+2JSFfFfbXb/jKMc/m85QBUXJNpwP/EXHK/Hi4NfjKxUedN8cdvMWsg/aDL78pvxNhuXnKITT6Ro+K9l6BcDLr8na/ANydNMI0oIuIxzSyoZ+HiBkvKOXePyJ0B0UQFd7AAvajOeQ5BP3PBmxExGIhA4uiMcCdA8xWCuemJxbER9LnCNuLfyDeZsK0pXmXqufjQdIjE9GO5gOdASL7ifxa+oEN2IGNnzsm8+PScAo0EfgQakAIYAQJLwgR0EAAxwn8GkAAAAAABEKwuXIFb6vueupLb4BWR76ifeVjjXg2aGocYF6xicKrFk/gWHNIWZeHg8sB3b39VD38Jwxt9t862Ei/2wee761hYLSQBSPA4qiC6HrrSwzNjLVH3tbELw80BU0n1sWQmLjYDYo0hai53dbKa5+L7ljoXsmejIsfC+isGlTH5xscmB48QzonsVWkKt3OOxTIxgF2LMLbPA+lxBXu70BWlMsmXp/egV6UDfGsqzGd+93sBr8sBII2neUIMOytvFh4pvV2kpfMmxK5gGtEZOKhMDPihSSMIoz8XHR5BXatOfUCuLazyVAaipXeS6xQaMdAV+MyS8VYTExRg+9A2wCcTrwnyxXSUBZwCjQMGBBtYAhgBAkvCRHgQABnAAAAAAAEIrC55X31WCoM4IZ90rbYeanh5rPqqHJlSdMQjg3rAf10EKbiIQKr5w8jW6r83uH9Ass+JfZAim5/V+fsYhNnp0GkBSPA494bBFa1uclFF68aYGKjvAXNptG0h4Bo2NJ5SVl0+7viJwQx+/jT3IvATNnGsCPj3ErfQ3xk4Nc91lBO9HheuLtT3rKUCSgEkwGPsV5OoFWXAWjsRy3HAID5p8T1FF6FTmE+wdec2Io0E2gQcIAIYAQJKcJEbhAAGAcAAAAAAANS76q2FXjPtVVzOvOwyrxVyP/ce8DBM65ejRHjzwTP46YFr7HauLRBURoYCnNj5U/la/FC8AVDkLXvjq7G+5/JZpmm+TiC05FG7Ls2OrhHskzLYsFBENUq4HJe1W3D1M4ITekaOLQKchW5PThlEpx1MNwi5Dt4KBHxeylE7x8hjXedGI23riYACJh4cnMvBOB2KafBCip6hNhYkdeyH5G5Dk7QktKAG42t6UgyazTN4U/qnrxfsQUZcxMEtD6LPp7VhI6h0mYVtnAU7vTHOHBztPHQkn2cyIQONAGkv0J5cp4EGdcJlLg6CjQylOq6jQi385NA2WgYJyTUedIYoxfVPhbt8DlJuGd58bwPRLS2dGN+B0WOWAWyRvp4FvdSPfcKNBAoEHOgCGAECSnCRHYQABgHAAAAAAAD8vxVnLG6/kQKyWQmHGM82mbNOLMs6UjmXiG2JhIxuFKJDJ8y+Eyb3HP+jbIp/zc2ocZZjQeHH6kPU4qPYMTkBURUSw220H03qEKetRmIOje3rl1Ze2OIRvOFI+D1SUGSo8ozBfkX2E0ohPgBdIwNJJIGPZz3tW8bezXkQRdkaK4aBVsGHOooADp2p9omgGRUtm24mkCHbr3WSwLog8U0tSjnik71uKdMC81TNyjK1RlA8XpZGBVu2+anCupV4waEEGrsZhCeeMa0GLMWxwm4uMgYo4YQdsk45exHcw5qdnZFjRYHE3Mfmbg6Fx8KNBEIEHbACGAECSnCRHYQABgHAAAAAAAD0u+qthV4z73zlqUxmbfEMGG/EjQsXNzlN+9qT4ByQfOvcwBqeJTjVvetbzANvJEKxmQsa09ctpky2FhM0AVDkLhtV5nASwG+YvOYNUtKMSInIV5Pto7O40zuh4/u2Ehw9SnbRGk162k0Y+KCVvgxBufiruqihErKHbdDWdNIHa7thBIIQn/4kkJJk9uI9/qBbjwoWCZA2nn5lS0291KpFDBxuLN8/Grh18RWS+ytmmmpyLzBzkK2SzoIDiLA+HqYD4qwVohkjDb/Hu6Eu+CrU3hoiNanRgKKFWG7qbVCInXFK/7PsWqQyHqX6xVdebWNs4hcV55sAx4UCAo0EVgQeeAIYAQJLwYR6EAAZwAAAAAAArK6M08XdKkfj8io75vI7pUC6KhkT1ATxzqCSzGdo49kzuV9bRv43/2VygcFI8DkhwxH+E6z3Y588VHfryVH1mqHLpjYef83Zb1DlDDMfbi2XOFZZUXwaKUpmMMt2x54frRyaQnDvfS6o/RbbsAsEZfoBuMkODhWS9O6B0NV37xI9XahEr4CYdD5yxIfO2N/yyQ++5lJSjoLBhg/8/0qG6r4qbuyYSuORf2vHNBxG1NYJAYb/dQledlZhPiVARhiOAE1Ee/oXhPI8z+ssVc8yuwJPedypFyBiqJDYLDWnw1O/845uFDqQCOALnYZ849X4q9eqmJij9ZK9wiGNeo72fmKNGeoEH0ACGAMCS8FEMhABqf5I302g8D0jMNMumOru19Xw/h81ee9761GcVrjmpzoOP8p/jY0vFHutPvSHF9ceTONz2gAAAAALOHrcVq9T60Tqtg3mnhIl8Vmv/zqtg3mnhIl+FToYSYZ8CbccFpiOL6Dp8ZouciXZFAL8by7acnFz1Bp47btVwianqDTzmzjfspnnWEfEsXdiz+9POsI+I4J6LJChSjPUGnjtu1XCJqeoNPObON+ymedYR8Sxd2LP7086wj4j0+jjs/vqnqDTx23arhE1PUGnnNnG/ZTPOsI+JYu7Fn96edYR8R/NNzB0EvNDxAOK/95qb26CXmh4gHFf+7cJL4R2OASRslDAJJZvUL3+HGhRAp521aS9SOJ5RE8VURHQvf7guTR5edU8EOK/95pdJ2SlLobew/Ff+7cJL4R2OANdmX1Es3qF7+edN1pedU8EOK/95pdJ2SlLobew/Ff+7cJL4R2OANdmX1Es3qF8DQBT0OmQjflv6viCMHASVq+Nb9sw6xyw+amuldYOJQ5ZGSBPOHfQQc7TrCd0Yyhd5t64TohvbJq2OQ9EsWiKpC1thBuUXPRL/gxi6wNdyM/xMKMiV1DyxC1LjCsEwsztr8P3wnTk3EJ5Irwg5Glp7J/iluCp5gbuG56nVD+pDlGmWvmwl294+8KRzj2D+9vgVdoTJsUGuMec/UedZttmDwCmmTP/HkLZtZMLx1f3oKHoV8HjDxpnAPyGX1QNdDCugQBOwYut9OyeNXTMT6Z78NPffvJ7Dza0efCFNpYTSz1EzdmWOmig9nkIWXDMPYyHgPlSD1UM4gLZp2RzyC+tJcLl2cbpnGxM2oNhe1jW3nOcgjtdre6vPkDlRFgulceGr53kxYrxWA7O+hXE4BqKkrz4Jxf+kXJPZ+fWJ+1uyM1QWmX1jgbjY7BpGQyKVmOt2HdH3huMxPmdvB42oc2r+MK1zZR0JHBvdldOaXBbyw/0Cb+KJw5Pl4w9Mg/2VuyCK+dPN6NpoBCBG0pwt0XXQhKrKM3GjZKc2S6Pc91P4VKEqAAiWH+yZ1WwbzTwkS+KzX/51WwbzTwkS/Cp0MJMM+BNuOC0xHF9B0+M0XORLsigF63TM4NDT1Bp47btVwianqDTzmzjfspnnWEfEsXdiz+9POsI+I4J6LJChSjPUGnjtu1XCJqeoNPObON+ymedYR8Sxd2LP7086wj4j0+jjs/vqnqDTx23VeOotf7Yp9uHGg5fxDzrCPiWWHKy6enrK/2xS0swM+WaWTtz98RSQ3TJl2X9Q9I9UDcsGA8WtHzNOZP7ycoxRUR4PRQf67qA+e/Vr7e0c0WPzNtDP8Y82KXf49A6Wwpl0tfwdQhfVXp8Wusu8EDK/GHN6xxX/sOj2EBc8clIC3yoOX1nMvT8INQ0x7qr2GfKhxG8GCHBLqFMLnMzCm9kTlW2Z61TuP5E7W7nFxXljl4XWPG7Grm0GK0DEvyiljR9jXMffSKBczVTd4f4qijNgLbXWEU2jgUpva9vS8VAJhR52dCZByNOym9psIOoqvHgugCGPopJIx0v7W8VshlPgH16QMF+0bIA2fEgWEuVNZM9Mx5UmyQIedmtsDMhR2KDNSkFhekOmCEc8e53HmIO3faGJDhMHd+cNxgickX3S5ZiQg25gWA2gQJtwbJyQIOTwEHJGAJAeF6yOiCu+DjaHdw36K4lWfneWIdB0M4cVvH9XrUPH759AAYVxMwIK3M3nSs5w1UnYc0BTivOquetEG+KX+qEnYVsYCYK4Wc7SBBZlKeyD/v3uzqVHDpH16BQYCRJ9AecdX+6guVOsWqpotFghPua+t4Vwjc39aJxS6Ed9xzocqviLBT/lxA+Ezn/MHkQEEOTDss0stL+Y/Kyh5Fi4KBHULZXo6uRxrh6kRA+slcYAw+GV7rqmNeLM2dytQfPISNA8AI9Au7cAtmsfijPJ1yGWEKc7ENkNpm2PVruTZLrrDYDp4vRpPVfK6cTpytzT9qlwGdOiS2AO+4FvMp2NK9hc4yWIdPePqOliS22YrVBkLEEyQ+A9olLXco3aw1WBubErpSOE6MtuP5XzF1uuINQj59wBClV+1Xr+/LLPVOG9KOJvUIgX2NEI/6GYSY8Go0v+HWUrD23PuxnJS7DA5yuUgBwmOn125ILcLT1n8ZokF9A0M2aoNf+rKXrle3ETOt8TNNSWzBRUKo2Ao0D3gQgCAIYAQJLwcR0EAAYAAAAAAAAzQ7NoT3e7wOAuF+4EFPYf1Rad4cCzPDFc/3uqovQoGUTAJCVCDpSDcct/HQ+nJ30eusOyQ12xOF7hYkvcDpFmbSeaJM2B17QQyaa2XIiNAynHblfyZSk013iS17/PmhOz1zo6CK1EbDvpLxBq1AvIuNChcm9CAEXTqEmw3HDYGao+VXO5GeNHcHEUeD8TvT6PXG96tlGvnc8Rk8yr2U74+gCQoHCbev2I0CJkv+zNKrDbzBpnVuttwx5jmUV0yhPpl6tJtpzU/bfbiawDPiwvYKudJ5xMrTq9zwznnZNdY1f+AKNAx4EINACGAECS8HEchAAKcAUv0AAAAAAYW8Kw0ZjMs0zcc2LR03dODN9wnOHsFDzgQ13F/+MdmR5oXFNjJDBLvZnVS8CIlq2Z9lpyY7xtGMZ2uC8eb7LF9mmm1cbbh+g3oGNeL/HBtVx71BMQGSZZgWLBRdqMQtT8nNAku0hPz+groSEG50+j5ZQgdt08+SXtF2W5PqJOGJt0KmQ+TYbLQG2xTjMOhzwWFR7MvlSACJL4QzjyYrxq/uW/XeO9WosgPisZCGkiDACjQLmBCGYAhgBAkpwYRoEAAYBwAAAAAAAfXNii8zN/PlGmzXh1KBbBiwKolWfOREPU2QeCzIHQAF2cFzUOb1bA/XdzfWc71deOD+UsntZKR6EItR2EC52fGNMx69kb33RxgBBAZl8KWVPaN5S0hXlmyPbVc6KCdnUtOIh+zxtL8R7w7HCP8v8Dzz9StSyjY+1fynKUAhK1PX6FkdWlyycLgSmSAAlTVizMhVttKqf3Uf5Wco/LIKAmniRiAKNA9oEImACGAECS8HEWhAAKcAUlIAAAAAAqW8K8ZzkQv6T8+o5/Jwolt6XtaYFh7gzoGFUhlCRdSli/n+uiwADmaMAAXEQylZxZYGyY2pTdipzXFbEpPbO3RvWScv8WyOTuWWj7o+LpWkxTBAM65rE7Q7bV4cgSebPFE18Hwvhq1uV9OEj/XYQV7zQEtZqNbKYYLFQDMFTDqTLvpkKsQBqREMyuO/kJg8IGwILDcx7pZwzcJ43xX3vs4vYiADCNHkxKtshi8InZJJMl5cElW35jnBSSeTv7aHf0dvLmTeOYyJXnK9ivpr5EvMUNsf1J/nxNuKD2V9cqoKNAtoEIygCGAECS8HEWBAAGcAAAAAAAGFvK75J3v/e9vGdNN/VRXsf5aSNFS0574GKmDKFlZxbfJhG6PSN2Kg+ysrGQAQngvMeubXiKIXUf9Yx+U/SoNBJ+yBZgxWk+2CX4SdwdsjW8dGfewE4/5hfR5Dh+TW16yIdRMnvVgKreOA+ONXCvFb0WrHsjTqge/sRmaPJ+u/EPjOq/WyM3QcpIjRjmxkvN0Xz8VDtSwurYzMXXQp7Mq7x4o0DhgQj8AIYAQJLwgRMEAApwGXwAAAAAAC9ip1qLYfptbFryqCIgoKuKdy9GADZxYLh/9VJTRYuEqt6UKdI5Z5ayeN5VM20XIFzEI85/PoAya7BAAVsFzwaZrvC2yEzTGMKGy4W/W7adVwCs6qsKDcNsUC1JP+kUlbhBrARQ75QgDOUa7Aw9w+fnDGQD2v0R1tKH5sYSXXLr3e5zhUDUQbXX87eIyLpDDheI5HLpQKfo8lDHdtSnpU02GsLYGX3qZqvuRNP9EeWrxz2heoPA3HbbiwB9NVDdrQQaZmrddcXAR8Wso0EqgQkuAIYAQJLwARIEAAZwAAAAAAA6XMVkjJfS/GsFuSf+JCYIYCT2KVUm081Yk3Gea5QlfV+Uks9oQqfLv8wvUDJ6xgISkhG4ri093gddAFzEI7NzzDn4oTLHLQRbuOrR0iHZSqLdhfuec9lDepGq+MisYT7fuv46fuHF23X+sNhOsbYBaxdP2eUiEp7AWfM5n6ZTkoQO8Df/wvnPMcW7qwX2nBhSBBgGN/fXMN7A4llk0a9oY+f6MeuHyOpln7cWywJOgfW7F0x1f8XWzLSgIo3gmn+GsKsXvD0e2SPBI0kt8BDXjivetKehN1sn+YMEOXe8A27r7bZXc7TL7Z+y4rQtsn1l8bg6NcHvQrWeDpOnY9oVpe4Ov2GPbnqVLa/ia4egjrrVa8UWMKNBVoEJYACGAECS8AEShAAQcAryOkCEoAAAAABCUyF4VWGMEh1kU724fvUIf2TQOIaeZGi66tENVG6fOl44CvDF4KAEcQHmRu0DGOvLyjSch9QXE2zT30WTdH+RsEkARZWkovFCkADeic991niEt6iaLO+gMIrQJFoWj02X38EJKCVvnYOrxf6dwNorS2qceRT4Zch5U+ESUaPWgE9auLKhTBsvArMRzsoFEPitdH+XhM6hB/hPxRYlIZGvV1QlcpzDliSTJ9idqB39yeRvbgt/75N/qG0uRJDwuFfiJJEBf/R50adCWDeNmxRfi1eWyaJ3u+vdVJfeyHFOP7LC4RlVJ+V7W+IMFqRLTO+vydjL8B1HXtImkCizKCwIAJsOL4UhQklASobR8P74G1bdAA6/KJQRoCtAGCwexAtLnAaId9KyTOES+7raEb3XFvIvMA+dDgKOa8qdgKNBL4EJkgCGAECS8AEUhAAKcAVjMAAAAAAwSN0DL27JMBAZR4ln5eESQ1NBzQrVhUTMuStJEQDUeZFNg71tkopjPeyZCOZy/AiIRSdgTq9/DJAAm3CNFZX7TM26xfOoGn1lZKKQKJvfQYErRQEJ2oQt36WXXe7yDy585oA05PuV931GX4glAfKyFW43jRpegMzU+MQ80vxv7MQAr8S6ldbZdfBTv+KfQR92a62MoNf4lrHRDBE77gx2TXa8QPbw75eBjg7lnuUPWwhnJY5c8GGDlTt/qEe2BaAAmhnMDLOatAVFfpzezl32Df9LO6GjS+ksXKKpYZoBEwBtm1EpvRSpBOTCEOzSgDIFJTTIyreyqyY0qa7yXfKyd/BBIEphs3h/b/374aMWu0GEUGa74x8RoqNB/YEJxACGAMCS8AEKhAAgcaGX9joBiqclXOaAV6QAAAAAARlS7GCB3mM/upkJ5pwAORkYi4TzTgAciZqtG4Mr/5VbTQn9XwSsXR/IXZm4cSnUgjewcC27rPb2XZuHEp1II3sKwzq+Vu7bWIZsOzcOJTqQRvYOlwMZLoKszcOJTqQRvYWxS+huOgq6iYsl0FWZuHEp1II3sHS4GMl0FWZuHEp1II3sLjF2iU6GA2Go9J/5zPxrTiyRyHnr7qZCyXBE9jd2Y68nCYqtbAbOt3ow/jXKN1QLp+eo3X4LiruqQL8a1/+qNkHl1MhskkUDEGhwj9o6ZIL0ej26e/KsTWSUUDqwEHI/UJtlrthamoEvzGUVFUjAgAzAPFEYkYTwUbCOW9pZdFau8TI2m7QvbXI8YxnwSVE9k+yjcPQUAFP4Y/I86afhrae5z+sCJ5pwAORspGZkl/cgCqTdFzstLYQXpIQKmx3IDehPelphm0lNdwi5VNhvSfbQhtFYRLJluEXKpsN6T408N4uTj1mQ7/cIuVTYb0nxqe8WQ/qGQAiEPt/xNzBDwWn/e5tilJ3w30kz1skXx7TTGUDc1ujQxLXl7hM6lL56e6MBNwQvz3/w2gXOHGPuhFmWyq2ku1S5mJcvVz12pqhOCglyNfw/5VmVCAtyT+NsqoTJ6PS2wI8Ao0FcgQn2AIYAQJLwARWEAA52hlwCTkAAAAAAQUifQH1OcRXf9psqC+u/yvWqwOBsHIws7h4dAUjt30tYO8LU6eavcaOzpRsBm04rbeKH7g2eS4USHh2juMxm6wIAQ9Uo7wcm44EK//AurUSk87r8iwFbBHG1AvsMEZJm/xMJwRGj8VyN8q2yiLOqk41n4UA7iqZHDxlUqqOTnK9dsfqbBqws9BMW499t+wrTEDJnSFuAU1Zldd5tdP+o3VluYd0vVghL71Wh9tISybZTebvSqRXe8R71R7LiegcRIs/Z1FIA7RhSI/h+lhsWtQlXFRmobX8tfym5AxVDx1/Qw0tZatIV5yK4VI7SGXIIacYBswuyHFQ2oM/MgO86j1PvFfbKPagyufnSapVMTJhvg2+lxZ40qyePPX27LieDMIFKN98ig4zGErI9JDIb4b7BvjF2FBbjvJeXAwaC9Yr3TUcAo0FYgQooAIYAQJLwARgEAApwWowAAAAAAElZzHbaVNjqIrRNhfyaUr1aQiCu8BlglLLXdF9/Whx0+LP1t8PsmRsHPBC5ORp3PcbBcVc277RlMoLDl7zIiluv6o9jW1T4drToSGofsHUYQ8P2QFtPNYP46NhkN3yKWI9TeGM+hVvwyfwd/emgYzl3A8eVeBo+Y/Qmgbhyse5fQteCxtQAkKz8M2qUuaNr98SUhDjtMb7HwXaSJ+C5XTUZaPdudh2Y77bZKJu/QZrFGZhGrtIYO5JGx30jgvm4aasuOEQl60UyP++va8Gpc7xt8EveYKDeVTGkTheY7TARl8bb21ub64wf4GReqRTRCva1aO7EJa4M9gOZoWYIC0I6wlvqwdwYeTWSY7soZMkMWeNyjHPB2zQm09NtXqjbrQ7Q/7IRQRb+kFsprfTwMYz7cyyS7qR58xAcLBpqGa+JlLCjQQGBCloAhgBAkvABGgQADHDHerjAAAAAADtIxR1VCFkkgYlYaciHOZiuxqY6tS+FHoRojv6pRZNM+UA57ru5Q60cIIXqi44Eql6qClwHfq10Fa8HQEQFmwQK8Wts8Uzto3C7vV5NXsM/MBFQFXOJb6Gy/Q2k3x/l201bhYvqxMe3tviHwD5c/588hgweCAwQl0uBJiKELm4qt3F30FedyEkjc6UqA6HUGYmsZ0ZoFz8spkzKLBev4sdAW4ED8VF/k3NC/EPSHyRJmRHNmsoHdi0wueUNNC0Iu7g14QvI03DxwFESyN9uYSBriIZufDfn0+94sBClNz77oOxmqcxMWjymsKNBH4EKjACGAECSnABGYQABgAAAAAAAADtKpRxuHfLG87HTJTjp68osLn2xyaofZ3Vtl1PVMss3HwxehZIGcl8JcL5rqmMBsvYB+YdNlG1Qtuy27EetTPYtmYzxrCLsiNi8LYcAbyDB2Z8gIlY652rLbN08I9DqjXMGrDCb2ei5g9LhEPUbxp+Z5OFham5D6yIriJTj3+541ong67pMV+mDit32siv/Cy1PWeNXctiP5HnqCMwIjoCLGKhgiBmorAXiinYfPMC33ONjnTFNfTX1WNgjzYES59Sc7qabzf22Ibdo7UpGEpxQtWjf7bsq35bCKum8VlT6AY/CMxd7kNt9wqzPixSOQLUHh5Oe5DcFJo7j3fq5NoErjckv8iMbB23go0EfgQq+AIYAQJKcAEaBAAKAcKt4AAAAAAAwRkFJepImStZ7hx9hIqkDu2Gm1LsKj7jv4YLcSNO5duVvwIMARFqZxTFhmo4q5SccQj/m1YzV1F7S6RovwTqm4F1a1tOM8/OVLA2x2jttUmBwBx7bp/V5j9FQSvXAgWDk/m1R1zwXq3T4/cgkCdAVIbhhpwvbIGikeBYjaoSIu9a7M9Gusn8PlLu6OExCIneyD/D7iW5kSxiYCrQUI/EHcNjfDA9kPaJ7IvOHJmgUz7/ZVIusfDtDWBReZXldAzfGutkQ3+9aZuB0UbSi/MBvHZjSS3ZVK+4rU5hy9cC++oKoqarmJ49COayl09si4+ehjwa0BS63PnGSxOYtJ5+p6Z5LuMMKu4ijQT6BCvAAhgBAkpwARqEAAYBwAAAAAAA+R60bk0+WCKNsYvdjFRi4Czfw9LYt+BFqk1C2xx+VxR9eMK9W2ez5s3svTWJyo7RhRDJp1GJ2f+gzDSeylABCdCiSvFyjcurv2rDsJchxEjIPSbm/su76yF16SzgtiEOrHvUGwWGiatn/zjzYCqlGJdK3E6m1RH/v/vbTI0y+gPZJGfGXeOlb9neICknkCGGE7YSvk/WN5fJcnSVL9tc/VNBr7GbXSGr0urYcbDoDrNe+FSheo8DlmXU3ubatxmn7sa9g9tnrNCJWwxwugjpiK5P1TJLJPNdxe7t7CVkMrLaVJtbaPum5oFnjEGdSaGnplO/jp3BHrD6ijP84rsFfN+l36hA2VPj+aAxxwr9EIxYZLOyHrmsHMpHnad75f5M4oZMOCwqIwACjQQyBCyIAhgBAkpwARwEAAYBwAAAAAAA1R53jtZi5J/4aq9Kvdp/cu6RhIq15ItQFVlahC/W4pIiIQzcmnhFUKFZDyjldmVwaxg3LwABCYoTD7jlD5R2OLjRcRgMXtk2MaroVAlBNfXLMj3ck61ZlXDrsw4U+Q7irqW2rps8W5gc9shXTy9NO2cNq11Cc9pBhtf3Ra9S6siGzCmGci2xlhI8DMfgPjU7+2dUugiORVDIJGmggevokGpzd/a/Z+x2BSBkHhPNeK+5QnqAR+ScNJT5qii3qPgpqa9Eyu3eeHqkLcTmdo1qnetYz2nQQBsmmdyHACHW0gNBd13j9BtaVMR64HWkgYV/mtvjiKPzgo0EWgQtUAIYAQJKcAEcBAAGAcAAAAAAAPEedf4FftRPmxwBy3ccM8GSqAujMeQa3cvbd72XhJQ5s7M8A7S/EC6qXXGMYHgf8a+FMCJO1YoUtD58/IEJihMPmWIPVDhS4bEivvNdQwfcT/fRW9KiObjGnRFl3EtgYf39vW4WUCCRfVLmx1s1ssYmvur75xCpvGnOfsgsk2bbZCDtAAZHZCM+00pZ9IIxGvx46rQuPZe/7d5JDNMtoxVo+ZBrNr2wnsepBfSGAJPUPf8m9a2I3b4/KYi0xgYf/m2hkcDJS0Kz8mTN14MpbgV/D8xSLQu0Xhp4hgFK1EPPFEdPZIJajjzWN/88n3lpprEZv49NVhZyIOJv8geRkagCjQN+BC4YAhgBAkvABHIQACnAZfAAAAAAARUV2Nqs2pjFWkEB3u2UTyJie4YrIUFhMDq+dA/+5eW3APpB1SN69WrFeJcDE4U5xS42/4W+RhVRU+lA6SLBDdxZ7rVzAAEDMXteWMmHgPOgiG0ZvJOTr8i22klTUkWsMeHCdRuvU+lXkLeI03TQ9Zm9jJS6/52u6lLFyg9TJ5rcMkPhMf0Qpz3AoCxjUrZorKUDnvH7VSOpAAYtvYHfBio1nwrrAPZwAKkVmxb+iPcwOrMv2iEtTAcWyTiDzxH+cFC/B1Vgml39QHFO7a5G7j7OBALeK94EB8YIBt/CBAw==";
export default function Demo() {
  return (
    <HoverVideoPlayer
      videoSrc={movie}
      muted
      style={{
        width: "min(80vw,560px)",
        height: "min(70vh,315px)",
        borderRadius: 18,
      }}
      pausedOverlay={
        <span className="rounded-full bg-black/60 px-4 py-2 text-white">
          Hover to play
        </span>
      }
    />
  );
}
