import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

// A recorded demo (docs/demo): the real interface with fictional data. It plays muted and in a
// loop while it is on screen, and only downloads once it is about to be seen. The button pauses
// it at any time (WCAG 2.2.2). If the visitor asks the system to reduce motion, it stays on the
// poster until they press play, also when the preference changes with the page open.
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

function subscribeToReducedMotion(onChange: () => void) {
  if (typeof window.matchMedia !== 'function') return () => undefined;
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener('change', onChange);
  return () => {
    query.removeEventListener('change', onChange);
  };
}

function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia(REDUCED_MOTION).matches;
}

type Props = {
  name: string;
  width: number;
  height: number;
  // What the video shows, for screen readers.
  description: string;
  // Short name for the button: "Pausar <label>".
  label: string;
  className?: string;
};

export function DemoVideo({ name, width, height, description, label, className }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  // Once the visitor pauses, scrolling back does not start the video again.
  const pausedByVisitor = useRef(false);
  const [playing, setPlaying] = useState(false);
  const reducedMotion = useSyncExternalStore(subscribeToReducedMotion, prefersReducedMotion);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (reducedMotion) {
      video.pause();
      return;
    }
    if (typeof IntersectionObserver !== 'function') {
      play(video);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) video.pause();
        else if (!pausedByVisitor.current) play(video);
      },
      { rootMargin: '200px' },
    );
    observer.observe(video);
    return () => {
      observer.disconnect();
    };
  }, [reducedMotion]);

  function toggle() {
    const video = videoRef.current;
    if (!video) return;
    if (playing) {
      pausedByVisitor.current = true;
      video.pause();
    } else {
      pausedByVisitor.current = false;
      play(video);
    }
  }

  return (
    <div className="demo-video">
      <video
        ref={videoRef}
        className={className}
        src={`/demo/${name}.mp4`}
        poster={`/demo/${name}.jpg`}
        width={width}
        height={height}
        muted
        loop
        playsInline
        preload="none"
        aria-label={description}
        onPlay={() => {
          setPlaying(true);
        }}
        onPause={() => {
          setPlaying(false);
        }}
      >
        {description}
      </video>
      <button
        type="button"
        className="video-toggle"
        aria-label={`${playing ? 'Pausar' : 'Reproduzir'} ${label}`}
        onClick={toggle}
      >
        {playing ? <PauseIcon /> : <PlayIcon />}
      </button>
    </div>
  );
}

// A browser may refuse to play (data saver, for example). The video then stays on the poster and,
// since no "play" event fires, the button keeps offering to play it.
function play(video: HTMLVideoElement) {
  video.play().catch((error: unknown) => {
    console.info('Demo video did not start on its own:', error);
  });
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
      <rect x="6" y="5" width="4" height="14" rx="1" />
      <rect x="14" y="5" width="4" height="14" rx="1" />
    </svg>
  );
}
