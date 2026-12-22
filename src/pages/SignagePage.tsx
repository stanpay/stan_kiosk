import { useEffect, useRef, useState } from "react";

/** 통합이정표 영상 — 마뗑킴 가을편 다음 커버낫 가을편을 이어서 24시간 반복 재생 */
const SIGNAGE_VIDEOS = [
  {
    src: "/videos/signage-mattenkim-autumn.mp4",
    label: "통합이정표 마뗑킴 가을편 도로측",
  },
  {
    src: "/videos/signage-covernat-autumn.mp4",
    label: "통합이정표 커버낫 가을편",
  },
];

const STALL_TIMEOUT_MS = 20_000;
const WATCHDOG_INTERVAL_MS = 2_000;

function playVideo(video: HTMLVideoElement) {
  const attempt = video.play();
  if (!attempt) return;

  attempt.catch(() => {
    // 소리가 있는 자동 재생이 막히면 음소거로라도 화면 재생을 이어간다.
    if (!video.muted) {
      video.muted = true;
      video.play().catch(() => {
        /* 다음 감시 주기에서 다시 재생을 시도한다 */
      });
    }
  });
}

export default function SignagePage() {
  const [activeSlot, setActiveSlot] = useState(0);
  const [videoIndexes, setVideoIndexes] = useState([0, 1]);
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([null, null]);
  const activeSlotRef = useRef(0);
  const videoIndexesRef = useRef(videoIndexes);
  const switchingRef = useRef(false);

  videoIndexesRef.current = videoIndexes;
  activeSlotRef.current = activeSlot;

  const advance = () => {
    if (switchingRef.current) return;
    switchingRef.current = true;

    const currentSlot = activeSlotRef.current;
    const nextSlot = 1 - currentSlot;
    const currentIndex = videoIndexesRef.current[currentSlot];
    const nextIndex = (currentIndex + 1) % SIGNAGE_VIDEOS.length;
    const followingIndex = (nextIndex + 1) % SIGNAGE_VIDEOS.length;

    const nextVideo = videoRefs.current[nextSlot];
    const currentVideo = videoRefs.current[currentSlot];

    if (nextVideo) {
      if (nextVideo.getAttribute("src") !== SIGNAGE_VIDEOS[nextIndex].src) {
        nextVideo.src = SIGNAGE_VIDEOS[nextIndex].src;
        nextVideo.load();
      }
      try {
        nextVideo.currentTime = 0;
      } catch {
        /* 아직 메타데이터가 없으면 처음부터 재생된다 */
      }
      nextVideo.muted = currentVideo?.muted ?? false;
      playVideo(nextVideo);
    }

    if (currentVideo) {
      currentVideo.pause();
    }

    const nextIndexes = [...videoIndexesRef.current];
    nextIndexes[nextSlot] = nextIndex;
    // 끝난 슬롯에는 그다음 영상을 미리 불러와 전환 공백을 줄인다.
    nextIndexes[currentSlot] = followingIndex;
    videoIndexesRef.current = nextIndexes;
    setVideoIndexes(nextIndexes);

    activeSlotRef.current = nextSlot;
    setActiveSlot(nextSlot);

    window.setTimeout(() => {
      switchingRef.current = false;
    }, 300);
  };

  useEffect(() => {
    const video = videoRefs.current[activeSlot];
    if (!video) return;
    playVideo(video);
  }, [activeSlot]);

  useEffect(() => {
    document.title = "통합이정표 영상";

    let wakeLock: WakeLockSentinel | null = null;

    const requestWakeLock = async () => {
      if (!("wakeLock" in navigator) || document.visibilityState !== "visible") {
        return;
      }
      try {
        wakeLock = await navigator.wakeLock.request("screen");
      } catch {
        /* 화면 켜짐 유지를 지원하지 않아도 영상 재생은 계속한다 */
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState !== "visible") return;
      void requestWakeLock();
      const video = videoRefs.current[activeSlotRef.current];
      if (video && video.paused) playVideo(video);
    };

    void requestWakeLock();
    document.addEventListener("visibilitychange", onVisibilityChange);

    const progress = {
      time: -1,
      changedAt: Date.now(),
    };

    const watchdog = window.setInterval(() => {
      const video = videoRefs.current[activeSlotRef.current];
      if (!video || switchingRef.current) return;

      if (
        video.ended ||
        (Number.isFinite(video.duration) &&
          video.duration > 0 &&
          video.currentTime >= video.duration - 0.2 &&
          video.paused)
      ) {
        advance();
        return;
      }

      if (video.error) {
        video.load();
        playVideo(video);
        progress.changedAt = Date.now();
        return;
      }

      if (video.paused) {
        playVideo(video);
      }

      if (Math.abs(video.currentTime - progress.time) > 0.05) {
        progress.time = video.currentTime;
        progress.changedAt = Date.now();
        return;
      }

      if (Date.now() - progress.changedAt < STALL_TIMEOUT_MS) return;

      // 재생 위치가 오래 멈추면 해당 영상을 다시 불러와 이어서 재생한다.
      const resumeAt = video.currentTime;
      const onLoaded = () => {
        video.removeEventListener("loadedmetadata", onLoaded);
        if (resumeAt > 0 && resumeAt < video.duration - 0.5) {
          try {
            video.currentTime = resumeAt;
          } catch {
            /* 처음부터 재생 */
          }
        }
        playVideo(video);
      };
      video.addEventListener("loadedmetadata", onLoaded);
      video.load();
      progress.changedAt = Date.now();
    }, WATCHDOG_INTERVAL_MS);

    const preventMenu = (event: Event) => event.preventDefault();
    document.addEventListener("contextmenu", preventMenu);

    return () => {
      window.clearInterval(watchdog);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      document.removeEventListener("contextmenu", preventMenu);
      void wakeLock?.release();
      document.title = "Stan Kiosk";
    };
    // 감시 로직은 ref로 최신 재생 상태를 읽는다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const unmuteOnInteraction = () => {
    for (const video of videoRefs.current) {
      if (video?.muted) {
        video.muted = false;
      }
    }
  };

  return (
    <div
      className="fixed inset-0 flex cursor-none items-center justify-center overflow-hidden bg-black"
      onPointerDown={unmuteOnInteraction}
    >
      {[0, 1].map((slot) => {
        const item = SIGNAGE_VIDEOS[videoIndexes[slot]];
        const isActive = slot === activeSlot;
        return (
          <video
            key={slot}
            ref={(element) => {
              videoRefs.current[slot] = element;
            }}
            src={item.src}
            className={[
              "absolute inset-0 h-full w-full object-contain",
              isActive ? "z-10 opacity-100" : "z-0 opacity-0",
            ].join(" ")}
            autoPlay={isActive}
            playsInline
            preload="auto"
            disablePictureInPicture
            controls={false}
            onEnded={() => {
              if (slot === activeSlotRef.current) advance();
            }}
            onPause={() => {
              const video = videoRefs.current[slot];
              if (
                slot === activeSlotRef.current &&
                video &&
                !video.ended &&
                !switchingRef.current
              ) {
                playVideo(video);
              }
            }}
            aria-label={item.label}
            aria-hidden={!isActive}
          />
        );
      })}
    </div>
  );
}
