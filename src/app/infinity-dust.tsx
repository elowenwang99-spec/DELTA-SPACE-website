import { useEffect, useRef } from 'react';
export function InfinityDust() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current!,
      ctx = el.getContext('2d')!;
    const particles = Array.from({ length: 4200 }, () => [
      Math.random() * Math.PI * 2,
      Math.random() - 0.5,
      Math.random() - 0.5,
      Math.random(),
    ]);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0,
      start = 0;
    function draw(now: number) {
      if (!start) start = now;
      const t = reduce.matches ? 4 : (now - start) / 1000;
      const spread = 1 + 10 * Math.pow(Math.max(0, 1 - t / 2.4), 3);
      ctx.clearRect(0, 0, 1040, 620);
      for (const [a, x, y, z] of particles) {
        const r = a + t * 0.08 * z,
          w = spread * (30 + 90 * z * z);
        ctx.fillStyle = Math.cos(r) < 0 ? '#74a9fe' : '#ffc38e';
        ctx.globalAlpha = 0.14 + 0.7 * (1 - z);
        ctx.fillRect(
          520 + 390 * Math.cos(r) + x * w,
          310 + 170 * Math.sin(2 * r) + y * w,
          1 + z * 3,
          1 + z * 3,
        );
      }
      if (!reduce.matches) frame = requestAnimationFrame(draw);
    }
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      start = 0;
      if (entry.isIntersecting) frame = requestAnimationFrame(draw);
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);
  return <canvas ref={canvas} width={1040} height={620} aria-hidden="true" />;
}
