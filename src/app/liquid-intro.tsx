import { useEffect, useRef } from 'react';

// Pre-rendered C-Liquid layers use the current two screens without chrome.
// Native scrolling remains available throughout, even if the media fails.
export function LiquidIntro() {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current!;
    const home = document.getElementById('home')!;
    const space = document.getElementById('space')!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const portrait = matchMedia('(max-width: 820px)');
    let previous = scrollY;
    let armed = previous < 2;
    let frame = 0;
    function stop() {
      video.pause();
      video.style.opacity = '0';
      cancelAnimationFrame(frame);
    }
    function load() {
      stop();
      if (!reduced.matches)
        video.src = portrait.matches
          ? '/studio/liquid-phone.mp4'
          : '/studio/liquid.mp4';
      else video.removeAttribute('src');
    }
    function paint() {
      if (video.paused || video.ended) {
        stop();
        return;
      }
      const t = video.currentTime;
      const alpha = Math.min(1, t / 0.17, (video.duration - t) / 0.33);
      video.style.opacity = String(Math.max(0, alpha));
      frame = requestAnimationFrame(paint);
    }
    function scroll() {
      const y = scrollY;
      const start = home.offsetTop;
      const end = space.offsetTop;
      const backwards = y < previous - 4;
      previous = y;
      if (y <= start + 1) {
        stop();
        armed = true;
        return;
      }
      if (
        reduced.matches ||
        backwards ||
        y > end + 12 ||
        y < start ||
        document.querySelector('.ds dialog[open]')
      ) {
        stop();
        armed = false;
        return;
      }
      if (armed && y > start + 12) {
        armed = false;
        if (video.readyState < 2 || end - start > innerHeight * 1.1) return;
        video.currentTime = 0;
        video.play().catch(stop);
      }
    }
    function play() {
      cancelAnimationFrame(frame);
      paint();
    }
    load();
    video.addEventListener('playing', play);
    video.addEventListener('ended', stop);
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('pointerdown', stop);
    window.addEventListener('keydown', stop);
    reduced.addEventListener('change', load);
    portrait.addEventListener('change', load);
    return () => {
      stop();
      video.removeEventListener('playing', play);
      video.removeEventListener('ended', stop);
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('pointerdown', stop);
      window.removeEventListener('keydown', stop);
      reduced.removeEventListener('change', load);
      portrait.removeEventListener('change', load);
    };
  }, []);
  return (
    <video
      ref={ref}
      muted
      playsInline
      preload="auto"
      aria-hidden="true"
      className="liquid-intro"
      disablePictureInPicture
    />
  );
}
